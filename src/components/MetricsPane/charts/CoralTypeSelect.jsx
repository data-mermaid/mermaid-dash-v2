import PropTypes from 'prop-types'
import { useTranslation } from 'react-i18next'

import { CoralTypeSelectWrapper } from './Charts.styles'
import {
  MermaidFormContainer,
  MermaidFormControl,
  MermaidMenuItem,
  MermaidOutlinedInput,
  MermaidSelect,
} from '../../generic/MermaidMui'
import theme from '../../../styles/theme'
import { CORAL_TYPES } from '../../../helperFunctions/bleachingHelpers'

const smallSelect = {
  '&.MuiInputBase-root': { minHeight: '2.8rem', fontSize: theme.typography.smallFontSize },
  '& .MuiSelect-select': { padding: '0.3rem 1rem' },
}

export const CoralTypeSelect = ({ value, onChange }) => {
  const { t } = useTranslation()

  return (
    <CoralTypeSelectWrapper>
      <MermaidFormContainer>
        <MermaidFormControl>
          <MermaidSelect
            sx={smallSelect}
            input={<MermaidOutlinedInput />}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            inputProps={{ 'aria-label': t('coral_type_label') }}
          >
            {CORAL_TYPES.map(({ value: type, labelKey }) => (
              <MermaidMenuItem
                key={type}
                value={type}
                sx={{ fontSize: theme.typography.smallFontSize }}
              >
                {t(labelKey)}
              </MermaidMenuItem>
            ))}
          </MermaidSelect>
        </MermaidFormControl>
      </MermaidFormContainer>
    </CoralTypeSelectWrapper>
  )
}

CoralTypeSelect.propTypes = {
  value: PropTypes.oneOf(CORAL_TYPES.map(({ value: type }) => type)).isRequired,
  onChange: PropTypes.func.isRequired,
}
