import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { getHdCoverUrl } from '../utils/formatters';

interface BookCoverProps {
  src?: string;
  title: string;
  className?: string;
  iconSize?: number;
}

export function BookCover({ src, title, className = '', iconSize = 20 }: BookCoverProps) {
  const hdSrc = getHdCoverUrl(src);
  const [activeSrc, setActiveSrc] = useState<string | undefined>(hdSrc || src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setActiveSrc(getHdCoverUrl(src) || src);
    setFailed(false);
  }, [src]);

  if (!activeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[var(--card2)] border border-[var(--brd)] text-[var(--txtd)] select-none overflow-hidden ${className}`}
        aria-label={title}
      >
        <BookOpen size={iconSize} strokeWidth={1.5} className="opacity-70" />
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={title}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        if (src && activeSrc !== src) {
          setActiveSrc(src);
        } else {
          setFailed(true);
        }
      }}
      className={`object-cover border border-[var(--brd)] cover-hd ${className}`}
    />
  );
}
