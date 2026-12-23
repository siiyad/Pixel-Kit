'use client';

export interface OrbitalLoaderProps {
  size?: number;
  speed?: number;
  color?: string;
  label?: string;
  className?: string;
}

export function OrbitalLoader({
  size = 52,
  speed = 1.1,
  color = '#8b5cf6',
  label = 'Compiling shaders',
  className = '',
}: OrbitalLoaderProps) {
  return (
    <div role="status" aria-live="polite" className={`inline-flex flex-col items-center gap-3 ${className}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <span
          className="absolute inset-0 rounded-full border-2 border-white/10"
          style={{
            borderTopColor: color,
            animation: `pk-orbital-spin ${speed}s linear infinite`,
          }}
        />
        <span
          className="absolute inset-[18%] rounded-full border-2 border-white/10"
          style={{
            borderBottomColor: color,
            opacity: 0.72,
            animation: `pk-orbital-spin ${(speed * 1.45).toFixed(2)}s linear infinite reverse`,
          }}
        />
        <span
          className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
      {label ? <span className="text-xs font-mono text-[#a19cb8]">{label}</span> : null}
    </div>
  );
}

export default OrbitalLoader;
