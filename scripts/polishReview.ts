/**
 * Writes polish-review.md: every Polish line and idea beside the English, for the owner to read in one
 * sitting before Polish is turned on (D-36, T-23). Run it with `npm run review:polish`. The file is
 * made from the catalogs, so change those and not the file.
 */
import { writeFileSync } from 'node:fs'
import { en } from '../src/i18n/catalogs/en.ts'
import { pl } from '../src/i18n/catalogs/pl.ts'
import { AREAS, LIBRARY } from '../src/library/index.ts'
import { PL_IDEAS } from '../src/library/pl.ts'

const OUTPUT = new URL('../polish-review.md', import.meta.url)

/** A title or a date, to stand where the app puts one. */
const NAME = '‹…›'

/** What each line that takes values is shown with; counts pick one of every Polish plural form. */
const SAMPLES: Partial<Record<string, readonly (readonly unknown[])[]>> = {
  'common.aboutMinutes': [[1], [5]],
  'common.firstStep': [[NAME]],
  'today.smallStart': [[NAME]],
  'stuck.startHere': [[NAME]],
  'ideas.upToMinutes': [[1], [30]],
  'ideas.change': [[NAME], [undefined]],
  'ideas.withSameName': [[NAME]],
  'tasks.paused': [[NAME]],
  'tasks.change': [[NAME]],
  'interview.position': [[1, 5]],
  'interview.timeChoice': [[15]],
  'journey.firstWeeks': [[12, 4]],
  'journey.moreThanOneWeek': [[[NAME, NAME]]],
  'sky.count': [
    [1, 1],
    [2, 2],
    [5, 2],
    [22, 3],
  ],
  'backup.last': [[NAME]],
  'backup.confirm': [[NAME]],
  'backup.savedBefore': [[NAME]],
}

type Row = [where: string, english: string, polish: string]

function rows(english: unknown, polish: unknown, path: string): Row[] {
  if (typeof english === 'string') return [[path, english, String(polish)]]
  if (typeof english === 'function') {
    const samples = SAMPLES[path]
    if (samples === undefined) {
      // A new line with values must be added above, or it would be left out of the review.
      throw new Error(`Gentle Day: no sample values for "${path}".`)
    }
    const say = (line: unknown, values: readonly unknown[]) =>
      (line as (...args: readonly unknown[]) => string)(...values)
    return samples.map((values) => [
      path,
      say(english, values),
      say(polish, values),
    ])
  }
  const other = polish as Record<string, unknown>
  return Object.entries(english as Record<string, unknown>).flatMap(
    ([key, value]) => rows(value, other[key], `${path}.${key}`),
  )
}

function table(head: readonly string[], body: readonly string[][]): string {
  const line = (cells: readonly string[]) =>
    `| ${cells.map((cell) => cell.replaceAll('|', '\\|')).join(' | ')} |`
  return [line(head), line(head.map(() => '---')), ...body.map(line)].join('\n')
}

const sections = Object.entries(en).map(([name, english]) => {
  const polish = (pl as unknown as Record<string, unknown>)[name]
  return `## ${name}\n\n${table(['Where', 'English', 'Polski'], rows(english, polish, name))}`
})

const ideas = AREAS.map(({ id }) => {
  const body = LIBRARY.filter((idea) => idea.area === id).flatMap((idea) => {
    const polish = PL_IDEAS[idea.id]
    return [
      [idea.id, idea.title, polish?.title ?? ''],
      ['first step', idea.tinyStep, polish?.tinyStep ?? ''],
      ...(idea.door === undefined
        ? []
        : [['leads to', idea.door, polish?.door ?? '']]),
    ]
  })
  return `## Ideas: ${en.areas[id]} / ${pl.areas[id]}\n\n${table(['Idea', 'English', 'Polski'], body)}`
})

const intro = `# Polish review

Read the Polski column and note what to change, with the name in the first column (an idea's number,
such as body-001, or a line's place, such as today.done). \`${NAME}\` stands for a title or a date.`

writeFileSync(OUTPUT, `${[intro, ...sections, ...ideas].join('\n\n')}\n`)
console.log(
  `Wrote polish-review.md: ${String(LIBRARY.length)} ideas and every screen line.`,
)
