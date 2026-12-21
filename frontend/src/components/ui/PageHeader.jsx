export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="animate-rise">
        {eyebrow && <p className="mb-1.5 text-sm font-semibold text-muted">{eyebrow}</p>}
        <h1 className="font-display text-[clamp(2rem,3.6vw,3rem)] leading-none font-bold">{title}</h1>
        {description && <p className="mt-2.5 max-w-2xl text-stone">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
    </div>
  )
}
