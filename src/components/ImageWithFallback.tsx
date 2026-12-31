import { useState } from 'react';
import { Feather } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle = '',
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EEF0F3] text-[#525866] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Feather className="w-6 h-6 opacity-50 mb-2" strokeWidth={1.5} />
        {fallbackTitle && (
          <span className="font-serif text-lg tracking-tight px-4 text-center">{fallbackTitle}</span>
        )}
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
