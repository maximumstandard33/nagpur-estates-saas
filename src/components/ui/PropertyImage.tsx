import { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { sanitizeUrl } from '@/lib/format';

type PropertyImageProps = {
  src: string | null | undefined;
  alt: string;
  className?: string;
  badgeText?: string;
};

export function PropertyImage({ src, alt, className = '', badgeText }: PropertyImageProps) {
  const safeSrc = sanitizeUrl(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [safeSrc]);

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-brand-50 via-stonebg to-brand-100 text-brand-700 ${className}`}
      >
        <Building2 className="h-9 w-9 opacity-60" />
        <span className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] opacity-70">
          {badgeText ?? 'Nagpur Residence'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
