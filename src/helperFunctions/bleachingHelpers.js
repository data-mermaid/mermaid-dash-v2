import plotlyChartTheme from '../styles/plotlyChartTheme'

const statusColors = plotlyChartTheme.chartCategoryType.bleachingStatusColorMap

export const BLEACHING_STATUSES = [
  {
    key: 'normal',
    labelKey: 'bleaching_status.normal',
    color: statusColors.normal,
  },
  { key: 'pale', labelKey: 'bleaching_status.pale', color: statusColors.pale },
  {
    key: 'partially_bleached',
    labelKey: 'bleaching_status.partially_bleached',
    color: statusColors.partially_bleached,
  },
  {
    key: 'fully_bleached',
    labelKey: 'bleaching_status.fully_bleached',
    color: statusColors.fully_bleached,
  },
  {
    key: 'recent_bleaching_mortality',
    labelKey: 'bleaching_status.recent_bleaching_mortality',
    color: statusColors.recent_bleaching_mortality,
  },
]

export const ALL_CORAL = 'all'
export const HARD_CORAL = 'hard'
export const SOFT_CORAL = 'soft'

export const CORAL_TYPES = [
  { value: ALL_CORAL, labelKey: 'coral_type.all' },
  { value: HARD_CORAL, labelKey: 'coral_type.hard' },
  { value: SOFT_CORAL, labelKey: 'coral_type.soft' },
]

export const getNoCoralMessageKey = (coralType, scope = 'site') => `no_coral.${scope}.${coralType}`

const getAmountUnit = (benthicType) => (benthicType === 'lit' ? 'length' : 'points')

export const isBleachingOn = (benthicData) => (benthicData?.bleaching_sample_unit_count ?? 0) > 0

const STATUS_KEYS = BLEACHING_STATUSES.map(({ key }) => key)
const sum = (values) => values.reduce((total, value) => total + value, 0)

// Weighting by amount gives the same shares as counting every point, cm or colony once
const combineCoralTypeFigures = (coralTypeFigures) => {
  const amount = sum(coralTypeFigures.map((figures) => figures.amount))

  if (amount <= 0) {
    return undefined
  }

  const shares = Object.fromEntries(
    STATUS_KEYS.map((key) => [
      key,
      sum(coralTypeFigures.map((figures) => (figures.shares?.[key] ?? 0) * figures.amount)) /
        amount,
    ]),
  )

  return { shares, amount }
}

export const getBenthicSiteFigures = (benthicData, coralType, benthicType) => {
  const unit = getAmountUnit(benthicType)
  const coralTypes = coralType === ALL_CORAL ? [HARD_CORAL, SOFT_CORAL] : [coralType]

  return combineCoralTypeFigures(
    coralTypes.map((type) => ({
      amount: benthicData?.[`bleaching_${type}_coral_${unit}`] ?? 0,
      shares: benthicData?.[`percent_bleached_${type}_coral`],
    })),
  )
}

export const buildBenthicSiteInfoText = (t, benthicData, benthicType) => {
  const assessed = benthicData?.bleaching_sample_unit_count ?? 0
  const all = benthicData?.sample_unit_count ?? 0
  const base = t(`bleaching_info.${benthicType}`)

  return assessed > 0 && assessed < all
    ? `${base} ${t('bleaching_info.partly_assessed', { assessed, total: all })}`
    : base
}

const mean = (values) => sum(values) / values.length

// Matches the statuses PIT and LIT report. Each key is a class's upper bound (20 is 0-20 %
// bleached). Following NOAA's bleaching monitoring guidance, 0-80 % counts as partially bleached
const foldBleachingSurveyShares = (percentages) => ({
  normal: percentages.normal ?? 0,
  pale: percentages.pale ?? 0,
  partially_bleached:
    (percentages['20'] ?? 0) + (percentages['50'] ?? 0) + (percentages['80'] ?? 0),
  fully_bleached: percentages['100'] ?? 0,
  recent_bleaching_mortality: percentages.dead ?? 0,
})

// The API pools these fields across the survey's sample units, so the shares are of the whole
// colony count and can be weighted by it
const getBleachingSurveyTypeFigures = (colonies, coralType) => {
  const amount = colonies?.[`bleaching_${coralType}_coral_colonies`] ?? 0
  const percentages = colonies?.[`percent_bleached_${coralType}_coral`]

  return amount > 0 && percentages
    ? { shares: foldBleachingSurveyShares(percentages), amount }
    : undefined
}

const getBleachingSurveyFigures = (colonies, coralType) => {
  const coralTypes = coralType === ALL_CORAL ? [HARD_CORAL, SOFT_CORAL] : [coralType]

  return combineCoralTypeFigures(
    coralTypes.map((type) => getBleachingSurveyTypeFigures(colonies, type)).filter(Boolean),
  )
}

const SUMMARY_METHODS = [
  {
    key: 'pit',
    filterKey: 'bp_all',
    labelKey: 'method_label.pit',
    unitKey: 'point_count',
    hasBleaching: (protocols) => isBleachingOn(protocols?.benthicpit),
    getFigures: (protocols, coralType) =>
      getBenthicSiteFigures(protocols?.benthicpit, coralType, 'pit'),
  },
  {
    key: 'lit',
    filterKey: 'bl_all',
    labelKey: 'method_label.lit',
    unitKey: 'cm_count',
    hasBleaching: (protocols) => isBleachingOn(protocols?.benthiclit),
    getFigures: (protocols, coralType) =>
      getBenthicSiteFigures(protocols?.benthiclit, coralType, 'lit'),
  },
  {
    key: 'bleaching_survey',
    filterKey: 'cb_all',
    labelKey: 'method_label.bleaching_survey',
    unitKey: 'colony_count',
    hasBleaching: (protocols) => (protocols?.colonies_bleached?.count_total_avg ?? 0) > 0,
    getFigures: (protocols, coralType) =>
      getBleachingSurveyFigures(protocols?.colonies_bleached, coralType),
  },
]

// The Methods filter omits a method's _all key only when all three of its boxes are off
const getMethodsOn = (omittedMethodDataSharingFilters) =>
  SUMMARY_METHODS.filter(({ filterKey }) => !omittedMethodDataSharingFilters.includes(filterKey))

export const hasAnyBleachingData = (filteredSurveys, omittedMethodDataSharingFilters) => {
  const methods = getMethodsOn(omittedMethodDataSharingFilters)

  return filteredSurveys.some(({ protocols }) =>
    methods.some((method) => method.hasBleaching(protocols)),
  )
}

// Bleaching Severity summary
//
// A survey can record bleaching with up to three methods: PIT (points), LIT (cm) and the Bleaching
// survey (colonies). For hard and soft coral, each method gives an amount and the percentage of
// that amount in each bleaching status (its shares).
//
// 1. For Total coral, combineCoralTypeFigures combines hard and soft within each method, weighted
//    by amount. 60 hard colonies at 50 % normal and 15 soft at 80 % normal give
//    (60 * 50 + 15 * 80) / 75 = 56 % normal, as if all 75 colonies were counted together.
// 2. getSurveyEntries averages the methods in each survey with equal weight, since points, cm and
//    colonies can't be compared. It keeps the amounts only for the hover text.
// 3. averageSurveyShares averages the surveys with equal weight, once for the Aggregate chart and
//    once per year for the Time Series.
//
// Methods with no bleaching data for the chosen coral type are skipped, and so are surveys where
// every method is skipped.
export const getSurveyEntries = (filteredSurveys, omittedMethodDataSharingFilters, coralType) => {
  const methods = getMethodsOn(omittedMethodDataSharingFilters)

  return filteredSurveys.flatMap(({ protocols, sample_date }) => {
    const methodFigures = methods
      .map((method) => ({ method, figures: method.getFigures(protocols, coralType) }))
      .filter(({ figures }) => figures)

    if (methodFigures.length === 0) {
      return []
    }

    return [
      {
        year: new Date(sample_date).getFullYear(),
        shares: Object.fromEntries(
          STATUS_KEYS.map((key) => [
            key,
            mean(methodFigures.map(({ figures }) => figures.shares[key])),
          ]),
        ),
        amounts: Object.fromEntries(
          methodFigures.map(({ method, figures }) => [method.key, figures.amount]),
        ),
      },
    ]
  })
}

export const averageSurveyShares = (entries) =>
  Object.fromEntries(
    STATUS_KEYS.map((key) => [key, mean(entries.map((entry) => entry.shares[key]))]),
  )

export const groupEntriesByYear = (entries) => {
  const years = [...new Set(entries.map(({ year }) => year))].sort((a, b) => a - b)

  return years.map((year) => ({ year, entries: entries.filter((entry) => entry.year === year) }))
}

export const buildHoverSources = (t, entries) => {
  const amounts = SUMMARY_METHODS.map((method) => ({
    method,
    total: sum(entries.map((entry) => entry.amounts[method.key] ?? 0)),
  }))
    .filter(({ total }) => total > 0)
    .map(
      ({ method, total }) =>
        `${t(method.labelKey)} ${t(method.unitKey, { count: Math.round(total) })}`,
    )

  return `${t('from_surveys', { count: entries.length })}<br>${amounts.join(',<br>')}`
}

export const showsBleachingPrivateView = (filteredSurveys, omittedMethodDataSharingFilters) =>
  !omittedMethodDataSharingFilters.includes('cb_3') &&
  omittedMethodDataSharingFilters.includes('cb_2') &&
  omittedMethodDataSharingFilters.includes('cb_1') &&
  !hasAnyBleachingData(filteredSurveys, [...omittedMethodDataSharingFilters, 'cb_all'])

export const SUMMARY_PERCENT_FORMAT = '.1~f'
