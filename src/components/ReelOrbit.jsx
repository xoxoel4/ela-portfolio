import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const CRAFT_TAGS_BY_CAT = {
  'video-product': ['9:16 Vertical', 'Hero Product Reveal', 'Beat-Synced Cuts', 'CapCut + AI'],
  'video-promo': ['First-2s Hook', 'Direct-Response', 'Kinetic Captions', 'UGC Pacing'],
  'video-shortform': ['3D Character AI', 'Story Pacing', 'Sound Design', 'Scroll-Stopper'],
  'video-educational': ['Graphic Callouts', 'Timed Subtitles', 'Faceless Format', 'Clean Hierarchy'],
};

const WAVE_BARS = [34, 68, 52, 86, 44, 78, 92, 60, 48, 82, 70, 38, 88, 62, 54, 96, 46, 74, 58, 84, 40, 72, 66, 50];

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function normalizeAngle(rad) {
  const twoPi = Math.PI * 2;
  return ((rad % twoPi) + twoPi) % twoPi;
}

export default function ReelOrbit({
  categoryId,
  eyebrow,
  title,
  desc,
  items,
  onSelectReel,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState('orbit'); // 'orbit' | 'grid'
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isUnmuted, setIsUnmuted] = useState(false);
  const [orbitAngle, setOrbitAngle] = useState(0);
  const [stageWidth, setStageWidth] = useState(1100);
  const [videoTime, setVideoTime] = useState({ current: 0, duration: 0 });

  const stageRef = useRef(null);
  const videoRef = useRef(null);
  const angleRef = useRef(0);
  const targetAngleRef = useRef(null);
  const holdUntilRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartAngleRef = useRef(0);
  const didDragRef = useRef(false);

  const count = items.length;
  const stepRad = (Math.PI * 2) / Math.max(1, count);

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

  // Continuous 60fps orbital engine
  useEffect(() => {
    if (viewMode !== 'orbit' || count <= 1) return undefined;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!draggingRef.current) {
        if (targetAngleRef.current !== null) {
          const diff = targetAngleRef.current - angleRef.current;
          if (Math.abs(diff) < 0.004) {
            angleRef.current = targetAngleRef.current;
            targetAngleRef.current = null;
          } else {
            angleRef.current += diff * Math.min(1, dt * 8.5);
          }
          setOrbitAngle(angleRef.current);
        } else if (!prefersReducedMotion && !isPaused && !isHovered && !isUnmuted && now >= holdUntilRef.current) {
          // Smooth continuous orbital glide (~11.4s per full revolution)
          angleRef.current += dt * 0.55;
          setOrbitAngle(angleRef.current);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [viewMode, count, prefersReducedMotion, isPaused, isHovered, isUnmuted]);

  // Compute which phone is currently front-center
  let frontIndex = 0;
  let bestDepth = -Infinity;
  for (let i = 0; i < count; i += 1) {
    const theta = i * stepRad - orbitAngle;
    const depth = Math.cos(theta);
    if (depth > bestDepth) {
      bestDepth = depth;
      frontIndex = i;
    }
  }

  // Sync mute state on active preview video
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = !isUnmuted;
    }
  }, [isUnmuted, frontIndex]);

  // Reset timecode readout when active reel changes
  useEffect(() => {
    setVideoTime({ current: 0, duration: 0 });
  }, [frontIndex]);

  const focusIndex = (idx, holdMs = 2400) => {
    const currentNorm = normalizeAngle(angleRef.current);
    const desiredNorm = normalizeAngle(idx * stepRad);
    let delta = desiredNorm - currentNorm;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    targetAngleRef.current = angleRef.current + delta;
    holdUntilRef.current = performance.now() + holdMs;
  };

  const stepBy = (dir) => {
    const next = (frontIndex + dir + count) % count;
    focusIndex(next, 1600);
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('button')) return;
    draggingRef.current = true;
    didDragRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartAngleRef.current = angleRef.current;
    targetAngleRef.current = null;
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 8) didDragRef.current = true;
    angleRef.current = dragStartAngleRef.current - dx * 0.0065;
    setOrbitAngle(angleRef.current);
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (didDragRef.current) {
      holdUntilRef.current = performance.now() + 1400;
    }
  };

  const isCompact = stageWidth < 680;
  const radiusX = isCompact
    ? Math.min(185, stageWidth * 0.42)
    : Math.min(420, stageWidth * 0.37);
  const radiusZ = isCompact ? 125 : 220;

  const activeItem = items[frontIndex] || items[0];
  const craftTags = CRAFT_TAGS_BY_CAT[categoryId] || ['9:16 Vertical', 'Retention Pacing', 'CapCut'];
  const progressPct =
    videoTime.duration > 0 ? Math.min(100, (videoTime.current / videoTime.duration) * 100) : 0;

  return (
    <div className="category-section orbit-section">
      <div className="cat-header">
        <div>
          <div className="eyebrow">{eyebrow}</div>
          <h3>{title}</h3>
          <p className="cat-desc">{desc}</p>
        </div>
        <div className="cat-controls">
          <div className="orbit-view-switch" role="group" aria-label="View mode">
            <button
              type="button"
              className={`orbit-view-btn ${viewMode === 'orbit' ? 'is-active' : ''}`}
              onClick={() => setViewMode('orbit')}
            >
              3D Orbit
            </button>
            <button
              type="button"
              className={`orbit-view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
              onClick={() => {
                setIsUnmuted(false);
                setViewMode('grid');
              }}
            >
              Grid ({count})
            </button>
          </div>

          {viewMode === 'orbit' && (
            <>
              <button
                type="button"
                className={`orbit-toggle ${!isPaused && !isUnmuted ? 'is-spinning' : ''}`}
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
                  onClick={() => stepBy(-1)}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="rail-btn"
                  aria-label="Next reel"
                  onClick={() => stepBy(1)}
                >
                  →
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {viewMode === 'orbit' ? (
          <motion.div
            key="orbit-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            <div
              ref={stageRef}
              className="orbit-stage"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => {
                setIsHovered(false);
                handlePointerUp();
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
            >
              <div className="orbit-ring-floor" aria-hidden="true" />
              <div className="orbit-glow" aria-hidden="true" />

              <div className="orbit-track">
                {items.map((item, i) => {
                  const theta = i * stepRad - orbitAngle;
                  const cosT = Math.cos(theta);
                  const sinT = Math.sin(theta);
                  const depth = (cosT + 1) / 2; // 1 front, 0 back
                  const x = sinT * radiusX;
                  const z = (cosT - 1) * radiusZ;
                  const y = (1 - depth) * 16;
                  const rotateY = -sinT * (isCompact ? 22 : 30);
                  const scale = 0.66 + depth * 0.34;
                  const opacity = depth < 0.12 ? 0.16 : 0.3 + depth * 0.7;
                  const zIndex = Math.round(depth * 100);
                  const isFront = i === frontIndex;

                  return (
                    <div
                      key={item.src}
                      className={`orbit-phone ${isFront ? 'is-front' : ''}`}
                      style={{
                        zIndex,
                        opacity,
                        transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                      }}
                      onClick={() => {
                        if (didDragRef.current) return;
                        if (isFront) {
                          setIsUnmuted(false);
                          onSelectReel(item, i);
                        } else {
                          focusIndex(i, 2800);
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
                          ref={videoRef}
                          key={item.src}
                          className="orbit-preview-vid"
                          src={item.src}
                          poster={item.poster}
                          muted={!isUnmuted}
                          loop
                          autoPlay
                          playsInline
                          preload="metadata"
                          onTimeUpdate={(e) => {
                            const v = e.currentTarget;
                            setVideoTime({ current: v.currentTime, duration: v.duration || 0 });
                          }}
                          onLoadedMetadata={(e) => {
                            const v = e.currentTarget;
                            setVideoTime({ current: v.currentTime, duration: v.duration || 0 });
                          }}
                        />
                      )}
                      <div className="orbit-scrim" aria-hidden="true" />

                      <div className="orbit-top">
                        <span className="reel-badge">{String(i + 1).padStart(2, '0')} • REEL</span>
                        {isFront && (
                          <button
                            type="button"
                            className={`orbit-sound-btn ${isUnmuted ? 'is-on' : ''}`}
                            aria-label={isUnmuted ? 'Mute preview' : 'Unmute preview'}
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsUnmuted((u) => !u);
                            }}
                          >
                            {isUnmuted ? '🔊 Sound On' : '🔇 Sound'}
                          </button>
                        )}
                      </div>

                      <div className="orbit-bottom">
                        <div className="reel-info-title">{item.title}</div>
                        <div className="reel-info-sub">{item.tag}</div>
                        {isFront && (
                          <div className="orbit-watch-cta">▶ Expand Full Reel</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Edit Timeline & Craft Breakdown Bar */}
            <div className="orbit-console">
              <div className="orbit-console-top">
                <div className="orbit-active-meta">
                  <span className="orbit-index-pill">
                    {String(frontIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                  </span>
                  <strong>{activeItem?.title}</strong>
                  <span className="orbit-timecode">
                    {formatTime(videoTime.current)} / {formatTime(videoTime.duration)}
                  </span>
                </div>
                <div className="orbit-craft-row">
                  {craftTags.map((tag) => (
                    <span key={tag} className="orbit-craft-pill">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {(activeItem?.role || activeItem?.summary) && (
                <div className="orbit-note">
                  {activeItem.role && <span className="orbit-role-tag">{activeItem.role}</span>}
                  {activeItem.summary && <span className="orbit-summary-txt">{activeItem.summary}</span>}
                </div>
              )}

              {/* Synced NLE Mini-Timeline */}
              <div className="orbit-timeline" aria-hidden="true">
                <div className="orbit-tl-track">
                  <span className="orbit-tl-lbl">V1</span>
                  <div className="orbit-tl-clips">
                    <span className="orbit-tl-clip">HOOK 0–2s</span>
                    <span className="orbit-tl-clip alt">STORY / DEMO</span>
                    <span className="orbit-tl-clip">CTA CUT</span>
                  </div>
                </div>
                <div className="orbit-tl-track">
                  <span className="orbit-tl-lbl">A1</span>
                  <div className="orbit-tl-wave">
                    {WAVE_BARS.map((h, idx) => (
                      <span
                        key={idx}
                        className={`orbit-tl-bar ${idx / WAVE_BARS.length <= progressPct / 100 ? 'is-lit' : ''}`}
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </div>
                <div className="orbit-tl-playhead" style={{ left: `calc(34px + (100% - 42px) * ${progressPct / 100})` }} />
              </div>

              <div className="orbit-footer-row">
                <div className="orbit-dots" role="tablist" aria-label={`${title} reels`}>
                  {items.map((item, i) => (
                    <button
                      key={item.src}
                      type="button"
                      role="tab"
                      aria-selected={i === frontIndex}
                      aria-label={`Focus ${item.title}`}
                      className={`orbit-dot ${i === frontIndex ? 'is-active' : ''}`}
                      onClick={() => focusIndex(i, 2800)}
                    />
                  ))}
                </div>
                <span className="orbit-hint">
                  Continuous 3D Orbit • Hover to inspect • Tap 🔊 for inline sound • Drag to spin
                </span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="grid-view"
            className="orbit-grid-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            {items.map((item, i) => (
              <motion.div
                key={item.src}
                className="reel-card orbit-grid-card"
                whileHover={{ y: -5 }}
                onClick={() => onSelectReel(item, i)}
              >
                <img className="reel-poster" src={item.poster} alt={item.title} loading="lazy" />
                <span className="reel-badge">{String(i + 1).padStart(2, '0')} • PLAY</span>
                <div className="orbit-grid-foot">
                  <div className="reel-info-title">{item.title}</div>
                  <div className="reel-info-sub">{item.tag}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
