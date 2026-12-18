/**
 * Every piece of on-screen text in English (FR-11, D-36). Another language is one object of the same
 * shape (`Messages`), so the type check refuses a missing line. Built-in ideas are not here: their
 * English words are the library itself (`src/library/`). The calm-text check reads this file (NFR-6).
 */
import type { Energy } from '../../data/types.ts'
import type { AreaId } from '../../library/areas.ts'
import { plural } from '../plural.ts'

const RULES = new Intl.PluralRules('en-GB')

function counted(count: number, word: string): string {
  return plural(RULES, count, {
    one: `${String(count)} ${word}`,
    other: `${String(count)} ${word}s`,
  })
}

const areas: Record<AreaId, string> = {
  body: 'Body',
  mind: 'Mind',
  creativity: 'Creativity',
  learning: 'Learning',
  skills: 'Skills',
  nature: 'Nature',
  home: 'Home',
  social: 'Gentle social steps',
  career: 'Career and opportunities',
}

const energies: Record<Energy, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

/** The energy of an idea, as its details say it. */
const energyDetails: Record<Energy, string> = {
  low: 'low energy',
  medium: 'medium energy',
  high: 'high energy',
}

/** Keyed by `Date.getDay()`: 0 is Sunday. */
const weekdays: Record<number, string> = {
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
}

export const en = {
  appName: 'Gentle Day',
  areas,
  energies,
  energyDetails,
  weekdays,

  common: {
    notSaved: 'That could not be saved just now. Nothing changed.',
    giveWords: 'Give it a few words.',
    closeNote: 'Close the note',
    cancel: 'Cancel',
    saveChanges: 'Save changes',
    addIt: 'Add it',
    edit: 'Edit',
    delete: 'Delete',
    deleteForGood: 'Delete for good',
    keepIt: 'Keep it',
    added: 'Added.',
    saved: 'Saved.',
    deleted: 'Deleted.',
    other: 'Other',
    aboutMinutes: (minutes: number) => `about ${String(minutes)} minutes`,
    firstStep: (step: string) => `First step: ${step}`,
  },

  shell: {
    places: 'Places',
    updated: 'Gentle Day was updated. Everything you saved is still here.',
  },

  places: {
    today: { label: 'Today' },
    ideas: {
      label: 'Ideas',
      intro: 'Small ideas to browse, keep, change or add to.',
    },
    journey: {
      label: 'Journey',
      intro: 'Your night sky, and a calm look back at what you tried.',
    },
    settings: { label: 'Settings' },
    interview: {
      label: 'A few questions',
      intro:
        'All optional. Your answers help the ideas fit you, and you can change them any time in Settings.',
    },
    tasks: {
      label: 'Your own things',
      intro:
        'One-off tasks and small routines. On their day, Today offers them to you.',
    },
  },

  /** No two lists share a line, so a change of list can never repeat yesterday's words (D-34). */
  greetings: {
    morning: [
      'Good morning. No rush at all.',
      'Morning. Take it gently.',
      'Good morning. It is nice to see you.',
      'A soft start to you this morning.',
      'Hello, and good morning.',
    ],
    afternoon: [
      'Good afternoon. No rush at all.',
      'Hello. A gentle afternoon to you.',
      'Good afternoon. It is nice to see you.',
      'Afternoon. There is time for something small.',
      'Hello, and good afternoon.',
    ],
    evening: [
      'Good evening. Slow is just right.',
      'Hello. A quiet evening to you.',
      'Good evening. It is nice to see you.',
      'Evening. Settle in as you like.',
      'Hello, and good evening.',
    ],
    back: [
      'Welcome back. It is good to see you.',
      'Welcome back. Start wherever you like.',
      'Hello again, and welcome.',
      'It is lovely to have you here. Welcome back.',
      'Welcome back. One small thing is plenty.',
    ],
  },

  today: {
    notRead:
      'Today could not be read just now. Your data is unchanged. Opening the app again may help.',
    surpriseHeading: "Today's surprise",
    noSurprise: 'No surprise today: every idea is resting.',
    setAside: 'Set aside for today. Another surprise comes tomorrow.',
    onList: "It is on today's list.",
    tryIt: 'Try it today',
    savedForLater: 'Saved for later.',
    saveForLater: 'Save for later',
    skip: 'Skip',
    picksHeading: 'Picked for today',
    nothingPicked:
      'Nothing picked yet. One small thing is plenty, and a quiet day is fine too.',
    full: 'Three at a time is plenty. Once one is done or let go, there is room for another.',
    offer: 'This one keeps coming along. Something lighter is fine too.',
    smallStart: (title: string) => `A small start on: ${title}`,
    done: 'Done',
    otherOptions: 'Other options',
    carry: 'Carry to tomorrow',
    shrink: 'Shrink to the first step',
    park: 'Park it for later',
    letGo: 'Let it go',
    after: {
      done: 'Done. Nicely tried.',
      carry: 'Moved to tomorrow.',
      shrink: 'Made smaller: just the first step now.',
      letGo: 'Let go. That is fine.',
      park: 'Parked for later.',
    },
    ownHeading: 'Your own things',
    addToToday: 'Add to today',
    addedToToday: 'Added to today.',
    ownLink: 'Add or change your own things',
    ideasHeading: 'A few ideas',
    lowEnergy: 'Low energy today',
    lighter: 'Lighter ideas for today.',
    noIdeas: 'No other ideas to suggest just now.',
    showOther: 'Show other ideas',
    otherShown: 'Here are a few other ideas.',
    restDay: 'A rest day is fine too. Nothing here has to happen today.',
  },

  stuck: {
    button: "I'm stuck",
    startHere: (step: string) => `Start here: ${step}`,
    justFive: 'Just five minutes',
    smallest: 'The smallest thing you could do in two minutes',
  },

  timer: {
    heading: 'Five minutes',
    carryOn: 'Carry on for as long as you like.',
    ended: "That's five minutes.",
    stop: 'Stop here',
    keepGoing: 'Keep going',
    notNow: 'Not now',
    stopped: 'Stopped there. Five minutes is a real start.',
  },

  ideas: {
    notRead:
      'The ideas could not be read just now. Your data is unchanged. Opening the app again may help.',
    empty: 'Nothing here just now.',
    draft: 'Draft. It is not suggested until every part is filled in.',
    ownHeading: 'Your own',
    addOwn: 'Add your own idea',
    listHeading: 'The ideas',
    filter: 'Filter',
    show: 'Show',
    showAll: 'All ideas',
    showSaved: 'Saved for later',
    showOwn: 'Your own',
    showHidden: 'Hidden',
    area: 'Area',
    energy: 'Energy',
    time: 'Time',
    any: 'Any',
    upToMinutes: (minutes: number) => `Up to ${String(minutes)} minutes`,
    saveForLater: 'Save for later',
    removeSaved: 'Remove from saved',
    hide: 'Hide',
    unhide: 'Stop hiding',
    bringBack: 'Bring back the original',
    showMore: 'Show more ideas',
    change: (title: string | undefined) => `Change ${title ?? 'this idea'}`,
    hidden: 'Hidden. It will not be suggested.',
    originalBack: 'The original is back.',
    addedDraft: 'Added as a draft.',
    savedDraft: 'Saved as a draft.',
    withSameName: (said: string) =>
      `${said} Another idea has this name too; both are kept.`,
  },

  ideaForm: {
    what: 'What is it?',
    area: 'Area',
    notChosen: 'Not chosen',
    minutes: 'Rough time in minutes',
    energy: 'Energy',
    tinyStep: 'Smallest first step',
    door: 'Where it could lead (optional)',
    badTime: 'Give the time as a whole number of minutes.',
    notComplete: 'Fill in each part. Only where it could lead may stay empty.',
    draftNote:
      'Only the name is needed. Until the rest is filled in, it is kept as a draft and not suggested.',
  },

  tasks: {
    notRead:
      'Your own things could not be read just now. Your data is unchanged. Opening the app again may help.',
    noDay: 'Choose today or a later day.',
    noWeekday: 'Choose at least one weekday.',
    empty: 'Nothing here yet. Add one whenever you like.',
    back: 'Back to Today',
    addHeading: 'Add one',
    listHeading: 'What you have',
    what: 'What is it?',
    tinyStep: 'Smallest first step (optional)',
    when: 'When',
    once: 'Once, on a day',
    routine: 'On some weekdays',
    day: 'Day',
    weekdays: 'Weekdays',
    paused: (when: string) => `${when} · Paused`,
    pause: 'Pause',
    resume: 'Resume',
    resumed: 'Resumed.',
    wasPaused: 'Paused.',
    change: (title: string) => `Change ${title}`,
  },

  interview: {
    notRead:
      'The questions could not be read just now. Your answers are unchanged, and Today works without them.',
    label: 'Questions',
    position: (position: number, total: number) =>
      `Question ${String(position)} of ${String(total)}`,
    next: 'Next',
    finish: 'Finish',
    skipOne: 'Skip this one',
    back: 'Back',
    skipAll: 'Skip, go to Today',
    questions: {
      enjoy: 'What do you already enjoy?',
      energy: 'How is your energy on a usual day?',
      time: 'How much time is usually free for something small?',
      explore: 'Which areas would you like to explore?',
      avoid: 'Anything to leave out for now?',
    },
    timeChoice: (minutes: number) => `About ${String(minutes)} minutes`,
    settingsHeading: 'Your answers',
    settingsIntro:
      'A few optional questions about what you enjoy, your energy and your time. They help the ideas fit you.',
    change: 'Change your answers',
  },

  journey: {
    notRead:
      'Your journey could not be read just now. Your data is unchanged. Opening the app again may help.',
    empty:
      'Nothing here yet. What you try, and any words you keep, will show here.',
    skyHeading: 'Your sky',
    historyHeading: 'Looking back',
    days: 'Days',
    earlier: 'Show earlier days',
    savedHeading: 'Saved for later',
    soFar: 'Your journey so far',
    firstWeeks: (ideas: number, areaCount: number) =>
      `Different ideas tried in the first four weeks: ${String(ideas)}. Areas: ${String(areaCount)}.`,
    moreThanOneWeek: (titles: readonly string[]) =>
      `Tried in more than one week: ${titles.join(', ')}.`,
    ownThing: 'Something of your own',
    triedThing: 'Something you tried',
    yourWords: 'Your words',
  },

  reflection: {
    heading: 'One line about today',
    keepWords: 'Keep these words',
    /** Keyed by the id stored with each answer, so never reuse an id for other words. */
    questions: {
      'small-joy': 'What was one small good thing today?',
      noticed: 'What did you notice today?',
      enjoyed: 'What did you enjoy, even a little?',
      curious: 'What made you curious today?',
      again: 'Is there something you would like to do again?',
      ease: 'What felt easy today?',
      thanks: 'Who or what are you glad of today?',
      learned: 'What is one thing you found out today?',
      kind: 'What is a kind word for today?',
      tomorrow: 'What would be nice tomorrow?',
    },
  },

  sky: {
    empty: 'A quiet night sky. Each idea you try adds a star.',
    count: (stars: number, constellations: number) =>
      `${counted(stars, 'star')} in ${counted(constellations, 'constellation')}`,
    legend: 'Constellations',
  },

  storage: {
    heading: 'Storage',
    persistent:
      'Your data is kept safe on this device. The browser will not clear it to free up space.',
    bestEffort:
      'Your data stays on this device. The browser may clear it if space runs low.',
    unsupported: 'This browser cannot say whether your data is kept safe.',
  },

  backup: {
    heading: 'Backup',
    intro:
      'Save everything in one file you can keep somewhere else, such as on a computer.',
    export: 'Export a backup',
    none: 'No backup has been made yet.',
    last: (date: string) => `Last backup: ${date}`,
    notSaved:
      'The backup could not be saved this time. Your data is unchanged.',
    restoreHeading: 'Restore',
    restoreIntro:
      'Bring back everything from a backup file, on this device or a new one.',
    choose: 'Restore from a backup',
    confirm: (date: string) =>
      `This backup is from ${date}. Restoring it puts its data in place of what is in Gentle Day now. Anything here now is saved to a file first.`,
    restore: 'Restore this backup',
    keep: 'Keep things as they are',
    restored: 'Everything from the backup is back.',
    savedBefore: (name: string) => `What was here before is saved as ${name}.`,
    notRestored:
      'The backup could not be restored this time. Nothing was changed.',
    refused: {
      unreadable:
        'This file could not be read as a backup. It may be damaged. Nothing was changed.',
      'not-backup':
        'This file is not a Gentle Day backup. Nothing was changed.',
      damaged:
        'This backup file is damaged, so it cannot be restored. Nothing was changed.',
      newer:
        'This backup comes from a newer version of Gentle Day. Update the app, then choose the file again. Nothing was changed.',
    },
  },

  backupHint: {
    heading: 'A backup',
    text: 'It has been a while since the last backup. A fresh one keeps everything you saved here safe.',
    link: 'Export a backup in Settings',
  },

  /** In place of a page that could not be drawn (NFR-5.d). */
  crash: {
    heading: 'This page could not be shown just now',
    text: 'Your data is unchanged. You can export a backup to be on the safe side, then reload.',
    saved: 'The backup is saved.',
    reload: 'Reload',
  },

  language: {
    heading: 'Language',
  },
}

export type Messages = typeof en
