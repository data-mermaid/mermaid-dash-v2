import styled from 'styled-components'
import theme from '../../../styles/theme'
import plotlyChartTheme from '../../../styles/plotlyChartTheme'

export const ChartSubtitle = styled.p`
  font-size: ${theme.typography.smallFontSize};
  margin-top: ${theme.spacing.xxsmall};
  margin-bottom: 0;
`
export const TitlesWrapper = styled.div`
  position: absolute;
  top: 0;
  z-index: 1;
  width: 80%;
`
export const ChartWrapper = styled.div`
  position: relative;
  height: ${plotlyChartTheme.layout.height}px;
`

export const NoChartWrapper = styled.div`
  position: relative;
  padding-top: 150px;
  display: flex;
  flex-direction: column;
  align-items: center;
`

export const HorizontalLine = styled.div`
  position: absolute;
  top: 45px;
  border-top: 1px solid ${theme.color.border};
  width: 100%;
  z-index: 1;
`

export const FlowChartWrapper = styled(ChartWrapper)`
  height: auto;
`

export const FlowHeader = styled.div`
  position: relative;
  z-index: 1;
  box-sizing: content-box;
  min-height: ${plotlyChartTheme.layout.margin.t}px;
  padding-bottom: ${({ $clearance }) => $clearance}px;
`

export const FlowTitles = styled(TitlesWrapper)`
  position: relative;
`

export const PlotBox = styled.div`
  position: relative;
  height: ${plotlyChartTheme.layout.height}px;
  margin-top: -${plotlyChartTheme.layout.margin.t}px;

  /* FlowHeader (z-index 1) covers the lifted modebar; z-index 2 keeps its buttons clickable */
  .modebar-container {
    top: calc(-1 * var(--modebar-lift, 0px)) !important;
    z-index: 2;
  }
`

export const HeaderControlsRow = styled.div`
  margin-top: ${theme.spacing.small};
`

export const CoralTypeSelectWrapper = styled.div`
  width: 14rem;
`
