// Where the two builds of the upgrade test are (D-25). The global setup (prepareBuilds.ts) builds
// them and sets these variables, which Playwright passes on to every test worker.
export const PREVIOUS_DIR_ENV = 'GENTLE_DAY_UPGRADE_PREVIOUS_DIR'
export const CURRENT_DIR_ENV = 'GENTLE_DAY_UPGRADE_CURRENT_DIR'

export interface BuildDirs {
  /** The live build (or the one named with --from), rebuilt from its commit. */
  previous: string
  /** The build of the working tree, the one that will deploy. */
  current: string
}

export function buildDirs(): BuildDirs {
  const previous = process.env[PREVIOUS_DIR_ENV]
  const current = process.env[CURRENT_DIR_ENV]
  if (!previous || !current) {
    throw new Error(
      'The upgrade test needs both builds. Run it with `npm run e2e:upgrade`.',
    )
  }
  return { previous, current }
}
