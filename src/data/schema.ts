import type { Dexie, Transaction } from 'dexie'

export interface SchemaVersion {
  version: number
  /** Dexie store definitions: the primary key first, then the indexed fields. */
  stores: Record<string, string>
  /** Reshapes rows written by the previous version. Needed whenever existing rows must change. */
  upgrade?: (transaction: Transaction) => Promise<void>
}

/**
 * Every version the app has shipped, oldest first. Never edit a version that has shipped: add a
 * new one, with an `upgrade` where rows must change, and a test in `migrations.test.ts` that
 * upgrades data from the version before it without losing any (NFR-5.b).
 */
export const SCHEMA_VERSIONS: readonly SchemaVersion[] = [
  {
    version: 1,
    stores: {
      settings: 'key',
      interviewAnswers: 'questionId',
      picks: '++id, day',
      tasks: '++id',
      ideaStates: 'ideaId',
      ideaLog: '++id, ideaId, day',
      ideaEdits: 'ideaId',
      ownIdeas: 'id',
      reflections: 'day',
      openedDays: 'day',
    },
  },
]

export function applySchema(
  db: Dexie,
  versions: readonly SchemaVersion[],
): void {
  for (const { version, stores, upgrade } of versions) {
    const declared = db.version(version).stores(stores)
    if (upgrade) declared.upgrade(upgrade)
  }
}
