import { useTranslation } from 'react-i18next'

export default function RatingBadge({ rating }) {
  const { t } = useTranslation()
  return <b className="text-[0.9375rem]">{rating ? `★ ${rating.toFixed(1)}` : t('common.newDoctor')}</b>
}
