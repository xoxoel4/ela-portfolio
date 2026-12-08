import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function ProjectRail({
  eyebrow,
  title,
  desc,
  countLabel,
  railClass,
  children,
}) {
  const railRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [fillStyle, setFillStyle] = useState({ width: '30%', transform: 'translateX(0%)' });

  const updateRailUI = () => {
    const rail = railRef.current;
    if (!rail) return;
    const max = Math.max(0, rail.scrollWidth - rail.clientWidth);
    setCanPrev(rail.scrollLeft > 4);
    setCanNext(max > 4 && rail.scrollLeft < max - 4);
    const visRatio = rail.scrollWidth > 0 ? Math.min(1, rail.clientWidth / rail.scrollWidth) : 1;
    const pct = max > 0 ? rail.scrollLeft / max : 0;
    const barW = Math.max(0.18, visRatio);
    setFillStyle({
      width: `${barW * 100}%`,
      transform: `translateX(${pct * ((1 - barW) / barW) * 100}%)`,
    });
  };

  useEffect(() => {
    updateRailUI();
    window.addEventListener('resize', updateRailUI, { passive: true });
    return () => window.removeEventListener('resize', updateRailUI);
  }, []);

  const scrollByStep = (dir) => {
    const rail = railRef.current;
    if (!rail) return;
    const step = Math.max(260, Math.round(rail.clientWidth * 0.72));
    rail.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div className="category-section">
      <div className="cat-header">
        <div>
          <div className="eyebrow">{eyebrow}</div>
          <h3>{title}</h3>
          <p className="cat-desc">{desc}</p>
        </div>
        <div className="cat-controls">
          <span className="cat-meta">{countLabel} • Swipe →</span>
          <div className="rail-arrows">
            <button
              type="button"
              className="rail-btn"
              aria-label="Scroll left"
              disabled={!canPrev}
              onClick={() => scrollByStep(-1)}
            >
              ←
            </button>
            <button
              type="button"
              className="rail-btn"
              aria-label="Scroll right"
              disabled={!canNext}
              onClick={() => scrollByStep(1)}
            >
              →
            </button>
          </div>
        </div>
      </div>

      <motion.div
        ref={railRef}
        className={`h-rail ${railClass}`}
        onScroll={updateRailUI}
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.12 }}
      >
        {children}
      </motion.div>

      <div className="rail-progress" aria-hidden="true">
        <div className="rail-progress-fill" style={fillStyle} />
      </div>
    </div>
  );
}

export { cardVariants, containerVariants };
