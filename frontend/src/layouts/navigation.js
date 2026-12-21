import {
  CalendarIcon,
  ClockIcon,
  GearIcon,
  GridIcon,
  HeartIcon,
  SearchIcon,
  UserIcon,
  UsersIcon,
} from '@/components/ui'

export const NAVIGATION = {
  patient: {
    caption: 'Patient',
    items: [
      { to: '/doctors', label: 'Find doctors', icon: SearchIcon },
      { to: '/appointments', label: 'My appointments', icon: CalendarIcon, badge: 'upcoming' },
      { to: '/profile', label: 'My profile', icon: UserIcon },
    ],
  },
  doctor: {
    tag: { label: 'Doctor', className: 'bg-peach text-orange-800' },
    items: [
      { to: '/doctor', label: 'Dashboard', icon: GridIcon, end: true },
      { to: '/doctor/appointments', label: 'Appointments', icon: CalendarIcon, badge: 'pending' },
      { to: '/doctor/availability', label: 'Availability', icon: ClockIcon },
      { to: '/doctor/profile', label: 'Profile', icon: UserIcon },
    ],
  },
  admin: {
    caption: 'Full access',
    tag: { label: 'Admin', className: 'bg-indigo-100 text-indigo-800' },
    activeClass: 'bg-indigo-50 text-indigo-800',
    items: [
      { to: '/admin', label: 'Overview', icon: GridIcon, end: true },
      { to: '/admin/users', label: 'Users', icon: UsersIcon, badge: 'approvals' },
      { to: '/admin/specialties', label: 'Specialties', icon: HeartIcon },
      { to: '/admin/appointments', label: 'Appointments', icon: CalendarIcon },
      { to: '/admin/settings', label: 'Settings', icon: GearIcon },
    ],
  },
}
