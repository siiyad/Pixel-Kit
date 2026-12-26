export function BrandMark({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-[var(--text-primary)]"
    >
      <rect x="3" y="3" width="8" height="8" rx="2.2" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13" y="3" width="8" height="8" rx="2.2" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.45" />
      <rect x="3" y="13" width="8" height="8" rx="2.2" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.45" />
      <rect x="13" y="13" width="8" height="8" rx="2.2" fill="currentColor" />
    </svg>
  );
}
