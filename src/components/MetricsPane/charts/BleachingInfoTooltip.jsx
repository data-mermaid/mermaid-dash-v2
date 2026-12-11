import PropTypes from 'prop-types'
import { useTranslation } from 'react-i18next'

import { IconInfo } from '../../../assets/icons'
import { IconButton } from '../../generic'
import { MuiTooltip } from '../../generic/MuiTooltip'
import theme from '../../../styles/theme'
import useResponsive from '../../../hooks/useResponsive'

export const BleachingInfoTooltip = ({ text }) => {
  const { t } = useTranslation()
  const { isMobileWidth } = useResponsive()

  return (
    <MuiTooltip
      title={text}
      bgColor={`${theme.color.primaryColor}`}
      tooltipTextColor={`${theme.color.white}`}
      isMobileWidth={isMobileWidth}
    >
      <IconButton type="button" aria-label={t('bleaching_severity_information')}>
        <IconInfo />
      </IconButton>
    </MuiTooltip>
  )
}

BleachingInfoTooltip.propTypes = {
  text: PropTypes.string.isRequired,
}
