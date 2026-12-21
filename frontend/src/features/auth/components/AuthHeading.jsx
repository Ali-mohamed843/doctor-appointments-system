export default function AuthHeading({ title, children }) {
  return (
    <div>
      <h2 className="mb-1 text-[1.75rem] leading-tight font-extrabold tracking-tight">{title}</h2>
      {children && <p className="text-slate-500">{children}</p>}
    </div>
  )
}
