/**
 * Every piece of on-screen text in Polish (FR-11, D-36). Nothing here says whether the owner is a
 * woman or a man (FR-11.e): no past tense about the owner and no adjective for them. Built-in ideas
 * are not here (T-23). The calm-text check reads this file against the Polish list (NFR-6).
 */
import type { Energy } from '../../data/types.ts'
import type { AreaId } from '../../library/areas.ts'
import { plural, type PluralForms } from '../plural.ts'
import type { Messages } from './en.ts'

const RULES = new Intl.PluralRules('pl-PL')

function counted(count: number, forms: PluralForms): string {
  return `${String(count)} ${plural(RULES, count, forms)}`
}

/** After "około" and "do", Polish has one form for one minute and another for more. */
function minutesAfterPreposition(minutes: number): string {
  return counted(minutes, { one: 'minuty', other: 'minut' })
}

const areas: Record<AreaId, string> = {
  body: 'Ciało',
  mind: 'Umysł',
  creativity: 'Twórczość',
  learning: 'Nauka',
  skills: 'Umiejętności',
  nature: 'Przyroda',
  home: 'Dom',
  social: 'Łagodne kroki ku ludziom',
  career: 'Praca i możliwości',
}

const energies: Record<Energy, string> = {
  low: 'Mała',
  medium: 'Średnia',
  high: 'Duża',
}

/** The energy of an idea, as its details say it. */
const energyDetails: Record<Energy, string> = {
  low: 'mało energii',
  medium: 'średnio energii',
  high: 'dużo energii',
}

/** Keyed by `Date.getDay()`: 0 is Sunday. */
const weekdays: Record<number, string> = {
  0: 'Niedziela',
  1: 'Poniedziałek',
  2: 'Wtorek',
  3: 'Środa',
  4: 'Czwartek',
  5: 'Piątek',
  6: 'Sobota',
}

export const pl: Messages = {
  appName: 'Gentle Day',
  areas,
  energies,
  energyDetails,
  weekdays,

  common: {
    notSaved: 'Teraz nie udaje się tego zapisać. Nic się nie zmieniło.',
    giveWords: 'Wystarczy kilka słów.',
    closeNote: 'Zamknij notkę',
    cancel: 'Anuluj',
    saveChanges: 'Zapisz zmiany',
    addIt: 'Dodaj',
    edit: 'Edytuj',
    delete: 'Usuń',
    deleteForGood: 'Usuń na zawsze',
    keepIt: 'Zostaw',
    added: 'Dodane.',
    saved: 'Zapisane.',
    deleted: 'Usunięte.',
    other: 'Inne',
    aboutMinutes: (minutes: number) =>
      `około ${minutesAfterPreposition(minutes)}`,
    firstStep: (step: string) => `Pierwszy krok: ${step}`,
  },

  shell: {
    places: 'Miejsca',
    updated: 'Gentle Day ma nową wersję. Wszystko, co zapisane, nadal tu jest.',
  },

  places: {
    today: { label: 'Dzisiaj' },
    ideas: {
      label: 'Pomysły',
      intro:
        'Małe pomysły do przeglądania, zachowania, zmieniania i dodawania.',
    },
    journey: {
      label: 'Droga',
      intro: 'Twoje nocne niebo i spokojne spojrzenie na to, co już za tobą.',
    },
    settings: { label: 'Ustawienia' },
    interview: {
      label: 'Kilka pytań',
      intro:
        'Wszystkie są nieobowiązkowe. Odpowiedzi pomagają dobrać pomysły do ciebie i zawsze można je zmienić w Ustawieniach.',
    },
    tasks: {
      label: 'Twoje sprawy',
      intro:
        'Jednorazowe zadania i małe stałe zwyczaje. W ich dniu znajdziesz je na stronie Dzisiaj.',
    },
  },

  /** No two lists share a line, so a change of list can never repeat yesterday's words (D-34). */
  greetings: {
    morning: [
      'Dzień dobry. Nie ma pośpiechu.',
      'Poranek. Spokojnie i łagodnie.',
      'Dzień dobry. Miło cię widzieć.',
      'Niech ten ranek zacznie się miękko.',
      'Cześć i dobrego poranka.',
    ],
    afternoon: [
      'Dzień dobry. Wszystko we własnym tempie.',
      'Cześć. Łagodnego popołudnia.',
      'Miłego popołudnia. Dobrze cię widzieć.',
      'Popołudnie. Jest czas na coś małego.',
      'Cześć i dobrego popołudnia.',
    ],
    evening: [
      'Dobry wieczór. Powoli jest w sam raz.',
      'Cześć. Spokojnego wieczoru.',
      'Dobry wieczór. Miło, że tu jesteś.',
      'Wieczór. Rozgość się, jak chcesz.',
      'Cześć i dobrego wieczoru.',
    ],
    back: [
      'Witaj z powrotem. Dobrze cię znów widzieć.',
      'Witaj ponownie. Zacznij, gdzie chcesz.',
      'Cześć znowu i witaj.',
      'Jak miło, że tu jesteś. Witaj z powrotem.',
      'Dobrze, że jesteś. Jedna mała rzecz to już dużo.',
    ],
  },

  today: {
    notRead:
      'Teraz nie udaje się wczytać dzisiejszego dnia. Twoje dane są bez zmian. Ponowne otwarcie aplikacji może pomóc.',
    surpriseHeading: 'Niespodzianka na dziś',
    noSurprise: 'Dziś bez niespodzianki: wszystkie pomysły odpoczywają.',
    setAside: 'Odłożone na dziś. Jutro będzie nowa niespodzianka.',
    onList: 'Jest już na dzisiejszej liście.',
    tryIt: 'Spróbuj dzisiaj',
    savedForLater: 'Zapisane na później.',
    saveForLater: 'Zapisz na później',
    skip: 'Pomiń',
    picksHeading: 'Wybrane na dziś',
    nothingPicked:
      'Na razie nic nie jest wybrane. Jedna mała rzecz w zupełności wystarczy, a spokojny dzień też jest w porządku.',
    full: 'Trzy rzeczy naraz w zupełności wystarczą. Gdy któraś będzie zrobiona lub odpuszczona, zwolni się miejsce.',
    offer: 'Ta rzecz wciąż wraca. Coś lżejszego też będzie w porządku.',
    smallStart: (title: string) => `Mały początek: ${title}`,
    done: 'Zrobione',
    otherOptions: 'Inne możliwości',
    carry: 'Przenieś na jutro',
    shrink: 'Zmniejsz do pierwszego kroku',
    park: 'Odłóż na później',
    letGo: 'Odpuść',
    after: {
      done: 'Zrobione. Miła próba.',
      carry: 'Przeniesione na jutro.',
      shrink: 'Zmniejszone: teraz tylko pierwszy krok.',
      letGo: 'Odpuszczone. To w porządku.',
      park: 'Odłożone na później.',
    },
    ownHeading: 'Twoje sprawy',
    addToToday: 'Dodaj na dziś',
    addedToToday: 'Dodane na dziś.',
    ownLink: 'Dodaj lub zmień swoje sprawy',
    ideasHeading: 'Kilka pomysłów',
    lowEnergy: 'Dziś mało energii',
    lighter: 'Lżejsze pomysły na dziś.',
    noIdeas: 'Teraz nie ma innych pomysłów do zaproponowania.',
    showOther: 'Pokaż inne pomysły',
    otherShown: 'Oto kilka innych pomysłów.',
    restDay:
      'Dzień odpoczynku też jest w porządku. Nic tu nie musi się dziś wydarzyć.',
  },

  stuck: {
    button: 'Trudno mi zacząć',
    startHere: (step: string) => `Zacznij tutaj: ${step}`,
    justFive: 'Tylko pięć minut',
    smallest: 'Najmniejsza rzecz na dwie minuty',
  },

  timer: {
    heading: 'Pięć minut',
    carryOn: 'Kontynuuj, jak długo chcesz.',
    ended: 'Minęło pięć minut.',
    stop: 'Zakończ tutaj',
    keepGoing: 'Jeszcze trochę',
    notNow: 'Nie teraz',
    stopped: 'Na tym koniec. Pięć minut to prawdziwy początek.',
  },

  ideas: {
    notRead:
      'Teraz nie udaje się wczytać pomysłów. Twoje dane są bez zmian. Ponowne otwarcie aplikacji może pomóc.',
    empty: 'Teraz nic tu nie ma.',
    draft:
      'Szkic. Nie pojawia się w propozycjach, dopóki brakuje którejś części.',
    ownHeading: 'Twoje własne',
    addOwn: 'Dodaj własny pomysł',
    listHeading: 'Lista pomysłów',
    filter: 'Filtry',
    show: 'Pokaż',
    showAll: 'Wszystkie pomysły',
    showSaved: 'Zapisane na później',
    showOwn: 'Twoje własne',
    showHidden: 'Ukryte',
    area: 'Obszar',
    energy: 'Energia',
    time: 'Czas',
    any: 'Dowolnie',
    upToMinutes: (minutes: number) => `Do ${minutesAfterPreposition(minutes)}`,
    saveForLater: 'Zapisz na później',
    removeSaved: 'Usuń z zapisanych',
    hide: 'Ukryj',
    unhide: 'Przestań ukrywać',
    bringBack: 'Przywróć oryginał',
    showMore: 'Pokaż więcej pomysłów',
    change: (title: string | undefined) => `Zmień: ${title ?? 'ten pomysł'}`,
    hidden: 'Ukryte. Nie pojawi się w propozycjach.',
    originalBack: 'Oryginał wrócił.',
    addedDraft: 'Dodane jako szkic.',
    savedDraft: 'Zapisane jako szkic.',
    withSameName: (said: string) =>
      `${said} Inny pomysł też ma tę nazwę; oba zostają.`,
  },

  ideaForm: {
    what: 'Co to jest?',
    area: 'Obszar',
    notChosen: 'Nie wybrano',
    minutes: 'Przybliżony czas w minutach',
    energy: 'Energia',
    tinyStep: 'Najmniejszy pierwszy krok',
    door: 'Dokąd to może prowadzić (nieobowiązkowe)',
    badTime: 'Podaj czas jako pełną liczbę minut.',
    notComplete:
      'Uzupełnij każdą część. Puste może zostać tylko pole o tym, dokąd to prowadzi.',
    draftNote:
      'Potrzebna jest tylko nazwa. Dopóki reszta nie jest uzupełniona, to szkic i nie pojawia się w propozycjach.',
  },

  tasks: {
    notRead:
      'Teraz nie udaje się wczytać twoich spraw. Twoje dane są bez zmian. Ponowne otwarcie aplikacji może pomóc.',
    noDay: 'Wybierz dzisiejszy lub późniejszy dzień.',
    noWeekday: 'Wybierz co najmniej jeden dzień tygodnia.',
    empty: 'Na razie nic tu nie ma. Możesz coś dodać w dowolnej chwili.',
    back: 'Wróć do strony Dzisiaj',
    addHeading: 'Dodaj sprawę',
    listHeading: 'To, co masz',
    what: 'Co to jest?',
    tinyStep: 'Najmniejszy pierwszy krok (nieobowiązkowy)',
    when: 'Kiedy',
    once: 'Raz, wybranego dnia',
    routine: 'W wybrane dni tygodnia',
    day: 'Dzień',
    weekdays: 'Dni tygodnia',
    paused: (when: string) => `${when} · Wstrzymane`,
    pause: 'Wstrzymaj',
    resume: 'Wznów',
    resumed: 'Wznowione.',
    wasPaused: 'Wstrzymane.',
    change: (title: string) => `Zmień: ${title}`,
  },

  interview: {
    notRead:
      'Teraz nie udaje się wczytać pytań. Twoje odpowiedzi są bez zmian, a strona Dzisiaj działa i bez nich.',
    label: 'Pytania',
    position: (position: number, total: number) =>
      `Pytanie ${String(position)} z ${String(total)}`,
    next: 'Dalej',
    finish: 'Zakończ',
    skipOne: 'Pomiń to pytanie',
    back: 'Wstecz',
    skipAll: 'Pomiń i przejdź do strony Dzisiaj',
    questions: {
      enjoy: 'Co już sprawia ci przyjemność?',
      energy: 'Ile energii masz w zwykły dzień?',
      time: 'Ile czasu zwykle znajduje się na coś małego?',
      explore: 'Które obszary chcesz poznać?',
      avoid: 'Czy coś na razie pominąć?',
    },
    timeChoice: (minutes: number) =>
      `Około ${minutesAfterPreposition(minutes)}`,
    settingsHeading: 'Twoje odpowiedzi',
    settingsIntro:
      'Kilka nieobowiązkowych pytań o to, co lubisz, o energię i czas. Pomagają dobrać pomysły do ciebie.',
    change: 'Zmień odpowiedzi',
  },

  journey: {
    notRead:
      'Teraz nie udaje się wczytać twojej drogi. Twoje dane są bez zmian. Ponowne otwarcie aplikacji może pomóc.',
    empty:
      'Na razie nic tu nie ma. Pojawi się tu to, czego spróbujesz, i słowa, które zachowasz.',
    skyHeading: 'Twoje niebo',
    historyHeading: 'Spojrzenie wstecz',
    days: 'Dni',
    earlier: 'Pokaż wcześniejsze dni',
    savedHeading: 'Zapisane na później',
    soFar: 'Twoja dotychczasowa droga',
    firstWeeks: (ideas: number, areaCount: number) =>
      `Różne pomysły wypróbowane w pierwszych czterech tygodniach: ${String(ideas)}. Obszary: ${String(areaCount)}.`,
    moreThanOneWeek: (titles: readonly string[]) =>
      `Wypróbowane w więcej niż jednym tygodniu: ${titles.join(', ')}.`,
    ownThing: 'Coś twojego',
    triedThing: 'Coś wypróbowanego',
    yourWords: 'Twoje słowa',
  },

  reflection: {
    heading: 'Jedno zdanie o dzisiejszym dniu',
    keepWords: 'Zachowaj te słowa',
    /** Keyed by the id stored with each answer, so never reuse an id for other words. */
    questions: {
      'small-joy': 'Jaka jedna mała dobra rzecz wydarzyła się dzisiaj?',
      noticed: 'Co dziś przykuło twoją uwagę?',
      enjoyed: 'Co dziś sprawiło ci przyjemność, choćby odrobinę?',
      curious: 'Co cię dziś zaciekawiło?',
      again: 'Czy jest coś, co chcesz zrobić jeszcze raz?',
      ease: 'Co dziś przyszło z łatwością?',
      thanks: 'Kto lub co cieszy cię dzisiaj?',
      learned: 'Co nowego przyniósł dzisiejszy dzień?',
      kind: 'Jakie ciepłe słowo pasuje do dzisiaj?',
      tomorrow: 'Co miłego mogłoby być jutro?',
    },
  },

  sky: {
    empty: 'Spokojne nocne niebo. Każdy wypróbowany pomysł dodaje gwiazdę.',
    count: (stars: number, constellations: number) =>
      `${counted(stars, { one: 'gwiazda', few: 'gwiazdy', other: 'gwiazd' })} w ${counted(constellations, { one: 'gwiazdozbiorze', other: 'gwiazdozbiorach' })}`,
    legend: 'Gwiazdozbiory',
  },

  storage: {
    heading: 'Pamięć',
    persistent:
      'Twoje dane są bezpieczne na tym urządzeniu. Przeglądarka nie usunie ich, żeby zwolnić miejsce.',
    bestEffort:
      'Twoje dane zostają na tym urządzeniu. Przeglądarka może je usunąć, jeśli zabraknie miejsca.',
    unsupported:
      'Ta przeglądarka nie potrafi powiedzieć, czy twoje dane są bezpieczne.',
  },

  backup: {
    heading: 'Kopia zapasowa',
    intro:
      'Zapisz wszystko w jednym pliku, który możesz trzymać gdzie indziej, na przykład na komputerze.',
    export: 'Zapisz kopię zapasową',
    none: 'Nie ma jeszcze żadnej kopii zapasowej.',
    last: (date: string) => `Ostatnia kopia: ${date}`,
    notSaved: 'Tym razem nie udaje się zapisać kopii. Twoje dane są bez zmian.',
    restoreHeading: 'Przywracanie',
    restoreIntro:
      'Przywróć wszystko z pliku kopii, na tym urządzeniu lub na nowym.',
    choose: 'Przywróć z kopii',
    confirm: (date: string) =>
      `Ta kopia pochodzi z dnia ${date}. Przywrócenie zastąpi nią to, co jest teraz w Gentle Day. Obecna zawartość najpierw trafi do pliku.`,
    restore: 'Przywróć tę kopię',
    keep: 'Zostaw wszystko bez zmian',
    restored: 'Wszystko z kopii wróciło.',
    savedBefore: (name: string) =>
      `Poprzednia zawartość jest zapisana jako ${name}.`,
    notRestored:
      'Tym razem nie udaje się przywrócić kopii. Nic się nie zmieniło.',
    refused: {
      unreadable:
        'Tego pliku nie da się odczytać jako kopii. Może być uszkodzony. Nic się nie zmieniło.',
      'not-backup':
        'Ten plik nie jest kopią z Gentle Day. Nic się nie zmieniło.',
      damaged:
        'Ten plik kopii jest uszkodzony, więc nie da się go przywrócić. Nic się nie zmieniło.',
      newer:
        'Ta kopia pochodzi z nowszej wersji Gentle Day. Zaktualizuj aplikację i wybierz plik ponownie. Nic się nie zmieniło.',
    },
  },

  backupHint: {
    heading: 'Kopia zapasowa',
    text: 'Od ostatniej kopii minęło już trochę czasu. Świeża kopia chroni wszystko, co tu zapisane.',
    link: 'Zapisz kopię w Ustawieniach',
  },

  language: {
    heading: 'Język',
  },
}
