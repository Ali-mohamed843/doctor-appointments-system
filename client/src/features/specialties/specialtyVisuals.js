import { BoneIcon, BrainIcon, ChildIcon, HeartIcon, PulseIcon, SunIcon, ToothIcon } from '@/components/ui'

const VISUALS = {
  cardiology: { icon: HeartIcon, tile: 'bg-rose-100 text-rose-700' },
  dermatology: { icon: SunIcon, tile: 'bg-amber-100 text-amber-700' },
  pediatrics: { icon: ChildIcon, tile: 'bg-blue-100 text-blue-700' },
  neurology: { icon: BrainIcon, tile: 'bg-indigo-100 text-indigo-700' },
  dentistry: { icon: ToothIcon, tile: 'bg-brand-100 text-brand-700' },
  orthopedics: { icon: BoneIcon, tile: 'bg-orange-100 text-orange-700' },
}

const FALLBACK = { icon: PulseIcon, tile: 'bg-slate-100 text-slate-700' }

export function specialtyVisual(name = '') {
  return VISUALS[name.toLowerCase()] ?? FALLBACK
}
