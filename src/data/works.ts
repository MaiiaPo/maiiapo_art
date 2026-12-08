/**
 * Каталог работ.
 *
 * Как добавить картинки на страницу работы:
 * 1. Серия: src/assets/pages/series/{SeriesFolder}/{workFolder}/main.png + detail1.png...
 * 2. Без серии: src/assets/pages/works/{workFolder}/main.JPG + detail1.JPG...
 * 3. Импортируйте main сверху и укажите в поле image
 * 4. detail* подхватятся автоматически (см. workDetailFolderById)
 */

import cutToFit from '../assets/pages/series/outsideTheSeries/cutToFit/main.png'
import holdingItIn from '../assets/pages/series/outsideTheSeries/holdingItIn/main.png'
import ready from '../assets/pages/series/savedForLater/ready/main.png'
import almostOut from '../assets/pages/series/savedForLater/almostOut/main.png'
import inProgress from '../assets/pages/series/savedForLater/inProgress/main.png'
import settledIn from '../assets/pages/series/savedForLater/settledIn/main.png'
import noRush from '../assets/pages/series/savedForLater/noRush/main.png'
import empty from '../assets/pages/series/savedForLater/empty/main.png'
import stillDesired from '../assets/pages/series/theErrorOfTheBeautiful/stillDesired/main.png'
import lovedInPieces from '../assets/pages/series/theErrorOfTheBeautiful/lovedInPieces/main.png'
import losingMyShape from '../assets/pages/series/theErrorOfTheBeautiful/losingMyShape/main.png'
import stackOfThoughts from '../assets/pages/series/developerState/stackOfThoughts/main.png'
import mergeConflict from '../assets/pages/series/developerState/mergeConflict/main.png'
import developerStateWork from '../assets/pages/series/developerState/developerState/main.png'
import spiralFerret from '../assets/pages/series/notFoundInNature/spiralFerret/main.png'
import doubleFish from '../assets/pages/series/notFoundInNature/doubleFish/main.png'
import ribbonHare from '../assets/pages/series/notFoundInNature/ribbonHare/main.png'
import silentBird from '../assets/pages/series/notFoundInNature/silentBird/main.png'
import glassTurtle from '../assets/pages/series/notFoundInNature/glassTurtle/main.png'
import shadowLynx from '../assets/pages/series/notFoundInNature/shadowLynx/main.png'
import { getSeriesById } from './series'

/** detail1, detail2... из папок работ (серии и standalone) */
const workDetailImages = import.meta.glob(
  '../assets/pages/{series,works}/**/detail*.{png,PNG,jpg,JPG,jpeg,JPEG}',
  { eager: true, import: 'default' },
) as Record<string, string>

/**
 * Папка работы относительно src/assets/pages —
 * для автоподхвата detail*
 */
const workDetailFolderById: Record<string, string> = {
  'still-desired': 'series/theErrorOfTheBeautiful/stillDesired',
  'loved-in-pieces': 'series/theErrorOfTheBeautiful/lovedInPieces',
  'losing-my-shape': 'series/theErrorOfTheBeautiful/losingMyShape',
  ready: 'series/savedForLater/ready',
  'almost-out': 'series/savedForLater/almostOut',
  'in-progress': 'series/savedForLater/inProgress',
  'settled-in': 'series/savedForLater/settledIn',
  'no-rush': 'series/savedForLater/noRush',
  'in-the-works': 'series/savedForLater/empty',
  'stack-of-thoughts': 'series/developerState/stackOfThoughts',
  'merge-conflict': 'series/developerState/mergeConflict',
  'developer-state': 'series/developerState/developerState',
  'cut-to-fit': 'series/outsideTheSeries/cutToFit',
  'holding-it-in': 'series/outsideTheSeries/holdingItIn',
  'spiral-ferret': 'series/notFoundInNature/spiralFerret',
  'double-fish': 'series/notFoundInNature/doubleFish',
  'ribbon-hare': 'series/notFoundInNature/ribbonHare',
  'silent-bird': 'series/notFoundInNature/silentBird',
  'glass-turtle': 'series/notFoundInNature/glassTurtle',
  'shadow-lynx': 'series/notFoundInNature/shadowLynx',
}

function getWorkDetails(workId: string): string[] {
  const folder = workDetailFolderById[workId]
  if (!folder) return []

  const needle = `/pages/${folder}/`.toLowerCase()

  return Object.entries(workDetailImages)
    .filter(([path]) => path.replace(/\\/g, '/').toLowerCase().includes(needle))
    .sort(([a], [b]) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }),
    )
    .map(([, url]) => url)
}

export type WorkStatus = 'available' | 'sold' | 'reserved' | 'in-progress'

export type Work = {
  /** URL-имя работы, например still-desired → /works/still-desired */
  id: string
  /** Номер для отображения: 01, 02... */
  index: string
  title: string
  year: number
  /** Например: 50 × 100 см */
  size: string
  /** Например: Холст, масло */
  medium: string
  /** Цена в рублях. Для проданных можно оставить 0 — на сайте не покажется */
  price: number
  status: WorkStatus
  /** id серии из series.ts или null, если без серии */
  seriesId: string | null
  /** Импортированное изображение (см. комментарий выше) */
  image?: string
  /** Доп. кадры для галереи на странице работы (кроме основного image) */
  galleryImages?: string[]
  /** Текст для блока / аккордеона «Описание работы» */
  description?: string
  /** Показывать в блоке «Избранные работы» на главной */
  featured?: boolean
  /** Показывать в каталоге /works. По умолчанию true */
  listed?: boolean
}

export const works: Work[] = [
  {
    id: 'still-desired',
    index: '01',
    title: 'Still Desired',
    year: 2026,
    size: '50 × 100 см',
    medium: 'Холст, масло',
    price: 60000,
    status: 'available',
    seriesId: 'the-error-of-being-beautiful',
    image: stillDesired,
    description:
      'Она уже не выглядит цельной и идеальной, но всё ещё остаётся желанной.\n\nМне здесь важен этот странный момент: образ начинает ломаться, а взгляд всё равно ищет в нём красоту и привлекательность.',
    featured: false,
  },
  {
    id: 'loved-in-pieces',
    index: '02',
    title: 'Loved In Pieces',
    year: 2026,
    size: '50 × 100 см',
    medium: 'Холст, масло',
    price: 60000,
    status: 'available',
    seriesId: 'the-error-of-being-beautiful',
    image: lovedInPieces,
    description:
      'Иногда человека замечают не целиком, а по частям. Отдельный жест, линия тела или деталь внешности вдруг становятся важнее всего остального.\n\nЭта работа — о взгляде, который выбирает отдельные фрагменты и именно из них складывает представление о человеке.',
    featured: false,
  },
  {
    id: 'losing-my-shape',
    index: '03',
    title: 'Losing My Shape',
    year: 2026,
    size: '50 × 100 см',
    medium: 'Холст, масло',
    price: 60000,
    status: 'available',
    seriesId: 'the-error-of-being-beautiful',
    image: losingMyShape,
    description:
      'Здесь фигура уже не старается сохранять правильную форму. Она смещается, меняется, будто выходит из рамок, в которые её пытались поместить.\n\nИ в этом для меня есть не только потеря, но и ощущение свободы.',
    featured: false,
  },
  {
    id: 'cut-to-fit',
    index: '04',
    title: 'Cut To Fit',
    year: 2026,
    size: '50 × 60 см',
    medium: 'Холст, масло',
    price: 12000,
    status: 'available',
    seriesId: 'outside-the-series',
    image: cutToFit,
    description:
      'Иногда мы так стараемся сохранить красивую форму, что не замечаем, как нас начинают подгонять под нее. Тело остается привлекательным, но внутри появляются искажения и несоответствия.',
    featured: true,
  },
  {
    id: 'holding-it-in',
    index: '05',
    title: 'Holding It In',
    year: 2026,
    size: '40 × 60 см',
    medium: 'Холст, масло',
    price: 15000,
    status: 'available',
    seriesId: 'outside-the-series',
    image: holdingItIn,
    description:
      'Мы тратим удивительно много сил не на то, чтобы быть красивыми, а на то, чтобы сохранить красоту.',
    featured: true,
  },
  {
    id: 'ready',
    index: '06',
    title: 'Ready',
    year: 2026,
    size: '60 × 70 см',
    medium: 'Холст, масло',
    price: 22000,
    status: 'available',
    seriesId: 'postponed-for-later',
    image: ready,
    description:
      '«Готова» — о моменте внутреннего сдвига, когда привычное состояние уже перестаёт устраивать, а впереди появляется ощущение движения. Решение ещё не стало действием, но сомнений становится меньше: мы собираемся сделать шаг, выйти за знакомые границы и попробовать что-то новое.',
    featured: true,
  },
  {
    id: 'almost-out',
    index: '10',
    title: 'Almost Out',
    year: 2026,
    size: '60 × 70 см',
    medium: 'Холст, масло',
    price: 22000,
    status: 'available',
    seriesId: 'postponed-for-later',
    image: almostOut,
    description:
      '«Почти вышла» — когда назад уже не хочется, а вперёд всё ещё немного страшно.\n\nТы уже начала выбираться из привычного состояния, но оно неожиданно оказывается очень удобным и цепким.\n\nДо выхода осталось совсем чуть-чуть. Наверное.',
  },
  {
    id: 'in-progress',
    index: '11',
    title: 'In Progress',
    year: 2026,
    size: '60 × 70 см',
    medium: 'Холст, масло',
    price: 0,
    status: 'in-progress',
    seriesId: 'postponed-for-later',
    image: inProgress,
    listed: false,
  },
  {
    id: 'settled-in',
    index: '12',
    title: 'Settled In',
    year: 2026,
    size: '60 × 70 см',
    medium: 'Холст, масло',
    price: 0,
    status: 'in-progress',
    seriesId: 'postponed-for-later',
    image: settledIn,
    listed: false,
  },
  {
    id: 'no-rush',
    index: '13',
    title: 'No Rush',
    year: 2026,
    size: '60 × 70 см',
    medium: 'Холст, масло',
    price: 0,
    status: 'in-progress',
    seriesId: 'postponed-for-later',
    image: noRush,
    listed: false,
  },
  {
    id: 'in-the-works',
    index: '14',
    title: 'Empty',
    year: 2026,
    size: '60 × 70 см',
    medium: 'Холст, масло',
    price: 0,
    status: 'in-progress',
    seriesId: 'postponed-for-later',
    image: empty,
    listed: false,
  },
  {
    id: 'stack-of-thoughts',
    index: '07',
    title: 'Stack Of Thoughts',
    year: 2025,
    size: '50 × 100 см',
    medium: 'Холст, масло',
    price: 0,
    status: 'sold',
    seriesId: 'developer-state',
    image: stackOfThoughts,
    description:
      'Мысли разработчика редко существуют по одной. Они складываются в многослойную систему, где каждый новый уровень опирается на предыдущий.',
  },
  {
    id: 'merge-conflict',
    index: '08',
    title: 'Merge Conflict',
    year: 2025,
    size: '50 × 100 см',
    medium: 'Холст, масло',
    price: 0,
    status: 'sold',
    seriesId: 'developer-state',
    image: mergeConflict,
    description:
      'Две версии одного человека не сходятся в одну. Конфликт слияния — когда внутренние правки противоречат друг другу, и система отказывается выбрать «правильную».\n\nСъемный элемент на магнитном креплении позволяет менять композицию работы.',
  },
  {
    id: 'developer-state',
    index: '09',
    title: 'Developer State',
    year: 2026,
    size: '50 × 100 см',
    medium: 'Холст, масло',
    price: 0,
    status: 'sold',
    seriesId: 'developer-state',
    image: developerStateWork,
    description:
      'Рабочие состояния становятся почти интерфейсом личности, переключаясь также быстро, как режимы программы.',
  },
  {
    id: 'spiral-ferret',
    index: '15',
    title: 'The Spiral Ferret',
    year: 2026,
    size: '30 × 30 см',
    medium: 'Холст, масло',
    price: 14000,
    status: 'available',
    seriesId: 'not-found-in-nature',
    image: spiralFerret,
    description:
      'Тело Спирального хорька закручивается внутрь себя и будто не имеет настоящего конца. Он движется по собственной форме, каждый раз возвращаясь туда, откуда начал.\n\nЭто существо про повторение: мыслей, привычек, решений, знакомых сценариев. Кажется, что движение продолжается, но маршрут постепенно превращается в круг.\n\nСпиральный хорёк не потерял дорогу. У его дороги просто нет конца.',
  },
  {
    id: 'double-fish',
    index: '16',
    title: 'The Double Fish',
    year: 2026,
    size: '30 × 30 см',
    medium: 'Холст, масло',
    price: 14000,
    status: 'available',
    seriesId: 'not-found-in-nature',
    image: doubleFish,
    description:
      'Двурыба состоит из двух рыб, которые существуют только вместе. Они движутся по одному кругу, повторяют и продолжают друг друга, но при этом остаются разными.\n\nНевозможно точно определить, где заканчивается одна и начинается другая. Их формы переплетаются и собираются в единое целое.\n\nЭто существо про близость, в которой граница между «я» и «мы» становится почти незаметной.\n\nДвурыба всегда одна и всегда двое.',
  },
  {
    id: 'ribbon-hare',
    index: '17',
    title: 'The Ribbon Hare',
    year: 2026,
    size: '40 × 30 см',
    medium: 'Холст, масло',
    price: 15000,
    status: 'available',
    seriesId: 'not-found-in-nature',
    image: ribbonHare,
    description:
      'Ленточный заяц — существо, чья форма никогда не остаётся окончательной. Его длинные уши и тело словно продолжаются в ленты, которые изгибаются, переплетаются и выходят за привычные границы.\n\nКажется, что ещё мгновение, и он снова станет немного другим. Его невозможно увидеть дважды в одной и той же форме.\n\nЭто существо про изменчивость и невозможность однажды окончательно определить себя.\n\nЛенточный заяц не сохраняет один и тот же силуэт дважды.',
  },
  {
    id: 'silent-bird',
    index: '18',
    title: 'The Silent Bird',
    year: 2026,
    size: '50 × 40 см',
    medium: 'Холст, масло',
    price: 17000,
    status: 'available',
    seriesId: 'not-found-in-nature',
    image: silentBird,
    description:
      'Безмолвная птица почти не издаёт звуков. Вместо этого её оперение покрыто глазами, каждый из которых смотрит в своём направлении.\n\nОна замечает то, что обычно проходит мимо, и словно собирает мир не голосом, а взглядом.\n\nЭто существо про молчание, которое не означает отсутствия реакции. Иногда тот, кто говорит меньше, видит больше.\n\nБезмолвная птица видит больше, чем может рассказать.',
  },
  {
    id: 'glass-turtle',
    index: '19',
    title: 'The Glass Turtle',
    year: 2026,
    size: '50 × 40 см',
    medium: 'Холст, масло',
    price: 17000,
    status: 'available',
    seriesId: 'not-found-in-nature',
    image: glassTurtle,
    description:
      'Стеклянная черепаха носит внутри панциря собственный маленький мир. Он виден снаружи, но принадлежит только ей.\n\nВнутри могут расти растения, появляться вода, камни и другие следы жизни. Куда бы черепаха ни двигалась, всё это путешествует вместе с ней.\n\nЭто существо про то, что внутреннее невозможно оставить где-то отдельно от себя. Оно всегда приезжает вместе с нами.\n\nСтеклянная черепаха всегда несёт свой мир с собой.',
  },
  {
    id: 'shadow-lynx',
    index: '20',
    title: 'The Shadow Lynx',
    year: 2026,
    size: '50 × 40 см',
    medium: 'Холст, масло',
    price: 17000,
    status: 'available',
    seriesId: 'not-found-in-nature',
    image: shadowLynx,
    description:
      'Теневая рысь никогда не появляется одна. Рядом с ней всегда возникает вторая фигура, похожая на тень, но живущая немного по своим правилам.\n\nИногда двойник повторяет движение рыси, иногда задерживается или выбирает другое положение. Со временем становится трудно понять, какая из двух фигур появилась первой.\n\nЭто существо про вторую версию себя, которая существует рядом и постепенно перестаёт быть просто отражением.\n\nТеневая рысь всегда существует в двух экземплярах.',
  },
]

export const workStatusLabel: Record<WorkStatus, string> = {
  available: 'Доступна',
  sold: 'Продана',
  reserved: 'Зарезервирована',
  'in-progress': 'В работе',
}

/** Показывать цену только для доступных / зарезервированных работ */
export function shouldShowWorkPrice(work: Work): boolean {
  return (
    (work.status === 'available' || work.status === 'reserved') &&
    work.price > 0
  )
}

export function getWorkById(id: string): Work | undefined {
  return works.find((work) => work.id === id)
}

export function getWorksBySeriesId(seriesId: string): Work[] {
  return works.filter((work) => work.seriesId === seriesId)
}

/** main + detail1, detail2... (из папки работы) или явные galleryImages */
export function getWorkGallery(work: Work): string[] {
  const autoDetails = getWorkDetails(work.id)
  const extras = autoDetails.length > 0 ? autoDetails : (work.galleryImages ?? [])
  const images = [work.image, ...extras].filter(
    (src): src is string => Boolean(src),
  )
  return [...new Set(images)]
}

export function workPath(id: string): string {
  return `/works/${id}`
}

const standaloneTitlesRu: Record<string, string> = {
  'cut-to-fit': 'Подогнать по форме',
  'holding-it-in': 'Держать в себе',
}

/** Русское название работы (из серии или каталога) */
export function getWorkTitleRu(work: Work): string {
  if (work.seriesId) {
    const seriesWork = getSeriesById(work.seriesId)?.works.find(
      (item) => item.id === work.id,
    )
    if (seriesWork?.titleRu) return seriesWork.titleRu
  }

  return standaloneTitlesRu[work.id] ?? work.title
}

export function formatPrice(price: number): string {
  return `${price.toLocaleString('ru-RU')} ₽`
}

/** 1 работа, 2 работы, 5 работ */
export function formatWorksCount(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) {
    return `${count} работа`
  }

  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
    return `${count} работы`
  }

  return `${count} работ`
}
