import { db } from '../data/db.ts'

/** Starts a test with an empty app database, so tests never see each other's rows. */
export async function resetDb(): Promise<void> {
  await db.delete()
  await db.open()
}
