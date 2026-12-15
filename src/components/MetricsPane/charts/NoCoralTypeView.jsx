import PropTypes from 'prop-types'
import { useTranslation } from 'react-i18next'

import { NoChartWrapper } from './Charts.styles'
import { CORAL_TYPES, getNoCoralMessageKey } from '../../../helperFunctions/bleachingHelpers'

export const NoCoralTypeView = ({ coralType, scope = 'site' }) => {
  const { t } = useTranslation()

  return (
    <NoChartWrapper>
      <strong>{t(getNoCoralMessageKey(coralType, scope))}</strong>
    </NoChartWrapper>
  )
}

NoCoralTypeView.propTypes = {
  coralType: PropTypes.oneOf(CORAL_TYPES.map(({ value }) => value)).isRequired,
  scope: PropTypes.oneOf(['site', 'summary']),
}
