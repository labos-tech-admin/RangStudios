import { motion } from 'framer-motion';

// Hero illustration: a samurai in red and black armour, holding a katana up and forward.
// No background circle. The whole figure bobs gently and the blade glints.
const OUTLINE = '#1d1d2b';

export default function HeroFighter() {
  return (
    <div className="hero-fighter" aria-hidden="true">
      <svg width="380" height="400" viewBox="0 0 380 400">
        <motion.g animate={{ y: [0, -6, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}>

          {/* hakama (dark trousers) */}
          <path d="M108 252 L232 252 L248 362 L180 362 L170 300 L160 362 L92 362 Z" fill="#1a1420" stroke={OUTLINE} strokeWidth="5" strokeLinejoin="round" />
          <path d="M170 262 L168 352" stroke="#2c2435" strokeWidth="3" />
          <path d="M140 262 L132 352" stroke="#2c2435" strokeWidth="3" />
          <path d="M200 262 L206 352" stroke="#2c2435" strokeWidth="3" />

          {/* kimono top */}
          <path d="M116 172 L224 172 L234 262 L106 262 Z" fill="#7a0f16" stroke={OUTLINE} strokeWidth="5" strokeLinejoin="round" />
          {/* collar */}
          <path d="M150 172 L170 216 L190 172 Z" fill="#f3e6d3" stroke={OUTLINE} strokeWidth="4" strokeLinejoin="round" />
          {/* obi sash */}
          <rect x="104" y="236" width="132" height="20" fill="#ff6b1a" stroke={OUTLINE} strokeWidth="4" />
          <rect x="164" y="236" width="10" height="20" fill="#ffd166" />

          {/* left arm, hanging by the side */}
          <path d="M126 194 L112 262" stroke={OUTLINE} strokeWidth="30" strokeLinecap="round" fill="none" />
          <path d="M126 194 L112 262" stroke="#7a0f16" strokeWidth="22" strokeLinecap="round" fill="none" />
          <circle cx="112" cy="270" r="9" fill="#f5cfa6" stroke={OUTLINE} strokeWidth="3.5" />

          {/* neck */}
          <rect x="160" y="146" width="20" height="30" fill="#f5cfa6" stroke={OUTLINE} strokeWidth="4" />

          {/* head */}
          <circle cx="170" cy="118" r="40" fill="#f5cfa6" stroke={OUTLINE} strokeWidth="5" />
          {/* hair cap and topknot */}
          <path d="M128 112 Q130 70 170 72 Q210 70 212 112 Q198 92 170 94 Q142 92 128 112 Z" fill="#15111a" stroke={OUTLINE} strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="170" cy="60" rx="17" ry="22" fill="#15111a" stroke={OUTLINE} strokeWidth="4" />
          <rect x="153" y="78" width="34" height="7" rx="2" fill="#c1121f" stroke={OUTLINE} strokeWidth="2.5" />

          {/* face */}
          <path d="M138 110 L160 116 L158 124 Q148 122 138 110 Z" fill={OUTLINE} />
          <path d="M202 110 L180 116 L182 124 Q192 122 202 110 Z" fill={OUTLINE} />
          <path d="M136 98 L158 104" stroke={OUTLINE} strokeWidth="4" strokeLinecap="round" />
          <path d="M204 98 L182 104" stroke={OUTLINE} strokeWidth="4" strokeLinecap="round" />
          <path d="M160 140 Q170 148 180 140" fill="none" stroke={OUTLINE} strokeWidth="3.5" strokeLinecap="round" />

          {/* right arm extended forward, holding the katana */}
          <path d="M224 196 Q258 200 280 178" stroke={OUTLINE} strokeWidth="30" strokeLinecap="round" fill="none" />
          <path d="M224 196 Q258 200 280 178" stroke="#7a0f16" strokeWidth="22" strokeLinecap="round" fill="none" />
          <circle cx="282" cy="176" r="10" fill="#f5cfa6" stroke={OUTLINE} strokeWidth="3.5" />

          {/* katana, pointing up and forward from the hand */}
          <g transform="translate(282 176) rotate(28)">
            <rect x="-4" y="0" width="8" height="34" rx="3" fill="#15111a" stroke={OUTLINE} strokeWidth="2.5" />
            <rect x="-16" y="-6" width="32" height="8" rx="3" fill="#ffd166" stroke={OUTLINE} strokeWidth="3" />
            <path d="M-6 -6 L-6 -140 L0 -168 L6 -140 L6 -6 Z" fill="#e8f7ff" stroke={OUTLINE} strokeWidth="4" strokeLinejoin="round" />
            <motion.path
              d="M-2 -20 L-2 -128"
              stroke="#ffffff"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            />
          </g>
        </motion.g>
      </svg>
    </div>
  );
}