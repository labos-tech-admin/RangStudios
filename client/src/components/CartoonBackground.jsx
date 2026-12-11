import { motion } from 'framer-motion';

// Dark ember theme background: a red moon glow, embers drifting upward,
// and sword slashes that flash across the screen.
// Ember positions are fixed so the server and browser render the same page.

const EMBERS = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 2 + (i % 4),
  duration: 8 + (i % 7) * 1.4,
  delay: (i % 9) * 0.9,
}));

const Ember = ({ left, size, duration, delay }) => (
  <motion.span
    style={{
      position: 'absolute',
      bottom: -20,
      left: `${left}%`,
      width: size,
      height: size,
      borderRadius: '50%',
      background: '#ff6b1a',
      boxShadow: '0 0 10px 3px rgba(255, 107, 26, 0.6)',
    }}
    animate={{ y: [0, -1000], x: [0, 30, -20, 0], opacity: [0, 1, 1, 0] }}
    transition={{ duration, delay, repeat: Infinity, ease: 'linear' }}
  />
);

// A diagonal sword slash that flashes across the screen, then pauses
const Slash = ({ top, rotate = -24, delay = 0, duration = 4.5, color = '#ff6b1a' }) => (
  <div style={{ position: 'absolute', top, left: 0, width: '100%', transform: `rotate(${rotate}deg)` }}>
    <motion.div
      className="slash"
      style={{ '--slash-color': color }}
      animate={{ x: ['-70vw', '120vw'], opacity: [0, 1, 1, 0] }}
      transition={{
        x: { duration, delay, repeat: Infinity, repeatDelay: 1.5, ease: 'easeIn' },
        opacity: { duration, delay, repeat: Infinity, repeatDelay: 1.5, times: [0, 0.15, 0.85, 1] },
      }}
    />
  </div>
);

export default function CartoonBackground() {
  return (
    <div className="cartoon-bg" aria-hidden="true">
      {/* red moon glow in the top-right corner */}
      <motion.div
        style={{
          position: 'absolute',
          top: '-120px',
          right: '-120px',
          width: 420,
          height: 420,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(193,18,31,0.55) 0%, rgba(193,18,31,0.15) 45%, transparent 70%)',
        }}
        animate={{ scale: [1, 1.08, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      {EMBERS.map((e, i) => <Ember key={i} {...e} />)}

      <Slash top="22%" delay={0} duration={4} color="#ff6b1a" />
      <Slash top="60%" delay={2.4} duration={4.5} color="#c1121f" rotate={-14} />
      <Slash top="82%" delay={3.8} duration={5} color="#ffd166" rotate={-32} />
    </div>
  );
}