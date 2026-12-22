import { cn } from '@/lib/cn'

function Svg({ size = 20, strokeWidth = 2, className, children }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  )
}

export const PlusIcon = (props) => (
  <Svg {...props}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
)

export const SearchIcon = (props) => (
  <Svg {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Svg>
)

export const CalendarIcon = (props) => (
  <Svg {...props}>
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Svg>
)

export const UserIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </Svg>
)

export const UsersIcon = (props) => (
  <Svg {...props}>
    <circle cx="9" cy="8" r="4" />
    <path d="M2 21c1-4 4-6 7-6s6 2 7 6M17 4a4 4 0 0 1 0 8M22 21c-.5-2.5-2-4.5-4-5.5" />
  </Svg>
)

export const MailIcon = (props) => (
  <Svg {...props}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="m3 7 9 6 9-6" />
  </Svg>
)

export const ShieldIcon = (props) => (
  <Svg {...props}>
    <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
    <path d="m9 12 2 2 4-4" />
  </Svg>
)

export const CheckIcon = (props) => (
  <Svg {...props}>
    <path d="m5 12 5 5 9-10" />
  </Svg>
)

export const ClockIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Svg>
)

export const PinIcon = (props) => (
  <Svg {...props}>
    <path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </Svg>
)

export const GridIcon = (props) => (
  <Svg {...props}>
    <rect x="3" y="3" width="7" height="9" rx="2" />
    <rect x="14" y="3" width="7" height="5" rx="2" />
    <rect x="14" y="12" width="7" height="9" rx="2" />
    <rect x="3" y="16" width="7" height="5" rx="2" />
  </Svg>
)

export const GearIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
  </Svg>
)

export const EditIcon = (props) => (
  <Svg {...props}>
    <path d="M4 20h4L19 9l-4-4L4 16z" />
  </Svg>
)

export const TrashIcon = (props) => (
  <Svg {...props}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
  </Svg>
)

export const LogoutIcon = (props) => (
  <Svg {...props} className={cn('rtl:-scale-x-100', props.className)}>
    <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3" />
  </Svg>
)

export const ArrowLeftIcon = (props) => (
  <Svg {...props} className={cn('rtl:-scale-x-100', props.className)}>
    <path d="M19 12H5M11 18l-6-6 6-6" />
  </Svg>
)

export const CloseIcon = (props) => (
  <Svg {...props}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
)

export const MenuIcon = (props) => (
  <Svg {...props}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Svg>
)

export const AlertIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v5M12 16h.01" />
  </Svg>
)

export const PhoneIcon = (props) => (
  <Svg {...props}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  </Svg>
)

export const StethoscopeIcon = (props) => (
  <Svg {...props}>
    <path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v3a5 5 0 0 0 10 0v-2" />
    <circle cx="20" cy="12" r="2" />
  </Svg>
)

export const HeartIcon = (props) => (
  <Svg {...props}>
    <path d="M20.8 8.6a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.4 8.8 11 8.8 11s8.8-5.6 8.8-11z" />
    <path d="M3.5 12h4l2-3 3 6 2-3h6" />
  </Svg>
)

export const SunIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
  </Svg>
)

export const ChildIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="9" r="5" />
    <path d="M10 8h.01M14 8h.01M10 11c1 1 3 1 4 0M7 21c1-3 3-5 5-5s4 2 5 5" />
  </Svg>
)

export const BrainIcon = (props) => (
  <Svg {...props}>
    <path d="M9.5 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 3 5 3 3 0 0 0 5 1V5a3 3 0 0 0-3-1zM14.5 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-3 5 3 3 0 0 1-5 1" />
  </Svg>
)

export const ToothIcon = (props) => (
  <Svg {...props}>
    <path d="M7 3c-2 0-3 2-3 4 0 4 2 5 2.5 9 .3 2.5 1 5 2.5 5s1.5-4 3-4 1.5 4 3 4 2.2-2.5 2.5-5C18 12 20 11 20 7c0-2-1-4-3-4-1.7 0-2.5 1-5 1S8.7 3 7 3z" />
  </Svg>
)

export const BoneIcon = (props) => (
  <Svg {...props}>
    <path d="M17 3a3 3 0 0 0-3 4L7 14a3 3 0 1 0 3 3l7-7a3 3 0 1 0 0-7z" />
  </Svg>
)

export const PulseIcon = (props) => (
  <Svg {...props}>
    <path d="M3 12h4l2-6 4 12 2-6h6" />
  </Svg>
)

export const GlobeIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3" />
  </Svg>
)
