import { Button } from '@/components/ui'

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-[77.5rem] animate-rise flex-col items-start gap-6 px-6 py-28">
      <p className="eyebrow text-ember-deep">Error 404</p>
      <h1 className="max-w-3xl font-display text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.95] font-extrabold tracking-[-0.045em]">
        This page isn&apos;t on the <span className="font-medium text-ember-deep italic">schedule</span>.
      </h1>
      <p className="max-w-lg text-[1.0625rem] leading-relaxed text-stone">
        The link may be broken or the page may have moved.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <Button to="/" size="lg">
          Back to home
        </Button>
        <Button to="/doctors" variant="secondary" size="lg">
          Find a doctor
        </Button>
      </div>
    </section>
  )
}
