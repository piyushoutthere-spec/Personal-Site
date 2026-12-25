import { useEffect, useState } from 'react';
import { getBengaluruTimeInfo } from '../utils/bengaluruTime';

interface LiveClockProps {
  format?: 'full' | 'short';
  className?: string;
  prefix?: string;
  title?: string;
}

export function LiveClock({ format = 'full', className, prefix = '', title }: LiveClockProps) {
  const [text, setText] = useState(() => {
    const info = getBengaluruTimeInfo();
    return format === 'short' ? info.formattedTime.slice(0, 5) : info.formattedTime;
  });

  useEffect(() => {
    const tick = () => {
      const info = getBengaluruTimeInfo();
      setText(format === 'short' ? info.formattedTime.slice(0, 5) : info.formattedTime);
    };
    const id = window.setInterval(tick, format === 'short' ? 15000 : 1000);
    return () => window.clearInterval(id);
  }, [format]);

  return (
    <span className={className} title={title}>
      {prefix}
      {text}
    </span>
  );
}
