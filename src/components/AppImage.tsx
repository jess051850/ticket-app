import { useState } from 'react';
import { Ticket } from 'lucide-react';

interface AppImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function AppImage({ src, alt, className = '' }: AppImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#2F312F] via-[#59413A] to-[#9B2F00] text-[#FFECE7] p-4 ${className}`}
      >
        <Ticket className="w-8 h-8 opacity-80" aria-hidden="true" />
        <span className="text-xs text-center font-medium opacity-90 line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
