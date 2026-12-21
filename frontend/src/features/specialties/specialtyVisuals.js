import { BoneIcon, BrainIcon, ChildIcon, HeartIcon, PulseIcon, SunIcon, ToothIcon } from '@/components/ui'

const VISUALS = {
  cardiology: { icon: HeartIcon, tile: 'bg-ink text-bone' },
  dermatology: { icon: SunIcon, tile: 'bg-ember-soft text-ember-ink' },
  pediatrics: { icon: ChildIcon, tile: 'bg-honey text-honey-ink' },
  neurology: { icon: BrainIcon, tile: 'bg-clay text-ink' },
  dentistry: { icon: ToothIcon, tile: 'bg-ember text-ink' },
  orthopedics: { icon: BoneIcon, tile: 'bg-dust text-stone' },
}

const FALLBACK = { icon: PulseIcon, tile: 'bg-sand text-ink' }

export function specialtyVisual(name = '') {
  return VISUALS[name.toLowerCase()] ?? FALLBACK
}
