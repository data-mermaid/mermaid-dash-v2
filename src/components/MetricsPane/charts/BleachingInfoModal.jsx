import PropTypes from 'prop-types'
import styled, { css } from 'styled-components'
import { useTranslation } from 'react-i18next'
import { mediaQueryHeightMax680, mediaQueryWidthMax1280 } from '../../../styles/mediaQueries'
import { Modal, RightFooter, ButtonSecondary } from '../../generic'

const ModalBody = styled.div`
  height: 500px;

  ${mediaQueryWidthMax1280(css`
    height: 400px;
  `)};
  ${mediaQueryHeightMax680(css`
    height: 300px;
  `)}
`

const REFERENCES = [
  { key: 'noaa', href: 'https://repository.library.noaa.gov/view/noaa/73340' },
  { key: 'mcclanahan', href: 'https://doi.org/10.1016/j.marpolbul.2003.08.024' },
]

const BleachingInfoModal = ({ isModalOpen, handleCloseModal }) => {
  const { t } = useTranslation()

  const mainContent = (
    <ModalBody>
      <p>{t('bleaching_summary_info.paragraph_1')}</p>
      <p>{t('bleaching_summary_info.paragraph_2')}</p>
      <h3>{t('references')}</h3>
      {REFERENCES.map(({ key, href }) => (
        <p key={key}>
          {'- '}
          <a target="_blank" href={href} rel="noopener noreferrer">
            {t(`bleaching_summary_info.reference_${key}`)}
          </a>
        </p>
      ))}
    </ModalBody>
  )

  const footerContent = (
    <RightFooter>
      <ButtonSecondary onClick={handleCloseModal}>{t('close')}</ButtonSecondary>
    </RightFooter>
  )

  return (
    <Modal
      isOpen={isModalOpen}
      onDismiss={handleCloseModal}
      title={t('bleaching_severity')}
      mainContent={mainContent}
      footerContent={footerContent}
    />
  )
}

BleachingInfoModal.propTypes = {
  isModalOpen: PropTypes.bool.isRequired,
  handleCloseModal: PropTypes.func.isRequired,
}

export default BleachingInfoModal
