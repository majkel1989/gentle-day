import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { FROM_ENV, LIVE_ENV } from './prepareBuilds.ts'

/**
 * `npm run e2e:upgrade [-- --from <commit>] [--live <url>] [playwright options]`
 *
 * Runs the upgrade test (NFR-5.c, D-25). The previous build is the live one, unless --from names
 * another commit (for example before a push) or --live names another site. Other options, such as
 * --project android-phone, go to Playwright. Plain Node, so it runs in Windows PowerShell and CI.
 */
const env = { ...process.env }
const playwrightArgs: string[] = []
const args = process.argv.slice(2)
for (let index = 0; index < args.length; index += 1) {
  const arg = args[index]
  const value = args[index + 1]
  if (arg === '--from' || arg === '--live') {
    if (!value) {
      console.error(`${arg} needs a value.`)
      process.exit(2)
    }
    env[arg === '--from' ? FROM_ENV : LIVE_ENV] = value
    index += 1
  } else {
    playwrightArgs.push(arg)
  }
}

const cli = createRequire(import.meta.url).resolve('@playwright/test/cli')
const result = spawnSync(
  process.execPath,
  [cli, 'test', '--config', 'playwright.upgrade.config.ts', ...playwrightArgs],
  { env, stdio: 'inherit' },
)
process.exit(result.status ?? 1)
