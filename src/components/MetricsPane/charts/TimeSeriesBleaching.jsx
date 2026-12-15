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
import { checkXSeriesYears } from '../../../helperFunctions/chartHelpers'
import {
  BLEACHING_STATUSES,
  CORAL_TYPES,
  SUMMARY_PERCENT_FORMAT,
  averageSurveyShares,
  buildHoverSources,
  getSurveyEntries,
  groupEntriesByYear,
  showsBleachingPrivateView,
} from '../../../helperFunctions/bleachingHelpers'

export const TimeSeriesBleaching = ({ coralType, onCoralTypeChange }) => {
  const { filteredSurveys, omittedMethodDataSharingFilters } = useContext(FilterProjectsContext)
  const { t } = useTranslation()
  const [isModalOpen, setIsModalOpen] = useState(false)

  const isPrivate = showsBleachingPrivateView(filteredSurveys, omittedMethodDataSharingFilters)
  const entries = getSurveyEntries(filteredSurveys, omittedMethodDataSharingFilters, coralType)
  const years = groupEntriesByYear(entries).map((group) => ({
    year: group.year,
    shares: averageSurveyShares(group.entries),
    hoverSources: buildHoverSources(t, group.entries),
  }))

  const plotlyDataConfiguration = BLEACHING_STATUSES.map(({ key, labelKey, color }) => {
    const label = t(labelKey)

    return {
      x: years.map(({ year }) => year),
      y: years.map(({ shares }) => shares[key]),
      customdata: years.map(({ hoverSources }) => hoverSources),
      name: label,
      type: 'bar',
      marker: { color },
      hovertemplate: `${t('bleaching_severity_legend')} ${label}<br>${t('year')}: %{x}<br>%{y:${SUMMARY_PERCENT_FORMAT}}%<br>%{customdata}<extra></extra>`,
    }
  }).filter((trace) => trace.y.some((value) => value > 0))

  const plotlyLayoutConfiguration = {
    ...plotlyChartTheme.layout,
    barmode: 'stack',
    xaxis: {
      ...plotlyChartTheme.layout.xaxis,
      title: { ...plotlyChartTheme.layout.xaxis.title, text: t('year') },
      type: checkXSeriesYears(plotlyDataConfiguration) ? 'category' : 'linear',
    },
    yaxis: {
      ...plotlyChartTheme.layout.yaxis,
      title: { ...plotlyChartTheme.layout.yaxis.title, text: t('average_percent_of_coral') },
    },
    showlegend: true,
    legend: {
      ...plotlyChartTheme.horizontalLegend,
      title: { text: t('bleaching_severity_legend'), side: 'top', font: { size: 12 } },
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
        ) : entries.length > 0 ? (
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

TimeSeriesBleaching.propTypes = {
  coralType: PropTypes.oneOf(CORAL_TYPES.map(({ value }) => value)).isRequired,
  onCoralTypeChange: PropTypes.func.isRequired,
}
