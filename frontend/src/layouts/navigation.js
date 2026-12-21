import { CalendarIcon, ClockIcon, GearIcon, GridIcon, HeartIcon, UserIcon, UsersIcon } from '@/components/ui'

export const NAVIGATION = {
  doctor: {
    tag: { label: 'Doctor', className: 'bg-ember text-ink' },
    items: [
      { to: '/doctor', label: 'Today', icon: GridIcon, end: true },
      { to: '/doctor/appointments', label: 'Appointments', icon: CalendarIcon, badge: 'pending' },
      { to: '/doctor/availability', label: 'Availability', icon: ClockIcon },
      { to: '/doctor/profile', label: 'Profile', icon: UserIcon },
    ],
  },
  admin: {
    caption: 'Full access',
    tag: { label: 'Admin', className: 'bg-bone text-ink' },
    items: [
      { to: '/admin', label: 'Overview', icon: GridIcon, end: true },
      { to: '/admin/users', label: 'Users', icon: UsersIcon, badge: 'approvals' },
      { to: '/admin/specialties', label: 'Specialties', icon: HeartIcon },
      { to: '/admin/appointments', label: 'Appointments', icon: CalendarIcon },
      { to: '/admin/settings', label: 'Settings', icon: GearIcon },
    ],
  },
}
