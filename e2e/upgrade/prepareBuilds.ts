import { spawnSync } from 'node:child_process'
import { cp, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { CURRENT_DIR_ENV, PREVIOUS_DIR_ENV } from './builds.ts'

// Set by run.ts from `npm run e2e:upgrade -- --from <commit> --live <url>`.
export const FROM_ENV = 'GENTLE_DAY_UPGRADE_FROM'
export const LIVE_ENV = 'GENTLE_DAY_UPGRADE_LIVE'

const LIVE_URL = 'https://majkel1989.github.io/gentle-day/'
// The repository is public (D-19), so the commit is fetched without a token (D-24, D-25).
const REPOSITORY_URL = 'https://github.com/majkel1989/gentle-day.git'
const COMMIT_PATTERN = /^[0-9a-f]{40}$/

interface Run {
  ok: boolean
  output: string
}

function run(
  command: string,
  args: readonly string[],
  cwd: string,
  env: NodeJS.ProcessEnv = process.env,
): Run {
  const result = spawnSync(command, args, { cwd, env, encoding: 'utf8' })
  const output = `${result.stdout}${result.stderr}`.trim()
  return { ok: result.status === 0, output: result.error?.message ?? output }
}

/** Runs npm the way `npm run` started us, so it works in Windows PowerShell and on Linux. */
function npm(
  args: readonly string[],
  cwd: string,
  env: NodeJS.ProcessEnv,
): Run {
  const npmCli = process.env.npm_execpath
  return npmCli
    ? run(process.execPath, [npmCli, ...args], cwd, env)
    : run('npm', args, cwd, env)
}

function fail(message: string, output = ''): never {
  const tail = output.split('\n').slice(-15).join('\n')
  throw new Error(tail ? `${message}\n${tail}` : message)
}

/** The commit of the live build, read from the version.json each build publishes (D-25). */
async function liveCommit(liveUrl: string): Promise<string> {
  const url = new URL('version.json', liveUrl).href
  let commit: unknown
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    })
    if (!response.ok) throw new Error(`HTTP ${String(response.status)}`)
    commit = ((await response.json()) as { commit?: unknown }).commit
  } catch (error) {
    fail(
      `The upgrade test could not read the live build's version from ${url} (${String(error)}). Nothing should deploy until it can.`,
    )
  }
  if (typeof commit !== 'string' || !COMMIT_PATTERN.test(commit)) {
    fail(`${url} does not name a full commit hash.`)
  }
  return commit
}

/** The full hash of `from`, fetched from the public repository if it is not here yet. */
function ensureCommit(root: string, from: string): string {
  const local = run(
    'git',
    ['rev-parse', '--verify', '--quiet', `${from}^{commit}`],
    root,
  )
  if (local.ok) return local.output
  if (!COMMIT_PATTERN.test(from)) {
    fail(
      `"${from}" is not a commit in this repository. Give a full commit hash to fetch it.`,
    )
  }
  // A shallow clone (as in GitHub Actions) stays shallow; a full clone is not made shallow.
  const shallow = run('git', ['rev-parse', '--is-shallow-repository'], root)
  const depth = shallow.output === 'true' ? ['--depth=1'] : []
  const fetched = run(
    'git',
    ['fetch', '--no-tags', ...depth, REPOSITORY_URL, from],
    root,
    { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  )
  if (!fetched.ok) {
    fail(
      `The upgrade test could not fetch commit ${from} from ${REPOSITORY_URL}.`,
      fetched.output,
    )
  }
  return from
}

/**
 * Builds the previous version from its own commit and lock file in a temporary git worktree
 * (D-25), copies the built files to `target` and removes the worktree.
 */
async function buildPrevious(
  root: string,
  commit: string,
  workDir: string,
  target: string,
): Promise<void> {
  const worktree = join(workDir, 'worktree')
  const added = run(
    'git',
    ['worktree', 'add', '--detach', worktree, commit],
    root,
  )
  if (!added.ok) {
    fail(`Could not check out commit ${commit} in a worktree.`, added.output)
  }
  try {
    // The build writes its commit into version.json. In GitHub Actions GITHUB_SHA names the new
    // commit, so it is left out and the worktree's own commit is used.
    const env = { ...process.env }
    delete env.GITHUB_SHA
    const installed = npm(['ci', '--no-audit', '--no-fund'], worktree, env)
    if (!installed.ok) {
      fail(`npm ci failed for the previous build ${commit}.`, installed.output)
    }
    const built = npm(['run', 'build'], worktree, env)
    if (!built.ok) {
      fail(
        `npm run build failed for the previous build ${commit}.`,
        built.output,
      )
    }
    await cp(join(worktree, 'dist'), target, { recursive: true })
  } finally {
    run('git', ['worktree', 'remove', '--force', worktree], root)
    run('git', ['worktree', 'prune'], root)
  }
}

/** Playwright's global setup: builds both versions and returns the cleanup. */
export default async function prepareBuilds(): Promise<() => Promise<void>> {
  const root = process.cwd()
  const from =
    process.env[FROM_ENV] ??
    (await liveCommit(process.env[LIVE_ENV] ?? LIVE_URL))
  const commit = ensureCommit(root, from)
  console.log(`Upgrade test: the previous build is commit ${commit}.`)

  const workDir = await mkdtemp(join(tmpdir(), 'gentle-day-upgrade-'))
  const cleanUp = () => rm(workDir, { recursive: true, force: true })
  try {
    const previous = join(workDir, 'previous')
    await buildPrevious(root, commit, workDir, previous)

    // The new build is the working tree's dist/, the same files the workflow then uploads.
    const built = npm(['run', 'build'], root, process.env)
    if (!built.ok) fail('npm run build failed for the new build.', built.output)

    process.env[PREVIOUS_DIR_ENV] = previous
    process.env[CURRENT_DIR_ENV] = resolve(root, 'dist')
  } catch (error) {
    await cleanUp()
    throw error
  }
  return cleanUp
}
