import { useRef, useState, type ReactNode, type PointerEvent as ReactPointerEvent } from 'react';
import { motion } from 'motion/react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  accentBar?: string;
  enableTilt?: boolean;
}

/**
 * Interactive semi-transparent frosted-glass container featuring
 * pointer-following radial specular glow, optional flush top gradient rim,
 * and optional subtle 3D spring tilt.
 */
export function GlassCard({
  children,
  className = '',
  glowColor = 'rgba(56, 189, 248, 0.22)',
  accentBar,
  enableTilt = false,
}: GlassCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    setSpot({ x: px, y: py, active: true });

    if (enableTilt) {
      const rx = ((py - 50) / 50) * -3.5;
      const ry = ((px - 50) / 50) * 4.5;
      setTilt({ rotateX: rx, rotateY: ry });
    }
  };

  const handlePointerLeave = () => {
    setSpot((prev) => ({ ...prev, active: false }));
    if (enableTilt) {
      setTilt({ rotateX: 0, rotateY: 0 });
    }
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      animate={
        enableTilt
          ? { rotateX: tilt.rotateX, rotateY: tilt.rotateY }
          : undefined
      }
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      style={enableTilt ? { transformPerspective: 1000 } : undefined}
      className={`glass-panel relative overflow-hidden rounded-2xl ${className}`}
    >
      {/* Flush Top Luminous Gradient Rim */}
      {accentBar && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 right-0 left-0 z-20 h-[2px] bg-gradient-to-r ${accentBar} opacity-90`}
        />
      )}

      {/* Pointer-following frosted glass specular sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, ${glowColor}, transparent 72%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
