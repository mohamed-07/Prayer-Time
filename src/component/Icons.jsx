const iconProps = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

function Icon({ children, size = 20 }) {
  return (
    <svg {...iconProps} width={size} height={size}>
      {children}
    </svg>
  );
}

export function MoonStarIcon({ size }) {
  return <Icon size={size}><path d="M12 3a7.5 7.5 0 1 0 9 9 9 9 0 0 1-9-9Z" /><path d="m18.5 3 .4 1.1L20 4.5l-1.1.4-.4 1.1-.4-1.1-1.1-.4 1.1-.4.4-1.1Z" /></Icon>;
}

export function SunIcon({ size }) {
  return <Icon size={size}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" /></Icon>;
}

export function MoonIcon({ size }) {
  return <Icon size={size}><path d="M20.7 13.1A8 8 0 1 1 10.9 3.3a6.5 6.5 0 0 0 9.8 9.8Z" /></Icon>;
}

export function SunriseIcon({ size }) {
  return <Icon size={size}><path d="M4 18h16M6 14a6 6 0 0 1 12 0M12 2v3M4.93 5.93l2.12 2.12M19.07 5.93l-2.12 2.12" /></Icon>;
}

export function SunsetIcon({ size }) {
  return <Icon size={size}><path d="M4 18h16M6 14a6 6 0 0 1 12 0M12 2v3M4.93 5.93l2.12 2.12M19.07 5.93l-2.12 2.12M9 22h6" /></Icon>;
}

export function SunMediumIcon({ size }) {
  return <Icon size={size}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" /></Icon>;
}

export function AlertIcon({ size }) {
  return <Icon size={size}><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5v.5" /></Icon>;
}

export function ClockIcon({ size }) {
  return <Icon size={size}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Icon>;
}

export function CompassIcon({ size }) {
  return <Icon size={size}><circle cx="12" cy="12" r="9" /><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z" /></Icon>;
}

export function MapPinIcon({ size }) {
  return <Icon size={size}><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></Icon>;
}
