import { useEffect, useRef, useState, forwardRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface AnimatedCounterProps {
  value: string;
  label: string;
  index?: number;
}

export const AnimatedCounter = forwardRef<HTMLDivElement, AnimatedCounterProps>(
  function AnimatedCounter({ value, label, index = 0 }, _ref) {
    const internalRef = useRef<HTMLDivElement>(null);
    const isInView = useInView(internalRef, { once: true, margin: '-50px' });
    const [displayValue, setDisplayValue] = useState('0');
    const numericValue = parseInt(value, 10);
    const isNumeric = !isNaN(numericValue);

    useEffect(() => {
      if (!isInView) return;
      if (!isNumeric) {
        setDisplayValue(value);
        return;
      }

      let start = 0;
      const end = numericValue;
      const duration = 1500;
      const startTime = performance.now();

      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start + (end - start) * eased);
        setDisplayValue(String(current));
        if (progress < 1) requestAnimationFrame(animate);
      };

      requestAnimationFrame(animate);
    }, [isInView, numericValue, isNumeric, value]);

    return (
      <motion.div
        ref={internalRef}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.1, duration: 0.5 }}
        className="text-center"
      >
        <p className="text-4xl sm:text-5xl font-extrabold gradient-text tabular-nums">
          {isNumeric ? displayValue : value}
        </p>
        <p className="mt-2 text-sm text-muted-foreground font-medium">{label}</p>
      </motion.div>
    );
  }
);
