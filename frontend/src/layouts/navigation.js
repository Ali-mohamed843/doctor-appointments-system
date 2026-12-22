import { CalendarIcon, ClockIcon, GearIcon, GridIcon, HeartIcon, UserIcon, UsersIcon } from '@/components/ui'

export const NAVIGATION = {
  doctor: {
    tag: { label: 'common.roles.doctor', className: 'bg-ember text-ink' },
    items: [
      { to: '/doctor', label: 'common.workspace.today', icon: GridIcon, end: true },
      {
        to: '/doctor/appointments',
        label: 'common.workspace.appointments',
        icon: CalendarIcon,
        badge: 'pending',
      },
      { to: '/doctor/availability', label: 'common.workspace.availability', icon: ClockIcon },
      { to: '/doctor/profile', label: 'common.workspace.profile', icon: UserIcon },
    ],
  },
  admin: {
    caption: 'common.workspace.fullAccess',
    tag: { label: 'common.roles.admin', className: 'bg-bone text-ink' },
    items: [
      { to: '/admin', label: 'common.workspace.overview', icon: GridIcon, end: true },
      { to: '/admin/users', label: 'common.workspace.users', icon: UsersIcon, badge: 'approvals' },
      { to: '/admin/specialties', label: 'common.workspace.specialties', icon: HeartIcon },
      { to: '/admin/appointments', label: 'common.workspace.appointments', icon: CalendarIcon },
      { to: '/admin/settings', label: 'common.workspace.settings', icon: GearIcon },
    ],
  },
}
