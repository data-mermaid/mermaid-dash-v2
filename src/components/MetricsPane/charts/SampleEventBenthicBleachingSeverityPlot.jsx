import Plot from 'react-plotly.js'
import { useState } from 'react'
import PropTypes from 'prop-types'
import { useTranslation } from 'react-i18next'

import { ChartSubtitle } from './Charts.styles'
import { MetricCardH3 } from '../MetricsPane.styles'
import { BleachingCard } from './BleachingCard'
import { BleachingInfoTooltip } from './BleachingInfoTooltip'
import { CoralTypeSelect } from './CoralTypeSelect'
import { NoCoralTypeView } from './NoCoralTypeView'
import plotlyChartTheme from '../../../styles/plotlyChartTheme'
import {
  BLEACHING_STATUSES,
  HARD_CORAL,
  buildBenthicSiteInfoText,
  getBenthicSiteFigures,
} from '../../../helperFunctions/bleachingHelpers'

const chartTheme = plotlyChartTheme

export const SampleEventBenthicBleachingSeverityPlot = ({ benthicType, benthicData }) => {
  const { t } = useTranslation()
  const [coralType, setCoralType] = useState(HARD_CORAL)

  const figures = getBenthicSiteFigures(benthicData, coralType, benthicType)
  const amount = Math.round(figures?.amount ?? 0)
  const isLit = benthicType === 'lit'

  const plotlyDataConfiguration = BLEACHING_STATUSES.map(({ key, labelKey, color }) => {
    const label = t(labelKey)
    const value = figures?.shares[key] ?? 0

    return {
      x: [1],
      y: [value],
      type: 'bar',
      name: `${label} (${value.toFixed(1)}%)`,
      marker: { color },
      hovertemplate: `${label}<br>%{y:.1f}%<extra></extra>`,
    }
  }).filter((trace) => trace.y[0] > 0)

  const plotlyLayoutConfiguration = {
    ...chartTheme.layout,
    margin: { ...chartTheme.layout.margin, b: 20, r: 200 },
    barmode: 'stack',
    bargap: 0,
    xaxis: {
      ...chartTheme.layout.xaxis,
      showticklabels: false,
    },
    yaxis: {
      ...chartTheme.layout.yaxis,
      title: {
        text: t(isLit ? 'percent_of_coral_length' : 'percent_of_coral_points'),
      },
      range: [0, 100],
      tickvals: Array.from({ length: 11 }, (_, i) => i * 10),
    },
    showlegend: true,
    legend: {
      font: { size: 9 },
    },
  }

  return (
    <BleachingCard
      titles={
        <>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <MetricCardH3>
              {t('bleaching_severity_type', { type: t(`method_label.${benthicType}`) })}
            </MetricCardH3>
            <BleachingInfoTooltip text={buildBenthicSiteInfoText(t, benthicData, benthicType)} />
          </div>
          {figures && (
            <ChartSubtitle>
              {`${t(isLit ? 'cm_count' : 'point_count', { count: amount })} - ${t('sample_unit', { count: benthicData.bleaching_sample_unit_count })}`}
            </ChartSubtitle>
          )}
        </>
      }
      controls={<CoralTypeSelect value={coralType} onChange={setCoralType} />}
    >
      {figures ? (
        <Plot
          data={plotlyDataConfiguration}
          layout={plotlyLayoutConfiguration}
          config={chartTheme.config}
          style={{ width: '100%', height: '100%' }}
        />
      ) : (
        <NoCoralTypeView coralType={coralType} />
      )}
    </BleachingCard>
  )
}

SampleEventBenthicBleachingSeverityPlot.propTypes = {
  benthicType: PropTypes.oneOf(['pit', 'lit']).isRequired,
  benthicData: PropTypes.shape({
    sample_unit_count: PropTypes.number,
    bleaching_sample_unit_count: PropTypes.number,
    bleaching_hard_coral_points: PropTypes.number,
    bleaching_soft_coral_points: PropTypes.number,
    bleaching_hard_coral_length: PropTypes.number,
    bleaching_soft_coral_length: PropTypes.number,
    percent_bleached_hard_coral: PropTypes.objectOf(PropTypes.number),
    percent_bleached_soft_coral: PropTypes.objectOf(PropTypes.number),
  }).isRequired,
}
