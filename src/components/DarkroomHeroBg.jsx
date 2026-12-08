import React, { useEffect, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

const DARKROOM_TILES = [
  { src: '/assets/hd/poster_01.jpg', alt: 'Poster design sample' },
  { src: '/assets/videos/commercial_01.jpg', alt: 'Commercial reel preview' },
  { src: '/assets/hd/social_01.jpg', alt: 'Social media graphic' },
  { src: '/assets/hd/liyara_01.jpg', alt: 'Liyara brand identity' },
  { src: '/assets/videos/stylized_01.jpg', alt: 'Stylized reel preview' },
  { src: '/assets/hd/poster_09.jpg', alt: 'Promotional poster layout' },
  { src: '/assets/hd/editorial_01.jpg', alt: 'Editorial spread layout' },
  { src: '/assets/videos/ugc_01.jpg', alt: 'UGC ad hook preview' },
  { src: '/assets/hd/social_02.jpg', alt: 'Campaign social layout' },
  { src: '/assets/hd/print_01.jpg', alt: 'Print design layout' },
  { src: '/assets/videos/3d_01.jpg', alt: '3D character ad preview' },
  { src: '/assets/hd/poster_03.jpg', alt: 'Event poster design' },
  { src: '/assets/hd/liyara_03.jpg', alt: 'Liyara business card' },
  { src: '/assets/videos/commercial_02.jpg', alt: 'Product reel preview' },
  { src: '/assets/hd/pubmat_01.jpg', alt: 'Publication material' },
  { src: '/assets/hd/social_03.jpg', alt: 'Social media carousel' },
  { src: '/assets/videos/edu_01.jpg', alt: 'Educational video preview' },
  { src: '/assets/hd/editorial_02.jpg', alt: 'Editorial publication spread' },
  { src: '/assets/videos/commercial_03.jpg', alt: 'Product ad preview' },
  { src: '/assets/hd/poster_02.jpg', alt: 'Poster typography design' },
  { src: '/assets/videos/ugc_02.jpg', alt: 'Short-form hook preview' },
  { src: '/assets/hd/social_04.jpg', alt: 'Brand social graphic' },
  { src: '/assets/hd/poster_04.jpg', alt: 'Visual campaign poster' },
  { src: '/assets/hd/liyara_02.jpg', alt: 'Brand logo identity' },
];

export default function DarkroomHeroBg({ heroRef }) {
  const prefersReducedMotion = useReducedMotion();
  const [pointerActive, setPointerActive] = useState(false);

  const rawX = useMotionValue(50);
  const rawY = useMotionValue(44);
  const smoothX = useSpring(rawX, { stiffness: 170, damping: 28, mass: 0.6 });
  const smoothY = useSpring(rawY, { stiffness: 170, damping: 28, mass: 0.6 });

  useEffect(() => {
    const el = heroRef?.current;
    if (!el || prefersReducedMotion) return undefined;

    const handleMove = (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setPointerActive(true);
      rawX.set(Math.max(4, Math.min(96, x)));
      rawY.set(Math.max(6, Math.min(94, y)));
    };

    const handleLeave = () => {
      setPointerActive(false);
    };

    el.addEventListener('pointermove', handleMove, { passive: true });
    el.addEventListener('pointerleave', handleLeave, { passive: true });
    return () => {
      el.removeEventListener('pointermove', handleMove);
      el.removeEventListener('pointerleave', handleLeave);
    };
  }, [heroRef, prefersReducedMotion, rawX, rawY]);

  // Gentle ambient figure-8 spotlight drift when idle or on touch devices
  useEffect(() => {
    if (prefersReducedMotion || pointerActive) return undefined;
    let rafId = 0;
    const start = performance.now();

    const tick = (now) => {
      const t = (now - start) * 0.00045;
      rawX.set(50 + Math.sin(t) * 28);
      rawY.set(46 + Math.sin(t * 2) * 16);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, pointerActive, rawX, rawY]);

  const spotlightMask = useMotionTemplate`radial-gradient(340px circle at ${smoothX}% ${smoothY}%, rgba(245, 139, 208, 0.06) 0%, rgba(10, 10, 13, 0.24) 30%, rgba(10, 10, 13, 0.91) 72%)`;
  const roseGlow = useMotionTemplate`radial-gradient(280px circle at ${smoothX}% ${smoothY}%, rgba(245, 139, 208, 0.24) 0%, rgba(92, 22, 78, 0.14) 42%, transparent 72%)`;

  return (
    <div className="darkroom-bg" aria-hidden="true">
      <div className="darkroom-wall">
        {DARKROOM_TILES.map((tile, idx) => (
          <div className="darkroom-tile" key={idx}>
            <img src={tile.src} alt="" loading="eager" decoding="async" />
          </div>
        ))}
      </div>
      <motion.div className="darkroom-mask" style={{ background: spotlightMask }} />
      <motion.div className="darkroom-glow" style={{ background: roseGlow }} />
      <div className="darkroom-vignette" />
    </div>
  );
}
