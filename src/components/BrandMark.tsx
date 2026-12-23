export function BrandMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="24" height="24" rx="7" fill="#140d29" stroke="rgba(255,255,255,0.16)" />
      <rect x="6" y="6" width="5" height="5" rx="1.2" fill="#ffffff" />
      <rect x="13" y="6" width="5" height="5" rx="1.2" fill="#8b5cf6" />
      <rect x="6" y="13" width="5" height="5" rx="1.2" fill="#5227ff" />
      <rect x="13" y="13" width="5" height="5" rx="1.2" fill="rgba(255,255,255,0.22)" />
    </svg>
  );
}
