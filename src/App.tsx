import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  NotebookPen,
  FileText,
} from 'lucide-react';
import { IridescentCanvas } from './components/IridescentCanvas';
import { LiquidGlass } from './components/LiquidGlass';
import { SlidesView } from './components/SlidesView';
import { PresenterPanel } from './components/PresenterPanel';
import { SLIDES_META } from './data/slidesData';

const TOTAL_SLIDES = SLIDES_META.length;
const CHANNEL_NAME = 'crypto-deck-sync-v2';
const STORAGE_KEY = 'crypto-deck-slide-sync';

export const App: React.FC = () => {
  const isStandalonePresenter =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('presenter') === '1';

  const [currentSlide, setCurrentSlide] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    const saved = Number(window.location.hash.replace('#', ''));
    if (!Number.isNaN(saved) && saved >= 1 && saved <= TOTAL_SLIDES) {
      return saved - 1;
    }
    return 0;
  });

  // Never show notes drawer on main projected window by default!
  const [showNotes, setShowNotes] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const slideRef = useRef<number>(currentSlide);
  slideRef.current = currentSlide;

  const goToSlide = useCallback((idx: number, broadcast = true) => {
    const clamped = Math.max(0, Math.min(TOTAL_SLIDES - 1, idx));
    setCurrentSlide(clamped);
    slideRef.current = clamped;
    if (!isStandalonePresenter) {
      window.history.replaceState(null, '', `#${clamped + 1}`);
    }
    if (broadcast) {
      try {
        channelRef.current?.postMessage({ type: 'SLIDE_CHANGE', slide: clamped });
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ slide: clamped, ts: Date.now() }));
      } catch {
        // ignore storage quota/privacy errors
      }
    }
  }, [isStandalonePresenter]);

  // Persistent BroadcastChannel + localStorage fallback for rock-solid 2-screen beamer sync!
  useEffect(() => {
    const ch = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;
    channelRef.current = ch;

    if (ch) {
      ch.onmessage = (ev) => {
        if (ev.data?.type === 'SLIDE_CHANGE' && typeof ev.data.slide === 'number') {
          goToSlide(ev.data.slide, false);
        } else if (ev.data?.type === 'PING_SLIDE' && !isStandalonePresenter) {
          ch.postMessage({ type: 'SLIDE_CHANGE', slide: slideRef.current });
        }
      };
      if (isStandalonePresenter) {
        ch.postMessage({ type: 'PING_SLIDE' });
      }
    }

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY && ev.newValue) {
        try {
          const parsed = JSON.parse(ev.newValue);
          if (typeof parsed.slide === 'number') {
            goToSlide(parsed.slide, false);
          }
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener('storage', onStorage);
      ch?.close();
      channelRef.current = null;
    };
  }, [goToSlide, isStandalonePresenter]);

  useEffect(() => {
    const onHashChange = () => {
      const n = Number(window.location.hash.replace('#', ''));
      if (!Number.isNaN(n) && n >= 1 && n <= TOTAL_SLIDES) {
        goToSlide(n - 1, true);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [goToSlide]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Open Presenter View cleanly in a SEPARATE 2nd window so the beamer screen NEVER shows notes!
  const openPresenterWindow = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('presenter', '1');
    url.hash = `#${slideRef.current + 1}`;
    const popup = window.open(
      url.toString(),
      'crypto-presenter-window',
      'width=1020,height=780,menubar=no,toolbar=no,location=no'
    );
    // Fallback to side drawer ONLY if browser blocked the popup
    if (!popup || popup.closed) {
      setShowNotes((v) => !v);
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'VIDEO' || target.tagName === 'INPUT')) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !isStandalonePresenter)) {
        e.preventDefault();
        goToSlide(slideRef.current + 1, true);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goToSlide(slideRef.current - 1, true);
      } else if (e.key.toLowerCase() === 'n' && !isStandalonePresenter) {
        e.preventDefault();
        if (e.shiftKey) {
          setShowNotes((v) => !v);
        } else {
          openPresenterWindow();
        }
      } else if (e.key.toLowerCase() === 'f' && !isStandalonePresenter) {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key >= '1' && e.key <= '9') {
        goToSlide(Number(e.key) - 1, true);
      } else if (e.key === '0') {
        goToSlide(9, true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToSlide, toggleFullscreen, openPresenterWindow, isStandalonePresenter]);

  if (isStandalonePresenter) {
    return (
      <div className="standalone-presenter-shell">
        <PresenterPanel
          currentSlide={currentSlide}
          onSelectSlide={(idx) => goToSlide(idx, true)}
          standalone
        />
      </div>
    );
  }

  const activeMeta = SLIDES_META[currentSlide];

  return (
    <div className={`deck-shell ${showNotes ? 'with-notes' : ''}`}>
      <IridescentCanvas slideIndex={currentSlide} />

      {/* Hero Nano Banana artwork at shell root so position:fixed never jumps during slide animations */}
      <div className={`hero-bg-wrap ${currentSlide === 0 ? 'hero-bg-visible' : ''}`} aria-hidden="true">
        <img src="./assets/hero-shield.jpg" alt="" className="hero-bg-img" />
        <div className="hero-bg-vignette" />
      </div>

      {/* Subtle Swiss graphic precision chrome */}
      <div className="swiss-frame" aria-hidden="true">
        <span className="swiss-tick tl">+</span>
        <span className="swiss-tick tr">A-32 · TP02</span>
        <span className="swiss-tick bl">CPNV · 14.12.26</span>
        <span className="swiss-tick br">
          {String(currentSlide + 1).padStart(2, '0')} / {String(TOTAL_SLIDES).padStart(2, '0')}
        </span>
      </div>

      {/* Main projected presentation stage — ALWAYS 100% clean slides! */}
      <main className="deck-stage">
        <div key={currentSlide} className="slide-animator">
          <SlidesView
            currentSlide={currentSlide}
            onStartPresentation={() => goToSlide(1, true)}
          />
        </div>
      </main>

      {/* Floating Apple Liquid Glass Control Dock */}
      <nav className="glass-dock-wrap" aria-label="Navigation des slides">
        <LiquidGlass radius={999} displacement={20} blur={16} glow="iridescent" className="glass-dock">
          <button
            type="button"
            className="dock-btn"
            onClick={() => goToSlide(currentSlide - 1, true)}
            disabled={currentSlide === 0}
            aria-label="Slide précédente"
          >
            <ChevronLeft size={22} />
          </button>

          <div className="dock-progress">
            {SLIDES_META.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => goToSlide(idx, true)}
                className={`dock-dot ${idx === currentSlide ? 'active' : ''}`}
                aria-label={`Aller à la slide ${s.id}`}
                title={`${s.id}. ${s.title} (${s.speaker})`}
              />
            ))}
          </div>

          <button
            type="button"
            className="dock-btn"
            onClick={() => goToSlide(currentSlide + 1, true)}
            disabled={currentSlide === TOTAL_SLIDES - 1}
            aria-label="Slide suivante"
          >
            <ChevronRight size={22} />
          </button>

          <span className="dock-divider" aria-hidden="true" />

          <span className="dock-speaker-pill" title="Présentateur actif">
            <span
              className={`speaker-dot ${
                activeMeta.speaker === 'Arthur'
                  ? 'dot-arthur'
                  : activeMeta.speaker === 'Ruben'
                  ? 'dot-ruben'
                  : 'dot-duo'
              }`}
            />
            <span>{activeMeta.speaker}</span>
          </span>

          <button
            type="button"
            className="dock-btn"
            onClick={openPresenterWindow}
            title="Ouvrir le Mode Présentateur sur 2e écran (Touche N)"
          >
            <NotebookPen size={19} />
          </button>

          <a
            href="./TP02_Certificats_Avenir_Cryptographie_Arthur_Ruben.pdf"
            target="_blank"
            rel="noreferrer"
            className="dock-btn"
            title="Ouvrir la documentation PDF (CPNV)"
          >
            <FileText size={19} />
          </a>

          <button
            type="button"
            className="dock-btn"
            onClick={toggleFullscreen}
            title="Plein écran (Touche F)"
          >
            {isFullscreen ? <Minimize2 size={19} /> : <Maximize2 size={19} />}
          </button>
        </LiquidGlass>
      </nav>

      {/* Optional side preview drawer (Shift+N only, or fallback if popups blocked) */}
      {showNotes && (
        <PresenterPanel
          currentSlide={currentSlide}
          onSelectSlide={(idx) => goToSlide(idx, true)}
          onClose={() => setShowNotes(false)}
        />
      )}
    </div>
  );
};

export default App;
