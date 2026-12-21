import { Button } from '@/components/ui'

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-5 px-6 py-28 text-center">
      <p className="text-sm font-bold tracking-widest text-brand-700 uppercase">404</p>
      <h1 className="text-4xl font-extrabold tracking-tight">This page is not on the schedule</h1>
      <p className="text-slate-600">The link may be broken or the page may have moved.</p>
      <Button to="/">Back to home</Button>
    </section>
  )
}
