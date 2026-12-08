import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent, AnimatePresence } from 'framer-motion';
import { FEATURED_PROJECTS } from '../data/portfolioData';

export default function FeaturedStory({ onInspect }) {
  const containerRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start center', 'end center'],
  });

  const barScaleX = useTransform(scrollYProgress, [0, 1], [0.1, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx = Math.min(
      FEATURED_PROJECTS.length - 1,
      Math.max(0, Math.floor(latest * FEATURED_PROJECTS.length))
    );
    if (idx !== activeIdx) setActiveIdx(idx);
  });

  const active = FEATURED_PROJECTS[activeIdx];

  return (
    <section id="featured" className="container section-pad" ref={containerRef}>
      <div className="eyebrow">02 — Featured Case Studies</div>
      <h2 className="sec-title">
        Pinned <span style={{ color: 'var(--pink)' }}>Storytelling</span>
      </h2>
      <p className="sec-lead">
        Scroll naturally through three signature projects—the showcase stage on the right transitions live as you read.
      </p>

      <div className="featured-grid">
        <div className="featured-steps">
          {FEATURED_PROJECTS.map((proj, idx) => (
            <motion.article
              key={proj.id}
              className={`feat-step ${idx === activeIdx ? 'is-active' : ''}`}
              onClick={() => setActiveIdx(idx)}
              whileHover={{ x: 4 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="eyebrow" style={{ marginBottom: 4 }}>
                {proj.index} — {proj.category}
              </div>
              <h3>{proj.title}</h3>
              <div className="feat-sub">{proj.subtitle}</div>
              <p className="feat-desc">{proj.description}</p>
              <p className="feat-desc" style={{ color: '#fff', fontWeight: 600, marginBottom: 14 }}>
                Impact: {proj.impact}
              </p>
              <div className="feat-meta">
                {proj.tools.map((t) => (
                  <span key={t} className="feat-chip">
                    {t}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>

        <div className="featured-sticky">
          <div className="sticky-progress-row">
            <span className="cat-meta">
              {active.index} / 0{FEATURED_PROJECTS.length}
            </span>
            <div className="sticky-progress-track">
              <motion.div className="sticky-progress-fill" style={{ scaleX: barScaleX }} />
            </div>
            <span className="cat-meta" style={{ color: 'var(--pink)' }}>
              {active.category}
            </span>
          </div>

          <div className="sticky-stage">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.98 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
              >
                {active.video ? (
                  <video
                    src={active.video}
                    poster={active.poster}
                    muted
                    loop
                    autoPlay
                    playsInline
                    style={{ maxHeight: 420, borderRadius: 2 }}
                  />
                ) : (
                  <img src={active.img} alt={active.title} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="sticky-caption">
            <div>
              <strong style={{ fontSize: '0.92rem', textTransform: 'uppercase' }}>{active.title}</strong>
              <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>{active.subtitle}</div>
            </div>
            <motion.button
              type="button"
              className="btn btn-pink"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() =>
                onInspect({
                  title: active.title,
                  summary: active.description,
                  img: active.img,
                  video: active.video,
                  poster: active.poster,
                  serviceType: active.service,
                })
              }
            >
              Inspect ↗
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
}
