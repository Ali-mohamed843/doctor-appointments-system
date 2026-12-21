export default function RatingBadge({ rating }) {
  return <b className="text-[0.9375rem]">{rating ? `★ ${rating.toFixed(1)}` : 'New on CareSlot'}</b>
}
