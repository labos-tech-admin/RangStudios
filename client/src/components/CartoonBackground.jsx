import { motion } from 'framer-motion';

// Decorative, non-interactive background. A cartoon character walks across the screen
// on a loop, and clouds drift above.
const Cloud = ({ x, y, s = 1, delay = 0 }) => (
  <motion.svg
    className="cloud cloud-float"
    style={{ left: `${x}%`, top: `${y}%`, width: 160 * s, animationDelay: `${delay}s` }}
    viewBox="0 0 160 80"
  >
    <g fill="#ffffff" stroke="#1d1d2b" strokeWidth="4">
      <ellipse cx="50" cy="50" rx="40" ry="24" />
      <ellipse cx="95" cy="42" rx="42" ry="28" />
      <ellipse cx="128" cy="56" rx="26" ry="18" />
    </g>
  </motion.svg>
);

// A cheerful T-shirt character that travels across the screen and bobs as it walks
const Walker = ({ duration = 22, delay = 0, top = '72%', color = '#ff5a36', scale = 1, flip = false }) => (
  <motion.div
    style={{ position: 'absolute', top, left: '-160px', scale, scaleX: flip ? -1 : 1 }}
    animate={{ left: ['-160px', '110vw'] }}
    transition={{ duration, delay, repeat: Infinity, ease: 'linear' }}
  >
    <motion.svg
      width="120"
      height="130"
      viewBox="0 0 120 130"
      animate={{ y: [0, -14, 0, -14, 0] }}
      transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* legs */}
      <motion.g animate={{ rotate: [-12, 12, -12] }} transition={{ duration: 0.8, repeat: Infinity }} style={{ originX: '50%', originY: '0%' }}>
        <rect x="40" y="95" width="14" height="30" rx="6" fill="#1d1d2b" />
      </motion.g>
      <motion.g animate={{ rotate: [12, -12, 12] }} transition={{ duration: 0.8, repeat: Infinity }} style={{ originX: '50%', originY: '0%' }}>
        <rect x="66" y="95" width="14" height="30" rx="6" fill="#1d1d2b" />
      </motion.g>
      {/* body / tee */}
      <path d="M30 40 L44 26 L76 26 L90 40 L82 52 L82 100 L38 100 L38 52 Z" fill={color} stroke="#1d1d2b" strokeWidth="4" />
      {/* arms, swinging */}
      <motion.g animate={{ rotate: [20, -20, 20] }} transition={{ duration: 0.8, repeat: Infinity }} style={{ originX: '32px', originY: '44px' }}>
        <rect x="18" y="40" width="16" height="36" rx="8" fill={color} stroke="#1d1d2b" strokeWidth="4" />
      </motion.g>
      <motion.g animate={{ rotate: [-20, 20, -20] }} transition={{ duration: 0.8, repeat: Infinity }} style={{ originX: '88px', originY: '44px' }}>
        <rect x="86" y="40" width="16" height="36" rx="8" fill={color} stroke="#1d1d2b" strokeWidth="4" />
      </motion.g>
      {/* head */}
      <circle cx="60" cy="14" r="14" fill="#ffe0b2" stroke="#1d1d2b" strokeWidth="4" />
      <circle cx="54" cy="12" r="2.4" fill="#1d1d2b" />
      <circle cx="66" cy="12" r="2.4" fill="#1d1d2b" />
      <path d="M52 20 Q60 27 68 20" fill="none" stroke="#1d1d2b" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="48" cy="18" r="3" fill="#ff8fa3" opacity=".7" />
      <circle cx="72" cy="18" r="3" fill="#ff8fa3" opacity=".7" />
    </motion.svg>
  </motion.div>
);

export default function CartoonBackground() {
  return (
    <div className="cartoon-bg" aria-hidden="true">
      <Cloud x={6} y={8} s={1.1} />
      <Cloud x={60} y={14} s={0.8} delay={1.5} />
      <Cloud x={84} y={4} s={1.3} delay={0.7} />
      <Cloud x={32} y={26} s={0.6} delay={2.2} />

      {/* a little sun in the corner */}
      <motion.svg
        width="110" height="110" viewBox="0 0 110 110"
        style={{ position: 'absolute', top: 12, right: 24 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x="52" y="2" width="6" height="18" rx="3" fill="#ffd23f" stroke="#1d1d2b" strokeWidth="2.5" transform={`rotate(${i * 30} 55 55)`} />
        ))}
        <circle cx="55" cy="55" r="26" fill="#ffd23f" stroke="#1d1d2b" strokeWidth="4" />
      </motion.svg>

      <Walker duration={24} delay={0} top="78%" color="#ff5a36" />
      <Walker duration={30} delay={10} top="86%" color="#7b4dff" scale={0.8} />
      <Walker duration={36} delay={18} top="66%" color="#3ddc97" scale={0.65} flip />
    </div>
  );
}
