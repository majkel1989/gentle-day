const AREA_IDS = [
  'body',
  'mind',
  'creativity',
  'learning',
  'skills',
  'nature',
  'home',
  'social',
  'career',
] as const

export type AreaId = (typeof AREA_IDS)[number]

/** The nine areas of the idea library (FR-2.a), in the order they are listed. Their names are in the message catalogs. */
export const AREAS: readonly { id: AreaId }[] = AREA_IDS.map((id) => ({ id }))
