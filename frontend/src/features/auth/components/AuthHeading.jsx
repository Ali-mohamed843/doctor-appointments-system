export default function AuthHeading({ title, children }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="font-display text-4xl leading-tight font-bold tracking-[-0.03em]">{title}</h2>
      {children && <p className="leading-relaxed text-stone">{children}</p>}
    </div>
  )
}
