import PropTypes from 'prop-types'
import { useTranslation } from 'react-i18next'
import { Modal, RightFooter, ButtonSecondary } from '../../generic'

const REFERENCES = [
  { key: 'noaa', href: 'https://repository.library.noaa.gov/view/noaa/73340' },
  { key: 'mcclanahan', href: 'https://doi.org/10.1016/j.marpolbul.2003.08.024' },
]

const BleachingInfoModal = ({ isModalOpen, handleCloseModal }) => {
  const { t } = useTranslation()

  const mainContent = (
    <>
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
    </>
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
