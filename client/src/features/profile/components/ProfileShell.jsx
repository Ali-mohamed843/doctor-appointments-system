export default function ProfileShell({ main, side }) {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="flex min-w-0 flex-[999_1_30rem] flex-col gap-6">{main}</div>
      <div className="flex min-w-0 flex-[1_1_18.75rem] flex-col gap-5">{side}</div>
    </div>
  )
}
