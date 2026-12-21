export default function SectionTitle({ title, description }) {
  return (
    <div className="flex flex-col gap-1 border-b border-line pb-4">
      <h2 className="font-display text-[1.75rem] leading-tight font-bold">{title}</h2>
      {description && <p className="text-[0.9375rem] text-stone">{description}</p>}
    </div>
  )
}
