import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

function shortestCircularOffset(index, active, total) {
  let diff = (index - active) % total;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export default function ReelOrbit({
  eyebrow,
  title,
  desc,
  items,
  onSelectReel,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [stageWidth, setStageWidth] = useState(1100);
  const stageRef = useRef(null);
  const dragStartX = useRef(null);

  const count = items.length;

  useEffect(() => {
    const updateWidth = () => {
      if (stageRef.current) {
        setStageWidth(stageRef.current.clientWidth || 1100);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth, { passive: true });
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Gentle auto-orbit every 4.2s unless paused, hovered, or reduced-motion
  useEffect(() => {
    if (prefersReducedMotion || isPaused || isHovered || count <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4200);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, isPaused, isHovered, count]);

  const step = (dir) => {
    setActiveIndex((prev) => (prev + dir + count) % count);
  };

  const handlePointerDown = (e) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(delta) > 42) {
      step(delta < 0 ? 1 : -1);
    }
  };

  const isCompact = stageWidth < 680;
  const radiusX = isCompact
    ? Math.min(185, stageWidth * 0.42)
    : Math.min(410, stageWidth * 0.37);
  const radiusZ = isCompact ? 120 : 210;

  const activeItem = items[activeIndex] || items[0];

  return (
    <div className="category-section orbit-section">
      <div className="cat-header">
        <div>
          <div className="eyebrow">{eyebrow}</div>
          <h3>{title}</h3>
          <p className="cat-desc">{desc}</p>
        </div>
        <div className="cat-controls">
          <span className="cat-meta">
            {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')} • 3D ORBIT
          </span>
          <button
            type="button"
            className={`orbit-toggle ${!isPaused ? 'is-spinning' : ''}`}
            onClick={() => setIsPaused((p) => !p)}
            aria-pressed={!isPaused}
          >
            {isPaused ? '▶ Spin' : '❚❚ Pause'}
          </button>
          <div className="rail-arrows">
            <button
              type="button"
              className="rail-btn"
              aria-label="Previous reel"
              onClick={() => step(-1)}
            >
              ←
            </button>
            <button
              type="button"
              className="rail-btn"
              aria-label="Next reel"
              onClick={() => step(1)}
            >
              →
            </button>
          </div>
        </div>
      </div>

      <div
        ref={stageRef}
        className="orbit-stage"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        {/* Ambient orbital ring glow */}
        <div className="orbit-ring-floor" aria-hidden="true" />
        <div className="orbit-glow" aria-hidden="true" />

        <div className="orbit-track">
          {items.map((item, i) => {
            const offset = shortestCircularOffset(i, activeIndex, count);
            const theta = (offset / count) * Math.PI * 2;
            const depth = (Math.cos(theta) + 1) / 2; // 1 at front, 0 at back
            const x = Math.sin(theta) * radiusX;
            const z = (Math.cos(theta) - 1) * radiusZ;
            const y = (1 - depth) * 14;
            const rotateY = -Math.sin(theta) * (isCompact ? 22 : 28);
            const scale = 0.68 + depth * 0.32;
            const opacity = depth < 0.14 ? 0.16 : 0.34 + depth * 0.66;
            const zIndex = Math.round(depth * 100);
            const isFront = i === activeIndex;

            return (
              <motion.div
                key={item.src}
                className={`orbit-phone ${isFront ? 'is-front' : ''}`}
                style={{ zIndex }}
                initial={false}
                animate={{
                  x,
                  y,
                  z,
                  rotateY,
                  scale,
                  opacity,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 150,
                  damping: 22,
                  mass: 0.85,
                }}
                whileHover={isFront ? { scale: 1.03, y: -4 } : { scale: scale * 1.04 }}
                onClick={() => {
                  if (isFront) {
                    onSelectReel(item);
                  } else {
                    setActiveIndex(i);
                  }
                }}
              >
                <div className="phone-notch" aria-hidden="true" />
                <img
                  className="orbit-poster"
                  src={item.poster}
                  alt={item.title}
                  loading="lazy"
                  draggable="false"
                />
                {isFront && !prefersReducedMotion && (
                  <video
                    key={item.src}
                    className="orbit-preview-vid"
                    src={item.src}
                    poster={item.poster}
                    muted
                    loop
                    autoPlay
                    playsInline
                    preload="metadata"
                  />
                )}
                <div className="orbit-scrim" aria-hidden="true" />

                <div className="orbit-top">
                  <span className="reel-badge">{String(i + 1).padStart(2, '0')} • REEL</span>
                  {isFront && <span className="orbit-live-pill">LIVE</span>}
                </div>

                <div className="orbit-bottom">
                  <div className="reel-info-title">{item.title}</div>
                  <div className="reel-info-sub">{item.tag}</div>
                  {isFront && (
                    <div className="orbit-watch-cta">▶ Watch With Sound</div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Bottom Orbit Controls & Active Reel Bar */}
      <div className="orbit-footer">
        <div className="orbit-dots" role="tablist" aria-label={`${title} reels`}>
          {items.map((item, i) => (
            <button
              key={item.src}
              type="button"
              role="tab"
              aria-selected={i === activeIndex}
              aria-label={`Focus ${item.title}`}
              className={`orbit-dot ${i === activeIndex ? 'is-active' : ''}`}
              onClick={() => setActiveIndex(i)}
            />
          ))}
        </div>
        <div className="orbit-active-meta">
          <strong>{activeItem?.title}</strong>
          <span>Click center phone to play full screen • Click any side phone or drag to orbit</span>
        </div>
      </div>
    </div>
  );
}
