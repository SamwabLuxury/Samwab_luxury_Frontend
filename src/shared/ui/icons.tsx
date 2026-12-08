import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const defaults = {
  width: 16,
  height: 16,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.25,
  'aria-hidden': true,
} as const

export function SearchIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3 3" strokeLinecap="round" />
    </svg>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path d="M8 3v10M3 8h10" strokeLinecap="round" />
    </svg>
  )
}

export function MinusIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path d="M3 8h10" strokeLinecap="round" />
    </svg>
  )
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path d="M3 8h10M9.5 4.5 13 8l-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function FilterIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path d="M2.5 4.5h11M4.5 8h7M6.5 11.5h3" strokeLinecap="round" />
    </svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path d="m4 4 8 8M12 4l-8 8" strokeLinecap="round" />
    </svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function EyeIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path
        d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="8" r="2" />
    </svg>
  )
}

export function EyeOffIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path
        d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="8" r="2" />
      <path d="m2.5 13.5 11-11" strokeLinecap="round" />
    </svg>
  )
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path d="m6 3.5 4.5 4.5L6 12.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function BagIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path d="M3 5.5h10l-.8 8H3.8z" strokeLinejoin="round" />
      <path d="M5.75 5.5V4.25a2.25 2.25 0 0 1 4.5 0V5.5" />
    </svg>
  )
}

export function HomeIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path d="M2.5 7 8 2.5 13.5 7v6.5h-3.75V10h-3.5v3.5H2.5z" strokeLinejoin="round" />
    </svg>
  )
}

export function GridIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <rect x="2.5" y="2.5" width="4.5" height="4.5" />
      <rect x="9" y="2.5" width="4.5" height="4.5" />
      <rect x="2.5" y="9" width="4.5" height="4.5" />
      <rect x="9" y="9" width="4.5" height="4.5" />
    </svg>
  )
}

export function ShieldCheckIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path
        d="M8 1.75 13 3.5v4c0 3.25-2.25 5.5-5 6.75C5.25 13 3 10.75 3 7.5v-4z"
        strokeLinejoin="round"
      />
      <path d="m5.75 8 1.5 1.5L10.5 6.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function LockIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <rect x="3" y="7" width="10" height="7" rx="1" />
      <path d="M5.25 7V5a2.75 2.75 0 0 1 5.5 0v2" />
    </svg>
  )
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path d="M2.5 5h11M2.5 11h11" strokeLinecap="round" />
    </svg>
  )
}

export function ChatIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path
        d="M8 2.5a5.5 5.5 0 0 0-4.8 8.2L2.5 13.5l2.9-.7A5.5 5.5 0 1 0 8 2.5z"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function LaptopIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <rect x="3" y="3.5" width="10" height="7" rx="0.75" />
      <path d="M1.5 12.5h13" strokeLinecap="round" />
    </svg>
  )
}

export function PhoneIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <rect x="4.5" y="1.5" width="7" height="13" rx="1.25" />
      <path d="M7.25 12.25h1.5" strokeLinecap="round" />
    </svg>
  )
}

export function MailIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <rect x="2" y="3.5" width="12" height="9" rx="0.75" />
      <path d="m2.5 4.5 5.5 4.25 5.5-4.25" strokeLinejoin="round" />
    </svg>
  )
}

export function HeartIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path
        d="M8 13.2S2.5 10 2.5 6.3A2.8 2.8 0 0 1 8 5a2.8 2.8 0 0 1 5.5 1.3C13.5 10 8 13.2 8 13.2Z"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ShareIcon(props: IconProps) {
  return (
    <svg {...defaults} {...props}>
      <path d="M8 2.5v8M5 5.5l3-3 3 3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3.5 8.5v4.5h9V8.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
