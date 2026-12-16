/** Rows of one schema version, by table name. Every row carries its primary key. */
export type SampleTables = Readonly<
  Record<string, readonly Readonly<Record<string, unknown>>[]>
>

/**
 * Sample rows for every released schema version, shared by the migration tests (NFR-5.b) and the
 * browser upgrade test in e2e/upgrade (NFR-5.c, D-25). It has no imports, so e2e code can use it.
 *
 * Rules for a new schema version (D-16): add its entry here. Its rows are the previous version's
 * rows as its upgrade leaves them, plus rows for each table it adds. Rows use days long past and
 * no settings key the app writes by itself on start, so the app never overwrites them.
 */
export const SAMPLE_ROWS: Readonly<Record<number, SampleTables | undefined>> = {
  1: {
    settings: [{ key: 'lastBackupAt', value: '2026-11-01T08:00:00.000Z' }],
    interviewAnswers: [{ questionId: 'energy', values: ['calm'] }],
    picks: [
      {
        id: 1,
        day: '2026-11-19',
        ref: { kind: 'idea', ideaId: 'body-001' },
        status: 'open',
        carriedCount: 0,
        shrunk: false,
      },
    ],
    tasks: [
      {
        id: 1,
        title: 'Water the plants',
        schedule: { kind: 'once', day: '2026-11-20' },
        paused: false,
      },
    ],
    ideaStates: [{ ideaId: 'body-001', saved: true, hidden: false }],
    ideaLog: [{ id: 1, ideaId: 'body-001', kind: 'tried', day: '2026-11-19' }],
    ideaEdits: [{ ideaId: 'body-001', title: 'A slower walk' }],
    ownIdeas: [{ id: 'own:1', draft: true, title: 'Learn to juggle' }],
    reflections: [
      {
        day: '2026-11-19',
        questionId: 'small-joy',
        text: 'The light on the water.',
      },
    ],
    openedDays: [{ day: '2026-11-19' }],
  },
}

/** The sample rows of one version, or an error that says which entry is missing. */
export function sampleRowsOf(version: number): SampleTables {
  const rows = SAMPLE_ROWS[version]
  if (!rows) {
    throw new Error(
      `src/test/sampleRows.ts has no sample rows for schema version ${String(version)} (D-16).`,
    )
  }
  return rows
}
