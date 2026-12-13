import React, { useEffect, useRef, useState } from 'react';
import {
  MotionConfig,
  motion,
  useScroll,
  useTransform,
  useSpring,
  AnimatePresence,
} from 'framer-motion';
import { VIDEO_CATEGORIES, GRAPHIC_CATEGORIES } from './data/portfolioData';
import FeaturedStory from './components/FeaturedStory';
import ProjectRail, { cardVariants, containerVariants } from './components/ProjectRail';
import DarkroomHeroBg from './components/DarkroomHeroBg';
import ReelOrbit from './components/ReelOrbit';

function getInitialServiceMode() {
  if (typeof window === 'undefined') return 'all';
  const param = new URLSearchParams(window.location.search).get('service');
  return param === 'video' || param === 'graphic' ? param : 'all';
}

const ALL_REEL_PLAYLIST = VIDEO_CATEGORIES.flatMap((cat) =>
  cat.items.map((item) => ({
    title: item.title,
    tag: item.tag,
    role: item.role,
    categoryTitle: cat.title,
    summary: item.summary || `${item.tag} — ${cat.desc}`,
    video: item.src,
    poster: item.poster,
    serviceType: 'video',
  }))
);

const SUB_PILLS = {
  all: [
    { id: 'all', label: 'All Categories' },
    { id: 'video-product', label: 'Product Ads (Video)' },
    { id: 'video-promo', label: 'Promo & UGC' },
    { id: 'graphic-posters', label: 'Poster Designs' },
    { id: 'graphic-social', label: 'Social Media' },
    { id: 'graphic-branding', label: 'Branding' },
  ],
  video: [
    { id: 'all', label: 'All Video (28)' },
    { id: 'video-product', label: 'Product Ads' },
    { id: 'video-promo', label: 'Promo & UGC' },
    { id: 'video-shortform', label: 'TikTok & AI Reels' },
    { id: 'video-educational', label: 'Educational' },
  ],
  graphic: [
    { id: 'all', label: 'All Graphic (33)' },
    { id: 'graphic-posters', label: 'Poster Designs' },
    { id: 'graphic-social', label: 'Social Media' },
    { id: 'graphic-branding', label: 'Branding & Identity' },
    { id: 'graphic-editorial', label: 'Editorial & Print' },
    { id: 'graphic-marketing', label: 'Marketing & Tickets' },
  ],
};

export default function App() {
  const [activeMode, setActiveMode] = useState(getInitialServiceMode);
  const [activeCat, setActiveCat] = useState('all');
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalItem, setModalItem] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const heroRef = useRef(null);
  const { scrollYProgress: pageProgress } = useScroll();
  const smoothProgress = useSpring(pageProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const backdropX = useTransform(heroProgress, [0, 1], ['-50%', '-64%']);
  const heroY = useTransform(heroProgress, [0, 1], [0, 48]);
  const heroOpacity = useTransform(heroProgress, [0, 0.85], [1, 0.25]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2300);
  };

  const selectService = (mode, shouldScroll = false) => {
    setActiveMode(mode);
    setActiveCat('all');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (mode === 'all') {
        url.searchParams.delete('service');
      } else {
        url.searchParams.set('service', mode);
      }
      window.history.replaceState({}, '', url.toString());
    }
    if (shouldScroll) {
      document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const copyEmail = () => {
    navigator.clipboard?.writeText('elpngbyn@gmail.com');
    showToast('Copied elpngbyn@gmail.com');
  };

  const copyVideoPortfolioLink = () => {
    const shareUrl = `${window.location.origin}/?service=video`;
    navigator.clipboard?.writeText(shareUrl);
    showToast('Copied Video-Only Portfolio Link');
  };

  const openReelModal = (playlist, startIndex = 0) => {
    const safeIdx = Math.max(0, Math.min(startIndex, playlist.length - 1));
    const target = playlist[safeIdx];
    if (!target) return;
    setModalItem({ ...target, playlist, playlistIndex: safeIdx });
  };

  const stepModalReel = (dir) => {
    setModalItem((prev) => {
      if (!prev?.playlist?.length) return prev;
      const len = prev.playlist.length;
      const nextIdx = (prev.playlistIndex + dir + len) % len;
      return { ...prev.playlist[nextIdx], playlist: prev.playlist, playlistIndex: nextIdx };
    });
  };

  useEffect(() => {
    if (!modalItem) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalItem(null);
      if (e.key === 'ArrowRight' && modalItem.playlist?.length > 1) stepModalReel(1);
      if (e.key === 'ArrowLeft' && modalItem.playlist?.length > 1) stepModalReel(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalItem]);

  const visibleVideos =
    activeMode === 'graphic'
      ? []
      : VIDEO_CATEGORIES.filter((c) => activeCat === 'all' || c.id === activeCat);

  const visibleGraphics =
    activeMode === 'video'
      ? []
      : GRAPHIC_CATEGORIES.filter((c) => activeCat === 'all' || c.id === activeCat);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div className="scroll-bar" style={{ scaleX: smoothProgress }} aria-hidden="true" />
      <div className="editorial-grid" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      {/* Full-Screen Animated Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="menu-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <button type="button" className="menu-close" onClick={() => setMenuOpen(false)}>
              ✕ CLOSE
            </button>
            {[
              { num: '01', label: 'Select a Service', href: '#services' },
              { num: '02', label: 'Featured Stories', href: '#featured' },
              { num: '03', label: 'Video Editing', href: '#portfolio', mode: 'video' },
              { num: '04', label: 'Graphic Design', href: '#portfolio', mode: 'graphic' },
              { num: '05', label: 'About & Contact', href: '#about' },
            ].map((item, i) => (
              <motion.a
                key={item.num}
                href={item.href}
                className="menu-link"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
                whileHover={{ x: 10, color: '#F58BD0' }}
                onClick={() => {
                  if (item.mode) selectService(item.mode, false);
                  setMenuOpen(false);
                }}
              >
                <span>{item.num}</span>
                {item.label}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Header */}
      <header>
        <div className="nav-inner">
          <a href="#top" className="id-stack">
            <span className="id-name">Ela Punongbayan</span>
            <span className="id-role">Multimedia &amp; Layout Designer</span>
          </a>
          <nav className="nav-links" aria-label="Primary">
            <a href="#services">Services</a>
            <a href="#featured">Featured</a>
            <a href="#portfolio" onClick={() => selectService('video', false)}>
              Video Editing
            </a>
            <a href="#portfolio" onClick={() => selectService('graphic', false)}>
              Graphic Design
            </a>
            <a href="#contact">Contact</a>
          </nav>
          <motion.button
            type="button"
            className="menu-btn"
            whileHover={{ rotate: 0, scale: 1.05, backgroundColor: '#FFFFFF' }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setMenuOpen(true)}
          >
            = MENU
          </motion.button>
        </div>
      </header>

      <main id="top">
        {/* 1. Hero Section with Darkroom Spotlight + Entrance & useScroll/useTransform Parallax */}
        <section className="hero-wrap" ref={heroRef}>
          <DarkroomHeroBg heroRef={heroRef} />
          <motion.div className="backdrop-word" style={{ x: backdropX }} aria-hidden="true">
            PUNONGBAYAN
          </motion.div>
          <motion.div
            className="hero-inner"
            style={{ y: heroY, opacity: heroOpacity }}
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="cutout tilt-l">Available for Freelance, Retainers &amp; Full-Time Roles</span>
            <h1>
              VISUALS &amp; <span className="pk">REELS</span>
              <br />
              BUILT TO <span className="serif">CONVERT</span>
            </h1>
            <p className="hero-sub">
              <strong>Multimedia &amp; Layout Designer</strong> specializing in high-retention short-form video
              editing and structured graphic design—organized by service so you can browse effortlessly.
            </p>
            <div className="hero-actions">
              <motion.button
                type="button"
                className="btn btn-pink"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() =>
                  openReelModal(
                    ALL_REEL_PLAYLIST,
                    Math.max(0, ALL_REEL_PLAYLIST.findIndex((r) => r.title === 'Derila Ergo Pillow 3D Ad'))
                  )
                }
              >
                ▶ Watch Featured Reel
              </motion.button>
              <motion.a
                href="#services"
                className="btn btn-ghost"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                Choose Your Service ↓
              </motion.a>
              <motion.button
                type="button"
                className="btn btn-ghost"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={copyEmail}
              >
                Copy elpngbyn@gmail.com
              </motion.button>
            </div>
          </motion.div>
        </section>

        {/* 2. Client Service Selection (whileHover + AnimatePresence workspace switch) */}
        <section id="services" className="container section-pad">
          <div className="eyebrow">01 — Start Here</div>
          <h2 className="sec-title">
            What Service Do You <span style={{ color: 'var(--pink)' }}>Need?</span>
          </h2>
          <p className="sec-lead">
            Pick a service below to filter the portfolio instantly—zero unnecessary scrolling.
          </p>

          <div className="service-grid">
            <motion.article
              className={`service-card ${activeMode === 'video' ? 'is-selected' : ''}`}
              whileHover={{ y: -6, scale: 1.008 }}
              whileTap={{ scale: 0.995 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => selectService('video', true)}
            >
              <div>
                <div className="service-head">
                  <span className="service-badge">Option A — Video</span>
                  <span className="service-count">28 Playable Reels</span>
                </div>
                <h3>Video Editing</h3>
                <p className="service-desc">
                  High-retention vertical edits, product commercials, and direct-response ad hooks crafted for mobile feeds.
                </p>
                <ul className="service-list">
                  <li>Short-form video editing</li>
                  <li>TikTok and Reels editing</li>
                  <li>Promotional and advertisement videos</li>
                  <li>Product video editing</li>
                  <li>Other video editing services</li>
                </ul>
              </div>
              <div className="service-actions" onClick={(e) => e.stopPropagation()}>
                <motion.button
                  type="button"
                  className="btn btn-pink"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => selectService('video', true)}
                >
                  View Video Samples →
                </motion.button>
                <a href="mailto:elpngbyn@gmail.com?subject=Video%20Editing%20Inquiry" className="btn btn-ghost">
                  Inquire Now
                </a>
              </div>
            </motion.article>

            <motion.article
              className={`service-card ${activeMode === 'graphic' ? 'is-selected' : ''}`}
              whileHover={{ y: -6, scale: 1.008 }}
              whileTap={{ scale: 0.995 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => selectService('graphic', true)}
            >
              <div>
                <div className="service-head">
                  <span className="service-badge">Option B — Design</span>
                  <span className="service-count">33 HD Designs</span>
                </div>
                <h3>Graphic Design</h3>
                <p className="service-desc">
                  Structured layouts, posters, brand identity suites, and publication spreads built for instant clarity.
                </p>
                <ul className="service-list">
                  <li>Poster and promotional materials</li>
                  <li>Social media graphics</li>
                  <li>Branding and visual identity</li>
                  <li>Product advertisements &amp; marketing materials</li>
                  <li>Editorial spreads &amp; other graphic design services</li>
                </ul>
              </div>
              <div className="service-actions" onClick={(e) => e.stopPropagation()}>
                <motion.button
                  type="button"
                  className="btn btn-pink"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => selectService('graphic', true)}
                >
                  View Design Samples →
                </motion.button>
                <a href="mailto:elpngbyn@gmail.com?subject=Graphic%20Design%20Inquiry" className="btn btn-ghost">
                  Inquire Now
                </a>
              </div>
            </motion.article>
          </div>
        </section>

        {/* 4. Featured Projects — Pinned Sticky Scroll Storytelling */}
        <FeaturedStory activeMode={activeMode} onInspect={(item) => setModalItem(item)} />

        {/* Sticky Service & Category Filter Bar */}
        <div className="workspace-bar" id="portfolio">
          <div className="workspace-bar-inner">
            <div className="mode-switch" role="group" aria-label="Primary service filter">
              {[
                { id: 'all', label: 'All Work' },
                { id: 'video', label: 'Video Editing' },
                { id: 'graphic', label: 'Graphic Design' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="mode-btn"
                  aria-pressed={activeMode === m.id}
                  onClick={() => selectService(m.id, false)}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="sub-filters">
              {(SUB_PILLS[activeMode] || SUB_PILLS.all).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="sub-pill"
                  aria-pressed={activeCat === p.id}
                  onClick={() => setActiveCat(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3 & 5. Project Gallery with AnimatePresence Transitions + Horizontal Staggered Rails */}
        <section className="container workspace-wrap">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeMode}-${activeCat}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Video Editing Categories — Interactive 3D Phone Orbit */}
              {visibleVideos.map((cat) => {
                const catPlaylist = cat.items.map((entry) => ({
                  title: entry.title,
                  tag: entry.tag,
                  role: entry.role,
                  categoryTitle: cat.title,
                  summary: entry.summary || `${entry.tag} — ${cat.desc}`,
                  video: entry.src,
                  poster: entry.poster,
                  serviceType: 'video',
                }));
                return (
                  <ReelOrbit
                    key={cat.id}
                    categoryId={cat.id}
                    eyebrow={`Video Editing — ${cat.num}`}
                    title={cat.title}
                    desc={cat.desc}
                    items={cat.items}
                    onSelectReel={(_item, idx = 0) => openReelModal(catPlaylist, idx)}
                  />
                );
              })}

              {(activeMode === 'all' || activeMode === 'video') && visibleVideos.length > 0 && (
                <div className="service-cta-bar">
                  <div>
                    <h4>Need a Short-Form Video Editor?</h4>
                    <p>24–48 hr turnaround for TikTok/Reels, UGC hook A/B/C batches, 3D storytelling ads, and retainers.</p>
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <a href="mailto:elpngbyn@gmail.com?subject=Video%20Editing%20Inquiry" className="btn btn-pink">
                      Inquire for Video Editing →
                    </a>
                    <button type="button" className="btn btn-ghost" onClick={copyVideoPortfolioLink}>
                      Copy Video-Only Link
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={copyEmail}>
                      Copy Email
                    </button>
                  </div>
                </div>
              )}

              {/* Graphic Design Categories */}
              {visibleGraphics.map((cat) => {
                if (cat.layout === 'brand-grid') {
                  return (
                    <div key={cat.id} className="category-section">
                      <div className="cat-header">
                        <div>
                          <div className="eyebrow">Graphic Design — {cat.num}</div>
                          <h3>{cat.title}</h3>
                          <p className="cat-desc">{cat.desc}</p>
                        </div>
                        <span className="cat-meta">4 Brand Assets • Native Ratios</span>
                      </div>
                      <motion.div
                        className="gallery-grid grid-brand-top"
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.15 }}
                      >
                        {cat.logos.map((item) => (
                          <motion.div
                            key={item.img}
                            className="media-card"
                            variants={cardVariants}
                            whileHover={{ y: -4 }}
                            onClick={() => setModalItem({ ...item, serviceType: 'graphic' })}
                          >
                            <div className="frame ratio-square">
                              <img src={item.img} alt={item.title} loading="lazy" />
                            </div>
                            <div className="media-cap">
                              <span className="media-title">{item.title}</span>
                              <span className="media-tag">{item.tag}</span>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                      <motion.div
                        className="gallery-grid grid-brand-cards"
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.15 }}
                      >
                        {cat.cards.map((item) => (
                          <motion.div
                            key={item.img}
                            className="media-card"
                            variants={cardVariants}
                            whileHover={{ y: -4 }}
                            onClick={() => setModalItem({ ...item, serviceType: 'graphic' })}
                          >
                            <div className="frame ratio-qr">
                              <img src={item.img} alt={item.title} loading="lazy" />
                            </div>
                            <div className="media-cap">
                              <span className="media-title">{item.title}</span>
                              <span className="media-tag">{item.tag}</span>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    </div>
                  );
                }

                return (
                  <React.Fragment key={cat.id}>
                    <ProjectRail
                      eyebrow={`Graphic Design — ${cat.num}`}
                      title={cat.title}
                      desc={cat.desc}
                      countLabel={`${cat.items.length + (cat.tickets?.length || 0)} Designs`}
                      railClass={cat.railClass}
                    >
                      {cat.items.map((item) => (
                        <motion.div
                          key={item.img}
                          className="media-card"
                          variants={cardVariants}
                          whileHover={{ y: -4 }}
                          onClick={() => setModalItem({ ...item, serviceType: 'graphic' })}
                        >
                          <div className={`frame ${cat.ratioClass}`}>
                            <img src={item.img} alt={item.title} loading="lazy" />
                          </div>
                          <div className="media-cap">
                            <span className="media-title">{item.title}</span>
                            <span className="media-tag">{item.tag}</span>
                          </div>
                        </motion.div>
                      ))}
                    </ProjectRail>

                    {cat.tickets && (
                      <motion.div
                        className="gallery-grid grid-wide"
                        style={{ marginTop: -24, marginBottom: 32 }}
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.15 }}
                      >
                        {cat.tickets.map((t) => (
                          <motion.div
                            key={t.img}
                            className="media-card"
                            variants={cardVariants}
                            whileHover={{ y: -4 }}
                            onClick={() => setModalItem({ ...t, serviceType: 'graphic' })}
                          >
                            <div className="frame ratio-ticket">
                              <img src={t.img} alt={t.title} loading="lazy" />
                            </div>
                            <div className="media-cap">
                              <span className="media-title">{t.title}</span>
                              <span className="media-tag">{t.tag}</span>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </React.Fragment>
                );
              })}

              {(activeMode === 'all' || activeMode === 'graphic') && visibleGraphics.length > 0 && (
                <div className="service-cta-bar">
                  <div>
                    <h4>Need a Graphic &amp; Layout Designer?</h4>
                    <p>Available for posters, social media packages, brand identity suites, and publication layouts.</p>
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <a href="mailto:elpngbyn@gmail.com?subject=Graphic%20Design%20Inquiry" className="btn btn-pink">
                      Inquire for Graphic Design →
                    </a>
                    <button type="button" className="btn btn-ghost" onClick={copyEmail}>
                      Copy Email
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* About & Experience */}
        <section id="about" className="container section-pad">
          <div className="eyebrow">03 — Profile &amp; Track Record</div>
          <h2 className="sec-title">
            Hi, I’m <span style={{ color: 'var(--pink)' }}>Ela.</span>
          </h2>
          <div className="about-grid">
            <div className="panel">
              <p className="bio">
                I’m a Multimedia &amp; Layout Designer specializing in publication materials, brand identity,
                promotional layouts, and short-form video editing. I combine clean visual hierarchy with strategic
                pacing to turn raw ideas into cohesive, audience-ready content.
              </p>
              <p className="bio">
                Backed by hands-on experience in social media management, publication layout, and AI-assisted video
                production, I help brands, organizations, and creators communicate clearly—whether on a printed spread,
                a social feed, or a 15-second vertical reel.
              </p>
              <div className="tool-row">
                {['CapCut', 'Adobe Photoshop', 'Canva', 'Figma', 'ElevenLabs & AI Video', 'Meta Business Suite'].map((t) => (
                  <span key={t} className="tool-tag">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="panel">
              <div className="exp-group">Professional &amp; Freelance</div>
              <ul className="exp-list">
                <li>
                  <div>
                    <strong>AI Video Editor</strong>
                    <div className="exp-role-note">3D storytelling ads, AI scene assembly, voice sync &amp; A/B/C hook variations</div>
                  </div>
                  <span className="exp-date">2026 – Present</span>
                </li>
                <li>
                  <div>
                    <strong>Freelance Layout Designer</strong>
                    <div className="exp-role-note">Brand identities, posters, POS materials &amp; publication layouts</div>
                  </div>
                  <span className="exp-date">2023 – Present</span>
                </li>
                <li>
                  <div>
                    <strong>Social Media Manager</strong>
                    <div className="exp-role-note">Multi-platform campaign visuals, feed strategy &amp; scheduled growth</div>
                  </div>
                  <span className="exp-date">2021 – Present</span>
                </li>
                <li>
                  <div>
                    <strong>Video Editor</strong>
                    <div className="exp-role-note">Short-form Reels/TikToks, direct-response ads, captions &amp; SFX pacing</div>
                  </div>
                  <span className="exp-date">2016 – Present</span>
                </li>
              </ul>
              <div className="exp-group">Organizations &amp; Involvement</div>
              <ul className="exp-list">
                <li><strong>Creative Committee Designer</strong><span className="exp-date">2021 – Present</span></li>
                <li><strong>Publication Committee Member</strong><span className="exp-date">2020 – Present</span></li>
                <li><strong>Layout Artist</strong><span className="exp-date">2018 – Present</span></li>
              </ul>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="container section-pad" style={{ borderBottom: 'none' }}>
          <div className="cta-panel">
            <span className="cutout tilt-l">Let’s Build Your Next Project</span>
            <h2>
              Ready To Work <span style={{ color: 'var(--pink)' }}>Together?</span>
            </h2>
            <p className="bio" style={{ maxWidth: 520, margin: '0 auto 28px' }}>
              Choose your service below to send a direct inquiry, or copy my email for briefs and project details.
            </p>
            <div className="hero-actions">
              <a href="mailto:elpngbyn@gmail.com?subject=Video%20Editing%20Inquiry" className="btn btn-pink">
                Inquire: Video Editing
              </a>
              <a href="mailto:elpngbyn@gmail.com?subject=Graphic%20Design%20Inquiry" className="btn btn-pink">
                Inquire: Graphic Design
              </a>
              <button type="button" className="btn btn-ghost" onClick={copyEmail}>
                Copy elpngbyn@gmail.com
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* AnimatePresence Lightbox Modal */}
      <AnimatePresence>
        {modalItem && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalItem(null)}
          >
            <motion.div
              className="modal-box"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 12, marginBottom: 14 }}>
                <div>
                  <div className="eyebrow" style={{ marginBottom: 4 }}>
                    {modalItem.playlist?.length > 1
                      ? `Reel ${String(modalItem.playlistIndex + 1).padStart(2, '0')} / ${String(modalItem.playlist.length).padStart(2, '0')} • ${modalItem.categoryTitle || modalItem.tag || 'Portfolio Preview'}`
                      : modalItem.tag || 'Portfolio Preview'}
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 950, textTransform: 'uppercase' }}>
                    {modalItem.title}
                  </h3>
                  {modalItem.role && (
                    <div className="modal-role-pill">{modalItem.role}</div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setModalItem(null)}
                  style={{ background: '#fff', color: '#0B0B0D', border: 'none', padding: '5px 11px', fontWeight: 900, cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>

              {modalItem.video ? (
                <video
                  key={modalItem.video}
                  src={modalItem.video}
                  poster={modalItem.poster}
                  controls
                  autoPlay
                  playsInline
                  style={{ width: '100%', maxHeight: '62vh', background: '#000', border: '1px solid var(--border)', marginBottom: 14 }}
                />
              ) : (
                <img
                  src={modalItem.img}
                  alt={modalItem.title}
                  style={{ width: '100%', maxHeight: '62vh', objectFit: 'contain', background: '#0A0A0D', border: '1px solid var(--border)', marginBottom: 14 }}
                />
              )}

              <p style={{ color: 'var(--body)', margin: '0 0 18px', fontSize: '0.9rem' }}>{modalItem.summary}</p>
              <div className="modal-actions-row">
                {modalItem.playlist?.length > 1 && (
                  <div className="modal-nav-group">
                    <button type="button" className="btn btn-ghost" onClick={() => stepModalReel(-1)}>
                      ← Prev Reel
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={() => stepModalReel(1)}>
                      Next Reel →
                    </button>
                  </div>
                )}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <a
                    href={`mailto:elpngbyn@gmail.com?subject=${modalItem.serviceType === 'video' ? 'Video%20Editing' : 'Graphic%20Design'}%20Inquiry`}
                    className="btn btn-pink"
                  >
                    Request Similar Project →
                  </a>
                  <button type="button" className="btn btn-ghost" onClick={() => setModalItem(null)}>
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            className="toast"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            role="status"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
