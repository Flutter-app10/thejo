'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import styles from './VideoIntro.module.css';

// Lazy-load Three.js layer to avoid SSR issues
const CinematicLayer = dynamic(() => import('./CinematicLayer'), { ssr: false });

// ── Icons (inline SVG for zero-dependency) ────────────────
const PlayIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5.14v14l11-7-11-7z" />
  </svg>
);

const PauseIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
  </svg>
);

const VolumeOnIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M11 5L6 9H2v6h4l5 4V5z" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
);

const VolumeOffIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M11 5L6 9H2v6h4l5 4V5z" />
    <line x1="23" y1="9" x2="17" y2="15" />
    <line x1="17" y1="9" x2="23" y2="15" />
  </svg>
);

// ── Component ──────────────────────────────────────────────
export default function VideoIntro({
  videoSrc = '/video/thejo.mp4',
  firstName = 'Thejo',
  lastName = 'Nathan',
  tagline = 'Creative Developer & Visual Engineer',
  role = (
    <>
      Crafting <span className={styles.roleAccent}>cinematic digital experiences</span>
      {' '}through code, motion, and immersive storytelling.
    </>
  ),
  nextSectionId = 'about',
}) {
  const fgRef      = useRef(null);
  const bgRef      = useRef(null);
  const contentRef = useRef(null);
  const tagRef     = useRef(null);
  const fn1Ref     = useRef(null);
  const fn2Ref     = useRef(null);
  const roleRef    = useRef(null);
  const ctrlRef    = useRef(null);
  const scrollRef  = useRef(null);

  const [playing, setPlaying]       = useState(true);
  const [muted, setMuted]           = useState(true);
  const [loaded, setLoaded]         = useState(false);
  const [hintVisible, setHintVisible] = useState(true);

  // ── Video load ──────────────────────────────────────────
  useEffect(() => {
    const v = fgRef.current;
    if (!v) return;
    const onLoaded = () => setLoaded(true);
    v.addEventListener('loadeddata', onLoaded);
    if (v.readyState >= 2) setLoaded(true);
    return () => v.removeEventListener('loadeddata', onLoaded);
  }, []);

  // ── Hide sound hint after 4 s ───────────────────────────
  useEffect(() => {
    const t = setTimeout(() => setHintVisible(false), 4200);
    return () => clearTimeout(t);
  }, []);

  // ── GSAP entrance animations ────────────────────────────
  useEffect(() => {
    let gsap;
    const animate = async () => {
      const mod = await import('gsap');
      gsap = mod.gsap ?? mod.default;
      const tl = gsap.timeline({ delay: 0.3 });

      // Content block
      tl.to(contentRef.current, {
        opacity: 1, y: 0,
        duration: 0.1, // just flip display
      }, 0);

      // Tagline
      tl.to(tagRef.current, {
        opacity: 1, y: 0,
        duration: 1.1,
        ease: 'power3.out',
      }, 0.45);

      // First name
      tl.to(fn1Ref.current, {
        opacity: 1, y: 0,
        duration: 1.2,
        ease: 'power4.out',
      }, 0.65);

      // Last name
      tl.to(fn2Ref.current, {
        opacity: 1, y: 0,
        duration: 1.2,
        ease: 'power4.out',
      }, 0.82);

      // Role
      tl.to(roleRef.current, {
        opacity: 1, y: 0,
        duration: 1.0,
        ease: 'power3.out',
      }, 1.0);

      // Controls
      tl.to(ctrlRef.current, {
        opacity: 1, y: 0,
        duration: 0.9,
        ease: 'power3.out',
      }, 1.2);

      // Scroll indicator
      tl.to(scrollRef.current, {
        opacity: 0.55,
        duration: 0.9,
        ease: 'power3.out',
      }, 1.5);
    };

    animate();
  }, []);

  // ── Controls ─────────────────────────────────────────────
  const togglePlay = useCallback(() => {
    const v = fgRef.current;
    const b = bgRef.current;
    if (!v) return;
    if (v.paused) {
      v.play(); b?.play();
      setPlaying(true);
    } else {
      v.pause(); b?.pause();
      setPlaying(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const v = fgRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) setHintVisible(false);
  }, []);

  const scrollToNext = useCallback(() => {
    const next = document.getElementById(nextSectionId);
    if (next) {
      next.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
    }
  }, [nextSectionId]);

  return (
    <>
      <section className={`${styles.hero} ${styles.entering}`} aria-label="Portfolio hero">

        {/* ── Ambient background video ── */}
        <video
          ref={bgRef}
          className={styles.bgVideo}
          src={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          tabIndex={-1}
          aria-hidden="true"
        />

        {/* ── Foreground video ── */}
        <video
          ref={fgRef}
          className={`${styles.fgVideo} ${loaded ? styles.loaded : ''}`}
          src={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          tabIndex={-1}
          aria-hidden="true"
        />

        {/* ── Gradient overlays ── */}
        <div className={styles.gradientTop}    aria-hidden="true" />
        <div className={styles.gradientBottom} aria-hidden="true" />
        <div className={styles.gradientLeft}   aria-hidden="true" />
        <div className={styles.vignette}       aria-hidden="true" />

        {/* ── Three.js cinematic particles ── */}
        <CinematicLayer />

        {/* ── Portfolio content ── */}
        <div ref={contentRef} className={styles.content}>
          <p ref={tagRef} className={styles.tagline}>{tagline}</p>

          <div className={styles.nameBlock}>
            <span ref={fn1Ref} className={styles.firstName}>{firstName}</span>
            <span ref={fn2Ref} className={styles.lastName}>{lastName}</span>
          </div>

          <p ref={roleRef} className={styles.role}>{role}</p>
        </div>

        {/* ── Glassmorphism controls ── */}
        <div ref={ctrlRef} className={styles.controls}>
          <button
            className={styles.glassBtn}
            onClick={togglePlay}
            aria-label={playing ? 'Pause video' : 'Play video'}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>

          <button
            className={styles.glassBtn}
            onClick={toggleMute}
            aria-label={muted ? 'Unmute video' : 'Mute video'}
          >
            {muted ? <VolumeOffIcon /> : <VolumeOnIcon />}
          </button>
        </div>

        {/* ── Sound hint ── */}
        <div
          className={`${styles.soundHint} ${!hintVisible ? styles.hidden : ''}`}
          aria-live="polite"
          aria-label="Tap for sound"
        >
          <span className={styles.soundDot} aria-hidden="true" />
          Tap for sound
        </div>

        {/* ── Scroll indicator ── */}
        <button
          ref={scrollRef}
          className={styles.scrollIndicator}
          onClick={scrollToNext}
          aria-label="Scroll to next section"
        >
          <span className={styles.scrollLabel}>Scroll</span>
          <span className={styles.scrollLine} aria-hidden="true" />
        </button>

      </section>

      {/* ── Next section target ── */}
      <section id={nextSectionId} className={styles.nextSection}>
        next section
      </section>
    </>
  );
}
