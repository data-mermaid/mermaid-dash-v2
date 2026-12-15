import { useLayoutEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'

import {
  FlowChartWrapper,
  FlowHeader,
  FlowTitles,
  HeaderControlsRow,
  HorizontalLine,
  PlotBox,
} from './Charts.styles'

const AXIS_LABEL_CLEARANCE = 12

export const BleachingCard = ({ titles, controls = null, children }) => {
  const cardRef = useRef(null)
  const plotBoxRef = useRef(null)
  const [plotOffset, setPlotOffset] = useState(0)

  useLayoutEffect(() => {
    const measure = () => setPlotOffset(plotBoxRef.current?.offsetTop ?? 0)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(cardRef.current)

    return () => observer.disconnect()
  }, [])

  return (
    <FlowChartWrapper ref={cardRef}>
      <FlowHeader $clearance={controls ? AXIS_LABEL_CLEARANCE : 0}>
        <FlowTitles>{titles}</FlowTitles>
        {controls && <HeaderControlsRow>{controls}</HeaderControlsRow>}
      </FlowHeader>
      <HorizontalLine />
      <PlotBox ref={plotBoxRef} style={{ '--modebar-lift': `${plotOffset}px` }}>
        {children}
      </PlotBox>
    </FlowChartWrapper>
  )
}

BleachingCard.propTypes = {
  titles: PropTypes.node.isRequired,
  controls: PropTypes.node,
  children: PropTypes.node.isRequired,
}
