
export default function Logo({ size = 28, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      aria-label="SmartBilling logo"
      style={{ color: 'var(--accent)', flexShrink: 0 }}
    >
      <rect width="32" height="32" rx="7" fill="currentColor" />
      <path d="M9 6h10l5 5v15a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" fill="#fff" />
      <path d="M19 6l5 5h-4a1 1 0 0 1-1-1z" fill="currentColor" fillOpacity=".35" />
      <rect x="11" y="15" width="10" height="2" rx="1" fill="currentColor" />
      <rect x="11" y="19" width="10" height="2" rx="1" fill="currentColor" />
      <rect x="11" y="23" width="6" height="2" rx="1" fill="currentColor" />
    </svg>
  );
}
