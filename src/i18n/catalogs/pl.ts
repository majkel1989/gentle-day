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
  social: 'Małe kroki wśród ludzi',
  career: 'Praca i możliwości',
}

const energies: Record<Energy, string> = {
  low: 'Niska',
  medium: 'Średnia',
  high: 'Wysoka',
}

/** The energy of an idea, as its details say it. */
const energyDetails: Record<Energy, string> = {
  low: 'niska energia',
  medium: 'średnia energia',
  high: 'wysoka energia',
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
    notSaved: 'Nie da się teraz tego zapisać. Nic się nie zmieniło.',
    giveWords: 'Wystarczy kilka słów.',
    closeNote: 'Zamknij komunikat',
    cancel: 'Anuluj',
    saveChanges: 'Zapisz zmiany',
    addIt: 'Dodaj',
    edit: 'Edytuj',
    delete: 'Usuń',
    deleteForGood: 'Usuń trwale',
    keepIt: 'Zostaw',
    added: 'Dodano.',
    saved: 'Zapisano.',
    deleted: 'Usunięto.',
    other: 'Inne',
    aboutMinutes: (minutes: number) =>
      `około ${minutesAfterPreposition(minutes)}`,
    firstStep: (step: string) => `Pierwszy krok: ${step}`,
  },

  shell: {
    places: 'Miejsca',
    updated:
      'Gentle Day ma nową wersję. Wszystko, co zostało zapisane, nadal tu jest.',
  },

  places: {
    today: { label: 'Dzisiaj' },
    ideas: {
      label: 'Pomysły',
      intro:
        'Małe pomysły do przeglądania. Możesz je zapisać na później, zmienić albo dodać własne.',
    },
    journey: {
      label: 'Droga',
      intro:
        'Twoje nocne niebo i to, co już za tobą. Do obejrzenia na spokojnie.',
    },
    settings: { label: 'Ustawienia' },
    interview: {
      label: 'Kilka pytań',
      intro:
        'Każde pytanie można pominąć. Odpowiedzi pomagają dopasować pomysły do ciebie, a w Ustawieniach zmienisz je w każdej chwili.',
    },
    tasks: {
      label: 'Własne sprawy',
      intro:
        'Sprawy jednorazowe i takie, które wracają w wybrane dni tygodnia. W swoim dniu pojawią się na stronie Dzisiaj.',
    },
  },

  /** No two lists share a line, so a change of list can never repeat yesterday's words (D-34). */
  greetings: {
    morning: [
      'Dzień dobry. Nie ma pośpiechu.',
      'Dzień dobry. Można zacząć powoli.',
      'Dzień dobry. Miło cię widzieć.',
      'Spokojnego poranka.',
      'Cześć, miłego poranka.',
    ],
    afternoon: [
      'Dzień dobry. Wszystko we własnym tempie.',
      'Cześć. Spokojnego popołudnia.',
      'Miłego popołudnia. Fajnie, że jesteś.',
      'Popołudnie to dobra pora na coś małego.',
      'Cześć, miłego popołudnia.',
    ],
    evening: [
      'Dobry wieczór. Wieczorem nie ma się dokąd spieszyć.',
      'Cześć. Spokojnego wieczoru.',
      'Dobry wieczór. Miło, że tu jesteś.',
      'Dobry wieczór. Rozgość się.',
      'Cześć, miłego wieczoru.',
    ],
    back: [
      'Witaj z powrotem. Miło cię znów widzieć.',
      'Witaj ponownie. Zacznij od tego, na co masz ochotę.',
      'Cześć. Dobrze, że zaglądasz.',
      'Jak miło, że znów tu jesteś.',
      'Dobrze, że jesteś. Jedna mała rzecz w zupełności wystarczy.',
    ],
  },

  today: {
    notRead:
      'Nie da się teraz wczytać strony Dzisiaj. Z twoimi danymi nic się nie stało. Czasem pomaga ponowne otwarcie aplikacji.',
    surpriseHeading: 'Niespodzianka na dziś',
    noSurprise: 'Dziś bez niespodzianki: wszystkie pomysły odpoczywają.',
    setAside: 'Odłożona na bok. Jutro pojawi się kolejna niespodzianka.',
    onList: 'Jest już na dzisiejszej liście.',
    tryIt: 'Wypróbuj dziś',
    savedForLater: 'Zapisano na później.',
    saveForLater: 'Zapisz na później',
    skip: 'Pomiń',
    picksHeading: 'Wybrane na dziś',
    nothingPicked:
      'Na razie nic nie wybrano. Wystarczy jedna mała rzecz, a spokojny dzień to też dobry dzień.',
    full: 'Trzy naraz w zupełności wystarczą. Kiedy jedna zniknie z listy, zrobi się miejsce na następną.',
    offer: 'Ta rzecz wciąż wraca. Może tym razem coś lżejszego?',
    smallStart: (title: string) => `Mały początek: ${title}`,
    done: 'Zrobione',
    otherOptions: 'Inne możliwości',
    carry: 'Przenieś na jutro',
    shrink: 'Zostaw tylko pierwszy krok',
    park: 'Odłóż na później',
    letGo: 'Odpuść',
    after: {
      done: 'Zrobione. Liczy się każda próba.',
      carry: 'Przeniesiono na jutro.',
      shrink: 'Został tylko pierwszy krok.',
      letGo: 'Odpuszczono. Nic nie szkodzi.',
      park: 'Odłożono na później.',
    },
    ownHeading: 'Własne sprawy',
    addToToday: 'Dodaj na dziś',
    addedToToday: 'Dodano na dziś.',
    ownLink: 'Dodaj lub zmień własne sprawy',
    ideasHeading: 'Kilka pomysłów',
    lowEnergy: 'Dziś mało energii',
    lighter: 'Lżejsze pomysły na dziś.',
    noIdeas: 'Na razie nie ma innych pomysłów.',
    showOther: 'Pokaż inne pomysły',
    otherShown: 'Oto kilka innych pomysłów.',
    restDay: 'Odpoczynek też się liczy. Dziś nic nie musi się wydarzyć.',
  },

  stuck: {
    button: 'Trudno mi zacząć',
    startHere: (step: string) => `Zacznij tutaj: ${step}`,
    justFive: 'Tylko pięć minut',
    smallest: 'Najmniejsza rzecz, jaką da się zrobić w dwie minuty',
  },

  timer: {
    heading: 'Pięć minut',
    carryOn: 'Rób swoje, jak długo chcesz.',
    ended: 'Minęło pięć minut.',
    stop: 'Zakończ',
    keepGoing: 'Jeszcze trochę',
    notNow: 'Nie teraz',
    stopped: 'Wystarczy na teraz. Pięć minut to już dobry początek.',
  },

  ideas: {
    notRead:
      'Nie da się teraz wczytać pomysłów. Z twoimi danymi nic się nie stało. Czasem pomaga ponowne otwarcie aplikacji.',
    empty: 'Na razie nic tu nie ma.',
    draft:
      'Szkic. Nie pojawia się w propozycjach, dopóki brakuje którejś części.',
    ownHeading: 'Własne pomysły',
    addOwn: 'Dodaj własny pomysł',
    listHeading: 'Lista pomysłów',
    filter: 'Filtry',
    show: 'Pokaż',
    showAll: 'Wszystkie pomysły',
    showSaved: 'Zapisane na później',
    showOwn: 'Własne',
    showHidden: 'Ukryte',
    area: 'Obszar',
    energy: 'Energia',
    time: 'Czas',
    any: 'Dowolnie',
    upToMinutes: (minutes: number) => `Do ${minutesAfterPreposition(minutes)}`,
    saveForLater: 'Zapisz na później',
    removeSaved: 'Usuń z zapisanych',
    hide: 'Ukryj',
    unhide: 'Pokaż ponownie',
    bringBack: 'Przywróć oryginał',
    showMore: 'Pokaż więcej pomysłów',
    change: (title: string | undefined) => `Zmień: ${title ?? 'ten pomysł'}`,
    hidden: 'Ukryto. Nie pojawi się w propozycjach.',
    originalBack: 'Przywrócono oryginał.',
    addedDraft: 'Dodano jako szkic.',
    savedDraft: 'Zapisano jako szkic.',
    withSameName: (said: string) =>
      `${said} Inny pomysł ma już taką nazwę. Oba zostają.`,
  },

  ideaForm: {
    what: 'Nazwa pomysłu',
    area: 'Obszar',
    notChosen: 'Nie wybrano',
    minutes: 'Przybliżony czas w minutach',
    energy: 'Energia',
    tinyStep: 'Najmniejszy pierwszy krok',
    door: 'Co może z tego wyrosnąć (nieobowiązkowe)',
    badTime: 'Podaj czas jako pełną liczbę minut.',
    notComplete:
      'Uzupełnij wszystkie pola. Puste może zostać tylko „Co może z tego wyrosnąć”.',
    draftNote:
      'Wystarczy sama nazwa. Dopóki reszta nie jest uzupełniona, to szkic i nie pojawia się w propozycjach.',
  },

  tasks: {
    notRead:
      'Nie da się teraz wczytać twoich spraw. Z twoimi danymi nic się nie stało. Czasem pomaga ponowne otwarcie aplikacji.',
    noDay: 'Wybierz dzisiejszy lub późniejszy dzień.',
    noWeekday: 'Wybierz co najmniej jeden dzień tygodnia.',
    empty: 'Na razie nic tu nie ma. Możesz coś dodać w dowolnej chwili.',
    back: 'Wróć do strony Dzisiaj',
    addHeading: 'Dodaj sprawę',
    listHeading: 'Lista spraw',
    what: 'Co to za sprawa?',
    tinyStep: 'Najmniejszy pierwszy krok (nieobowiązkowy)',
    when: 'Kiedy',
    once: 'Jednorazowo, w wybranym dniu',
    routine: 'W wybrane dni tygodnia',
    day: 'Dzień',
    weekdays: 'Dni tygodnia',
    paused: (when: string) => `${when} · Wstrzymane`,
    pause: 'Wstrzymaj',
    resume: 'Wznów',
    resumed: 'Wznowiono.',
    wasPaused: 'Wstrzymano.',
    change: (title: string) => `Zmień: ${title}`,
  },

  interview: {
    notRead:
      'Nie da się teraz wczytać pytań. Z twoimi odpowiedziami nic się nie stało, a strona Dzisiaj działa i bez nich.',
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
      time: 'Ile czasu zwykle masz na coś małego?',
      explore: 'Które obszary chcesz poznać?',
      avoid: 'Czy jest coś, co na razie wolisz pominąć?',
    },
    timeChoice: (minutes: number) =>
      `Około ${minutesAfterPreposition(minutes)}`,
    settingsHeading: 'Twoje odpowiedzi',
    settingsIntro:
      'Kilka nieobowiązkowych pytań o to, co lubisz, o energię i czas. Dzięki nim pomysły lepiej do ciebie pasują.',
    change: 'Zmień odpowiedzi',
  },

  journey: {
    notRead:
      'Nie da się teraz wczytać tej strony. Z twoimi danymi nic się nie stało. Czasem pomaga ponowne otwarcie aplikacji.',
    empty:
      'Na razie nic tu nie ma. Pojawi się tu to, czego spróbujesz, i słowa, które zachowasz.',
    skyHeading: 'Twoje niebo',
    historyHeading: 'Co już za tobą',
    days: 'Dni',
    earlier: 'Pokaż wcześniejsze dni',
    savedHeading: 'Zapisane na później',
    soFar: 'Twoja dotychczasowa droga',
    firstWeeks: (ideas: number, areaCount: number) =>
      `Różne pomysły wypróbowane w pierwszych czterech tygodniach: ${String(ideas)}. Obszary: ${String(areaCount)}.`,
    moreThanOneWeek: (titles: readonly string[]) =>
      `Wypróbowane w więcej niż jednym tygodniu: ${titles.join(', ')}.`,
    ownThing: 'Coś własnego',
    triedThing: 'Wypróbowany pomysł',
    yourWords: 'Twoje słowa',
  },

  reflection: {
    heading: 'Jedno zdanie o dzisiejszym dniu',
    keepWords: 'Zachowaj te słowa',
    /** Keyed by the id stored with each answer, so never reuse an id for other words. */
    questions: {
      'small-joy': 'Co dobrego, choćby drobnego, wydarzyło się dziś?',
      noticed: 'Co dziś zwróciło twoją uwagę?',
      enjoyed: 'Co dziś sprawiło ci przyjemność, choćby odrobinę?',
      curious: 'Co cię dziś zaciekawiło?',
      again: 'Czy jest coś, co chcesz zrobić jeszcze raz?',
      ease: 'Co dziś poszło łatwo?',
      thanks: 'Kto lub co cieszy cię dziś?',
      learned: 'Czego nowego udało ci się dziś dowiedzieć?',
      kind: 'Jakie ciepłe słowo pasuje do dzisiejszego dnia?',
      tomorrow: 'Co miłego mogłoby się wydarzyć jutro?',
    },
  },

  sky: {
    empty: 'Spokojne nocne niebo. Każdy wypróbowany pomysł dodaje gwiazdę.',
    count: (stars: number, constellations: number) =>
      `${counted(stars, { one: 'gwiazda', few: 'gwiazdy', other: 'gwiazd' })} w ${counted(constellations, { one: 'gwiazdozbiorze', other: 'gwiazdozbiorach' })}`,
    legend: 'Gwiazdozbiory',
  },

  storage: {
    heading: 'Przechowywanie danych',
    persistent:
      'Twoje dane są bezpieczne na tym urządzeniu. Przeglądarka nie usunie ich, żeby zwolnić miejsce.',
    bestEffort:
      'Twoje dane zostają na tym urządzeniu. Przeglądarka może je usunąć, jeśli zabraknie miejsca.',
    unsupported:
      'W tej przeglądarce nie da się sprawdzić, czy twoje dane są bezpieczne.',
  },

  backup: {
    heading: 'Kopia zapasowa',
    intro:
      'Zapisz wszystko w jednym pliku, który możesz trzymać gdzie indziej, na przykład na komputerze.',
    export: 'Zapisz kopię zapasową',
    none: 'Nie ma jeszcze żadnej kopii zapasowej.',
    last: (date: string) => `Ostatnia kopia: ${date}`,
    notSaved:
      'Nie da się teraz zapisać kopii. Z twoimi danymi nic się nie stało.',
    restoreHeading: 'Przywracanie',
    restoreIntro:
      'Przywróć wszystko z pliku kopii na tym urządzeniu albo na nowym.',
    choose: 'Przywróć z kopii',
    confirm: (date: string) =>
      `Ta kopia pochodzi z dnia ${date}. Po przywróceniu zastąpi to, co jest teraz w Gentle Day. Obecne dane zostaną najpierw zapisane w pliku.`,
    restore: 'Przywróć tę kopię',
    keep: 'Zostaw wszystko tak, jak jest',
    restored: 'Wszystko z kopii zostało przywrócone.',
    savedBefore: (name: string) => `Wcześniejsze dane zapisano jako ${name}.`,
    notRestored: 'Nie da się teraz przywrócić kopii. Nic się nie zmieniło.',
    refused: {
      unreadable:
        'Tego pliku nie da się odczytać jako kopii. Może być uszkodzony. Nic się nie zmieniło.',
      'not-backup':
        'Ten plik nie jest kopią zapasową Gentle Day. Nic się nie zmieniło.',
      damaged:
        'Ten plik kopii jest uszkodzony, więc nie da się go przywrócić. Nic się nie zmieniło.',
      newer:
        'Ta kopia pochodzi z nowszej wersji Gentle Day. Zaktualizuj aplikację i wybierz plik ponownie. Nic się nie zmieniło.',
    },
  },

  backupHint: {
    heading: 'Kopia zapasowa',
    text: 'Od ostatniej kopii minęło już trochę czasu. Świeża kopia chroni wszystko, co tu zapisujesz.',
    link: 'Zapisz kopię w Ustawieniach',
  },

  crash: {
    heading: 'Nie da się teraz pokazać tej strony',
    text: 'Z twoimi danymi nic się nie stało. Na wszelki wypadek możesz zapisać kopię zapasową, a potem wczytać stronę ponownie.',
    saved: 'Kopia jest zapisana.',
    reload: 'Wczytaj ponownie',
  },

  language: {
    heading: 'Język',
  },
}
