export default function RatingBadge({ rating }) {
  if (!rating) {
    return (
      <span className="rounded-[10px] bg-slate-100 px-2.5 py-1.5 text-small font-bold text-slate-600">
        New
      </span>
    )
  }
  return (
    <span className="rounded-[10px] bg-amber-100 px-2.5 py-1.5 text-small font-bold text-amber-800">
      ★ {rating.toFixed(1)}
    </span>
  )
}
