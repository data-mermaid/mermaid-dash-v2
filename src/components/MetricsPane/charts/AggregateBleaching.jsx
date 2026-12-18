import { useContext, useState } from 'react'
import PropTypes from 'prop-types'
import { useTranslation } from 'react-i18next'
import Plot from 'react-plotly.js'

import { ChartSubtitle } from './Charts.styles'
import { FilterProjectsContext } from '../../../context/FilterProjectsContext'
import { MetricCardH3 } from '../MetricsPane.styles'
import plotlyChartTheme from '../../../styles/plotlyChartTheme'
import { PrivateChartView } from './PrivateChartView'
import { NoCoralTypeView } from './NoCoralTypeView'
import BleachingInfoModal from './BleachingInfoModal'
import { IconHelpCircle } from '../../../assets/icons'
import { IconButton } from '../../generic'
import { MuiTooltip } from '../../generic/MuiTooltip'
import theme from '../../../styles/theme'
import { BleachingCard } from './BleachingCard'
import { CoralTypeSelect } from './CoralTypeSelect'
import {
  BLEACHING_STATUSES,
  CORAL_TYPES,
  SUMMARY_PERCENT_FORMAT,
  averageSurveyShares,
  buildHoverSources,
  getSurveyEntries,
  showsBleachingPrivateView,
} from '../../../helperFunctions/bleachingHelpers'

export const AggregateBleaching = ({ coralType, onCoralTypeChange }) => {
  const { filteredSurveys, omittedMethodDataSharingFilters } = useContext(FilterProjectsContext)
  const { t } = useTranslation()
  const [isModalOpen, setIsModalOpen] = useState(false)

  const isPrivate = showsBleachingPrivateView(filteredSurveys, omittedMethodDataSharingFilters)
  const entries = getSurveyEntries(filteredSurveys, omittedMethodDataSharingFilters, coralType)
  const shares = entries.length > 0 ? averageSurveyShares(entries) : undefined
  const hoverSources = entries.length > 0 ? buildHoverSources(t, entries) : ''

  const plotlyDataConfiguration = BLEACHING_STATUSES.map(({ key, labelKey, color }) => {
    const label = t(labelKey)

    return {
      x: [label.replaceAll(' ', '<br>')],
      y: [shares?.[key] ?? 0],
      type: 'bar',
      marker: { color },
      texttemplate: `%{y:${SUMMARY_PERCENT_FORMAT}}%`,
      textposition: 'outside',
      cliponaxis: false,
      hovertemplate: `${label}<br>%{y:${SUMMARY_PERCENT_FORMAT}}%<br>${hoverSources}<extra></extra>`,
      showlegend: false,
    }
  })

  const plotlyLayoutConfiguration = {
    ...plotlyChartTheme.layout,
    margin: { ...plotlyChartTheme.layout.margin, b: 75 },
    xaxis: {
      ...plotlyChartTheme.layout.xaxis,
      tickangle: 0,
      title: { ...plotlyChartTheme.layout.xaxis.title, text: t('bleaching_severity_axis') },
    },
    yaxis: {
      ...plotlyChartTheme.layout.yaxis,
      range: [0, 100],
      title: { ...plotlyChartTheme.layout.yaxis.title, text: t('average_percent_of_coral') },
    },
  }

  return (
    <>
      <BleachingCard
        titles={
          <>
            <MetricCardH3>
              {t('bleaching_severity')}
              <MuiTooltip
                title={t('more_info_references')}
                bgColor={`${theme.color.primaryColor}`}
                tooltipTextColor={`${theme.color.white}`}
              >
                <IconButton
                  type="button"
                  aria-label={t('bleaching_severity_information')}
                  onClick={() => setIsModalOpen(true)}
                >
                  <IconHelpCircle />
                </IconButton>
              </MuiTooltip>
            </MetricCardH3>
            {!isPrivate && entries.length > 0 && (
              <ChartSubtitle>{t('survey_count', { count: entries.length })}</ChartSubtitle>
            )}
          </>
        }
        controls={
          isPrivate ? null : <CoralTypeSelect value={coralType} onChange={onCoralTypeChange} />
        }
      >
        {isPrivate ? (
          <PrivateChartView />
        ) : shares ? (
          <Plot
            data={plotlyDataConfiguration}
            layout={plotlyLayoutConfiguration}
            config={plotlyChartTheme.config}
            style={{ width: '100%', height: '100%' }}
          />
        ) : (
          <NoCoralTypeView coralType={coralType} scope="summary" />
        )}
      </BleachingCard>
      <BleachingInfoModal
        isModalOpen={isModalOpen}
        handleCloseModal={() => setIsModalOpen(false)}
      />
    </>
  )
}

AggregateBleaching.propTypes = {
  coralType: PropTypes.oneOf(CORAL_TYPES.map(({ value }) => value)).isRequired,
  onCoralTypeChange: PropTypes.func.isRequired,
}
