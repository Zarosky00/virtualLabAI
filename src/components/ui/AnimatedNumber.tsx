import { useEffect } from 'react';
import { useSpring, useTransform, motion } from 'framer-motion';

interface Props {
  value: number;
  decimals?: number;
  className?: string;
}

/** Smoothly tweens a numeric readout without re-rendering on every frame. */
export function AnimatedNumber({ value, decimals = 2, className }: Props) {
  const spring = useSpring(value, { stiffness: 180, damping: 22, mass: 0.6 });
  const text = useTransform(spring, (v) => v.toFixed(decimals));

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return <motion.span className={className}>{text}</motion.span>;
}
