import { motion } from 'framer-motion';

// Warm home-theme background: a few large, soft blobs that drift very slowly.
// The component keeps its old name so App.jsx does not need changing.

const Blob = ({ size, x, y, color, duration, delay = 0 }) => (
  <motion.div
    style={{
      position: 'absolute',
      left: `${x}%`,
      top: `${y}%`,
      width: size,
      height: size,
      borderRadius: '50%',
      background: color,
      filter: 'blur(60px)',
      opacity: 0.45,
    }}
    animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0], scale: [1, 1.08, 0.96, 1] }}
    transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
  />
);

export default function CartoonBackground() {
  return (
    <div className="cartoon-bg" aria-hidden="true">
      <Blob size={420} x={-8} y={-10} color="#e9c9a8" duration={22} />
      <Blob size={380} x={70} y={10} color="#cfd6bf" duration={26} delay={3} />
      <Blob size={300} x={30} y={60} color="#f0d7c4" duration={30} delay={6} />
    </div>
  );
}