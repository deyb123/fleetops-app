import React, { useState } from 'react';

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  fallbackText?: string;
  className?: string;
  fallbackClassName?: string;
  draggable?: boolean;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  fallbackText = 'GC',
  className = '',
  fallbackClassName = '',
  draggable,
}) => {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        aria-label={alt}
        className={`flex items-center justify-center bg-surface-subtle text-dark-navy font-headline font-bold select-none ${fallbackClassName || className}`}
      >
        {fallbackText}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
};
