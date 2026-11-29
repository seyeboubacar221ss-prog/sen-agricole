import {useState} from 'react';
import {Sprout} from 'lucide-react';

interface ProductVisualProps {
  imageUrl: string;
  name: string;
  category: string;
  className?: string;
}

function BotanicalIllustration({kind, name}: {kind: string; name: string}) {
  if (kind === 'svg:carotte') {
    return (
      <div
        className="w-full h-full bg-[#F5F2E8] flex flex-col items-center justify-center p-6 select-none"
        aria-label={name}
      >
        <svg viewBox="0 0 160 120" className="w-36 h-28" fill="none" aria-hidden="true">
          <circle cx="80" cy="60" r="46" fill="#FFFFFF" stroke="#79A85A" strokeOpacity="0.45" strokeWidth="1.5" />
          <path
            d="M80 28C75 20 67 22 68 30M80 28C80 18 86 18 85 29M80 28C88 22 95 25 90 32"
            stroke="#174C35"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M68 38C68 33 92 33 92 38L83 96C82 100 78 100 77 96L68 38Z"
            fill="#E7A94B"
            fillOpacity="0.28"
            stroke="#D97706"
            strokeWidth="2"
          />
          <path d="M74 52H83M76 66H82M78 79H81" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span className="mt-2 text-xs font-semibold text-[#174C35] tracking-wide">
          Récolte fraîche de Sangalkam
        </span>
      </div>
    );
  }

  if (kind === 'svg:piment') {
    return (
      <div
        className="w-full h-full bg-[#F5F2E8] flex flex-col items-center justify-center p-6 select-none"
        aria-label={name}
      >
        <svg viewBox="0 0 160 120" className="w-36 h-28" fill="none" aria-hidden="true">
          <circle cx="80" cy="60" r="46" fill="#FFFFFF" stroke="#79A85A" strokeOpacity="0.45" strokeWidth="1.5" />
          <path d="M84 26C86 32 82 36 80 38" stroke="#174C35" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M66 42C74 36 90 38 94 48C98 58 92 84 74 92C68 95 65 89 69 83C74 75 74 62 66 52C62 47 63 44 66 42Z"
            fill="#DC2626"
            fillOpacity="0.18"
            stroke="#DC2626"
            strokeWidth="2"
          />
        </svg>
        <span className="mt-2 text-xs font-semibold text-[#174C35] tracking-wide">
          Piments aromatiques locaux
        </span>
      </div>
    );
  }

  if (kind === 'svg:aubergine') {
    return (
      <div
        className="w-full h-full bg-[#F5F2E8] flex flex-col items-center justify-center p-6 select-none"
        aria-label={name}
      >
        <svg viewBox="0 0 160 120" className="w-36 h-28" fill="none" aria-hidden="true">
          <circle cx="80" cy="60" r="46" fill="#FFFFFF" stroke="#79A85A" strokeOpacity="0.45" strokeWidth="1.5" />
          <path
            d="M72 34C76 28 84 28 88 34L91 40C84 37 76 37 69 40L72 34Z"
            fill="#174C35"
            fillOpacity="0.25"
            stroke="#174C35"
            strokeWidth="1.8"
          />
          <path
            d="M69 41C62 56 62 78 73 89C80 96 92 92 96 81C101 66 95 49 89 40"
            fill="#7E22CE"
            fillOpacity="0.16"
            stroke="#6B21A8"
            strokeWidth="2"
          />
        </svg>
        <span className="mt-2 text-xs font-semibold text-[#174C35] tracking-wide">
          Aubergines de Rufisque
        </span>
      </div>
    );
  }

  if (kind === 'svg:citron') {
    return (
      <div
        className="w-full h-full bg-[#F5F2E8] flex flex-col items-center justify-center p-6 select-none"
        aria-label={name}
      >
        <svg viewBox="0 0 160 120" className="w-36 h-28" fill="none" aria-hidden="true">
          <circle cx="80" cy="60" r="46" fill="#FFFFFF" stroke="#79A85A" strokeOpacity="0.45" strokeWidth="1.5" />
          <ellipse cx="80" cy="64" rx="26" ry="22" fill="#79A85A" fillOpacity="0.22" stroke="#174C35" strokeWidth="2" />
          <path d="M80 42C85 32 95 28 100 32C96 38 88 42 80 42Z" fill="#79A85A" fillOpacity="0.35" stroke="#174C35" strokeWidth="1.6" />
          <circle cx="72" cy="58" r="1.5" fill="#174C35" />
          <circle cx="87" cy="68" r="1.5" fill="#174C35" />
        </svg>
        <span className="mt-2 text-xs font-semibold text-[#174C35] tracking-wide">
          Agrumes frais de Thiès
        </span>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full bg-[#F5F2E8] flex flex-col items-center justify-center p-6 select-none"
      aria-label={name}
    >
      <svg viewBox="0 0 160 120" className="w-36 h-28" fill="none" aria-hidden="true">
        <circle cx="80" cy="60" r="46" fill="#FFFFFF" stroke="#79A85A" strokeOpacity="0.45" strokeWidth="1.5" />
        <path
          d="M80 28C66 36 58 55 60 72C62 85 70 93 80 93C90 93 98 85 100 72C102 55 94 36 80 28Z"
          fill="#E7A94B"
          fillOpacity="0.25"
          stroke="#D97706"
          strokeWidth="2"
        />
        <path d="M80 28V20" stroke="#174C35" strokeWidth="2" strokeLinecap="round" />
        <circle cx="77" cy="62" r="2" fill="#174C35" />
        <circle cx="83" cy="66" r="2" fill="#174C35" />
        <circle cx="78" cy="72" r="2" fill="#174C35" />
      </svg>
      <span className="mt-2 text-xs font-semibold text-[#174C35] tracking-wide">
        Fruits tropicaux du Sénégal
      </span>
    </div>
  );
}

export function ProductVisual({imageUrl, name, category, className = ''}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl.startsWith('svg:')) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <BotanicalIllustration kind={imageUrl} name={name} />
      </div>
    );
  }

  if (failed || !imageUrl) {
    return (
      <div
        className={`bg-[#F5F2E8] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <Sprout className="w-9 h-9 text-[#174C35] mb-2" strokeWidth={1.6} />
        <p className="text-sm font-semibold text-[#174C35]">{name}</p>
        <p className="text-xs text-[#2C4A3B]/80 mt-1">{category}</p>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#F5F2E8] ${className}`}>
      <img
        src={imageUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}
