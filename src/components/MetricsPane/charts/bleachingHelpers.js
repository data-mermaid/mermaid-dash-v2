import plotlyChartTheme from '../../../styles/plotlyChartTheme'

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
