import type { ThemeId } from '@/types';

interface PetArtProps {
  petId: string;
  theme: ThemeId;
  size?: number;
  evolved?: boolean;
}

const skin = (theme: ThemeId, fallback: string) => {
  switch (theme) {
    case 'mint': return '#7FD8AE';
    case 'cream': return '#F5CE85';
    case 'lavender': return '#C3B6F5';
    case 'peach': return '#FFB49A';
    case 'sky': return '#93CDEF';
    default: return fallback;
  }
};

export function PetArt({ petId, theme, size = 120, evolved = false }: PetArtProps) {
  const body = skin(theme, '#FFB3C6');
  const dark = '#5B4A52';
  const cheek = '#FF9BB0';
  const crown = evolved ? (
    <text x="50" y="14" textAnchor="middle" fontSize="16">👑</text>
  ) : null;

  const common = (
    <>
      <circle cx="38" cy="58" r="4.5" fill={cheek} opacity="0.7" />
      <circle cx="62" cy="58" r="4.5" fill={cheek} opacity="0.7" />
      <circle cx="42" cy="50" r="2.6" fill={dark} />
      <circle cx="58" cy="50" r="2.6" fill={dark} />
    </>
  );

  let art: React.ReactNode = null;

  switch (petId) {
    case 'poodle':
      art = (
        <g>
          {crown}
          <circle cx="50" cy="80" r="24" fill={body} />
          <circle cx="50" cy="52" r="26" fill={body} />
          <circle cx="28" cy="48" r="11" fill={body} />
          <circle cx="72" cy="48" r="11" fill={body} />
          {common}
          <ellipse cx="50" cy="59" rx="5" ry="3.6" fill={dark} />
        </g>
      );
      break;
    case 'golden':
      art = (
        <g>
          {crown}
          <ellipse cx="50" cy="78" rx="26" ry="21" fill={body} />
          <circle cx="50" cy="52" r="25" fill={body} />
          <ellipse cx="27" cy="54" rx="7" ry="13" fill={body} />
          <ellipse cx="73" cy="54" rx="7" ry="13" fill={body} />
          {common}
          <ellipse cx="50" cy="60" rx="6" ry="4.4" fill={dark} />
        </g>
      );
      break;
    case 'shiba':
      art = (
        <g>
          {crown}
          <ellipse cx="50" cy="78" rx="25" ry="20" fill={body} />
          <circle cx="50" cy="52" r="25" fill={body} />
          <path d="M28 38 L33 20 L44 33 Z" fill={body} />
          <path d="M72 38 L67 20 L56 33 Z" fill={body} />
          <path d="M40 48 L50 58 L60 48 L50 44 Z" fill="#FFF6EE" />
          {common}
          <ellipse cx="50" cy="59" rx="5" ry="3.6" fill={dark} />
        </g>
      );
      break;
    case 'cheese-cat':
      art = (
        <g>
          {crown}
          <ellipse cx="50" cy="79" rx="24" ry="19" fill={body} />
          <path d="M32 26 L50 40 L36 40 Z" fill={body} />
          <path d="M68 26 L50 40 L64 40 Z" fill={body} />
          <circle cx="50" cy="55" r="24" fill={body} />
          <path d="M50 31 C58 31 62 40 60 48 C56 46 44 46 40 48 C38 40 42 31 50 31 Z" fill="#E8A34C" opacity="0.55" />
          {common}
          <path d="M46 59 Q50 62 54 59" stroke={dark} strokeWidth="2" fill="none" strokeLinecap="round" />
          <line x1="18" y1="52" x2="30" y2="55" stroke={dark} strokeWidth="1.6" />
          <line x1="18" y1="60" x2="30" y2="59" stroke={dark} strokeWidth="1.6" />
          <line x1="82" y1="52" x2="70" y2="55" stroke={dark} strokeWidth="1.6" />
          <line x1="82" y1="60" x2="70" y2="59" stroke={dark} strokeWidth="1.6" />
        </g>
      );
      break;
    case 'russian-blue':
      art = (
        <g>
          {crown}
          <ellipse cx="50" cy="79" rx="24" ry="19" fill="#9FB6C9" />
          <path d="M32 26 L50 40 L36 40 Z" fill="#9FB6C9" />
          <path d="M68 26 L50 40 L64 40 Z" fill="#9FB6C9" />
          <circle cx="50" cy="55" r="24" fill="#AEC4D6" />
          {common}
          <path d="M46 59 Q50 62 54 59" stroke={dark} strokeWidth="2" fill="none" strokeLinecap="round" />
          <line x1="18" y1="52" x2="30" y2="55" stroke={dark} strokeWidth="1.6" />
          <line x1="18" y1="60" x2="30" y2="59" stroke={dark} strokeWidth="1.6" />
          <line x1="82" y1="52" x2="70" y2="55" stroke={dark} strokeWidth="1.6" />
          <line x1="82" y1="60" x2="70" y2="59" stroke={dark} strokeWidth="1.6" />
        </g>
      );
      break;
    case 'calico':
      art = (
        <g>
          {crown}
          <ellipse cx="50" cy="79" rx="24" ry="19" fill="#FFF3E4" />
          <path d="M32 26 L50 40 L36 40 Z" fill="#FFF3E4" />
          <path d="M68 26 L50 40 L64 40 Z" fill="#F09A4E" />
          <circle cx="50" cy="55" r="24" fill="#FFF3E4" />
          <path d="M28 40 C30 32 40 30 44 36 C40 42 32 44 28 40 Z" fill="#4A4A4A" opacity="0.8" />
          <path d="M70 66 C76 62 78 70 72 74 C68 74 66 68 70 66 Z" fill="#F09A4E" />
          {common}
          <path d="M46 59 Q50 62 54 59" stroke={dark} strokeWidth="2" fill="none" strokeLinecap="round" />
          <line x1="18" y1="52" x2="30" y2="55" stroke={dark} strokeWidth="1.6" />
          <line x1="18" y1="60" x2="30" y2="59" stroke={dark} strokeWidth="1.6" />
          <line x1="82" y1="52" x2="70" y2="55" stroke={dark} strokeWidth="1.6" />
          <line x1="82" y1="60" x2="70" y2="59" stroke={dark} strokeWidth="1.6" />
        </g>
      );
      break;
    case 'frog':
      art = (
        <g>
          {crown}
          <ellipse cx="50" cy="72" rx="30" ry="24" fill={body} />
          <circle cx="36" cy="46" r="11" fill={body} />
          <circle cx="64" cy="46" r="11" fill={body} />
          <circle cx="36" cy="46" r="5.5" fill="#fff" />
          <circle cx="64" cy="46" r="5.5" fill="#fff" />
          <circle cx="36" cy="46" r="2.8" fill={dark} />
          <circle cx="64" cy="46" r="2.8" fill={dark} />
          <path d="M40 62 Q50 70 60 62" stroke={dark} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <circle cx="30" cy="64" r="4" fill={cheek} opacity="0.5" />
          <circle cx="70" cy="64" r="4" fill={cheek} opacity="0.5" />
        </g>
      );
      break;
    case 'rabbit':
      art = (
        <g>
          {crown}
          <ellipse cx="50" cy="78" rx="23" ry="20" fill={body} />
          <ellipse cx="39" cy="26" rx="8" ry="20" fill={body} transform="rotate(-8 39 26)" />
          <ellipse cx="61" cy="26" rx="8" ry="20" fill={body} transform="rotate(8 61 26)" />
          <ellipse cx="39" cy="27" rx="4" ry="13" fill="#FFE3EC" transform="rotate(-8 39 27)" />
          <ellipse cx="61" cy="27" rx="4" ry="13" fill="#FFE3EC" transform="rotate(8 61 27)" />
          <circle cx="50" cy="56" r="23" fill={body} />
          {common}
          <path d="M47 59 L50 62 L53 59" stroke={dark} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
      break;
    case 'chick':
      art = (
        <g>
          {crown}
          <ellipse cx="50" cy="80" rx="20" ry="15" fill="#FFF0DC" />
          <circle cx="50" cy="54" r="21" fill={body} />
          <path d="M40 36 Q42 28 50 30 Q58 28 60 36" fill="none" stroke="#E8A34C" strokeWidth="2.4" strokeLinecap="round" />
          {common}
          <path d="M45 58 L55 58 L50 64 Z" fill="#F2A24B" />
        </g>
      );
      break;
    case 'duck':
      art = (
        <g>
          {crown}
          <ellipse cx="50" cy="78" rx="21" ry="16" fill={body} />
          <circle cx="50" cy="52" r="21" fill={body} />
          <ellipse cx="62" cy="58" rx="9" ry="5.5" fill="#F2A24B" />
          {common}
          <circle cx="42" cy="50" r="2.6" fill={dark} />
        </g>
      );
      break;
    case 'tulip':
      art = (
        <g>
          {crown}
          <path d="M50 30 C62 40 62 56 50 66 C38 56 38 40 50 30 Z" fill={body} />
          <path d="M50 34 C56 42 56 54 50 62 C44 54 44 42 50 34 Z" fill={theme === 'pink' ? '#FF9FBC' : body} opacity="0.6" />
          <path d="M50 66 L50 92" stroke="#6FBF8B" strokeWidth="4" strokeLinecap="round" />
          <path d="M50 80 C40 78 36 70 38 64 C46 66 50 72 50 80 Z" fill="#6FBF8B" />
          <path d="M50 84 C60 82 64 74 62 68 C54 70 50 76 50 84 Z" fill="#57A974" />
        </g>
      );
      break;
    case 'sunflower':
      art = (
        <g>
          {crown}
          <g>
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i * Math.PI) / 4;
              const x = 50 + Math.cos(a) * 18;
              const y = 46 + Math.sin(a) * 18;
              return <ellipse key={i} cx={x} cy={y} rx="7" ry="12" fill={body} transform={`rotate(${(i * 45)} ${x} ${y})`} />;
            })}
          </g>
          <circle cx="50" cy="46" r="12" fill="#B07B3F" />
          <circle cx="46" cy="43" r="1.8" fill="#8A5C2B" />
          <circle cx="54" cy="43" r="1.8" fill="#8A5C2B" />
          <circle cx="50" cy="49" r="1.8" fill="#8A5C2B" />
          <path d="M50 60 L50 92" stroke="#6FBF8B" strokeWidth="4" strokeLinecap="round" />
          <path d="M50 76 C41 74 37 67 39 61 C47 63 50 69 50 76 Z" fill="#6FBF8B" />
        </g>
      );
      break;
    default:
      art = (
        <g>
          <circle cx="50" cy="55" r="25" fill={body} />
          {common}
        </g>
      );
  }

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      {art}
    </svg>
  );
}
