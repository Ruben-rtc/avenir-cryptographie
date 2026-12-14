import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  User,
  X,
} from 'lucide-react';
import { SLIDES_META } from '../data/slidesData';

interface PresenterPanelProps {
  currentSlide: number;
  onSelectSlide: (index: number) => void;
  onClose?: () => void;
  standalone?: boolean;
}

export const PresenterPanel: React.FC<PresenterPanelProps> = ({
  currentSlide,
  onSelectSlide,
  onClose,
  standalone = false,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const meta = SLIDES_META[currentSlide];
  const nextMeta = SLIDES_META[currentSlide + 1];

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  // CPNV oral target: 5–10 minutes
  const timerState =
    seconds < 300 ? 'timer-early' : seconds <= 600 ? 'timer-ideal' : 'timer-over';

  const openSecondWindow = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('presenter', '1');
    window.open(url.toString(), 'crypto-presenter-window', 'width=960,height=740');
  };

  const backToSlides = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('presenter');
    window.location.href = url.toString();
  };

  return (
    <aside className={`presenter-panel ${standalone ? 'presenter-standalone' : ''}`}>
      <div className="presenter-top">
        <div className="presenter-title-group">
          <span className="presenter-kicker">MODE PRÉSENTATEUR · SYNCHRONISÉ</span>
          <h3>
            Slide {meta.id} / {SLIDES_META.length} — {meta.part}
          </h3>
        </div>

        <div className="presenter-top-actions">
          {standalone ? (
            <button
              type="button"
              className="p-btn"
              onClick={backToSlides}
              title="Revenir à l'affichage des slides"
            >
              <span>Afficher les slides</span>
            </button>
          ) : (
            <button
              type="button"
              className="p-btn"
              onClick={openSecondWindow}
              title="Ouvrir dans une 2e fenêtre pour le double écran (beamer)"
            >
              <ExternalLink size={16} />
              <span>2e écran</span>
            </button>
          )}
          {onClose && (
            <button type="button" className="p-btn p-btn-icon" onClick={onClose} aria-label="Fermer">
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Speaker & Timer bar */}
      <div className="presenter-status-row">
        <div
          className={`speaker-chip ${
            meta.speaker === 'Arthur'
              ? 'chip-arthur'
              : meta.speaker === 'Ruben'
              ? 'chip-ruben'
              : 'chip-duo'
          }`}
        >
          <User size={18} />
          <span>À la parole : <strong>{meta.speaker}</strong></span>
        </div>

        <div className={`timer-box ${timerState}`}>
          <Clock size={18} />
          <span className="timer-digits">{formattedTime}</span>
          <span className="timer-target">/ 05–10 min</span>
          <button type="button" className="p-mini-btn" onClick={() => setRunning((r) => !r)}>
            {running ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button
            type="button"
            className="p-mini-btn"
            onClick={() => {
              setRunning(false);
              setSeconds(0);
            }}
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Oral script */}
      <div className="presenter-body">
        <div className="presenter-card">
          <span className="p-label">OBJECTIF DE LA SLIDE (~{meta.durationSec}s)</span>
          <p className="p-takeaway">{meta.keyTakeaway}</p>
        </div>

        <div className="presenter-card script-card">
          <span className="p-label">TEXTE ORAL SUGGÉRÉ</span>
          {meta.script.map((line, idx) => (
            <p key={idx} className="p-script-line">
              {line}
            </p>
          ))}
          {meta.transitionCue && (
            <div className="p-transition">➡ {meta.transitionCue}</div>
          )}
        </div>

        {nextMeta && (
          <div className="presenter-card next-preview">
            <span className="p-label">SLIDE SUIVANTE</span>
            <p>
              <strong>
                {nextMeta.id}. {nextMeta.title}
              </strong>{' '}
              — <em>{nextMeta.speaker}</em>
            </p>
          </div>
        )}
      </div>

      {/* Quick navigation */}
      <div className="presenter-footer">
        <button
          type="button"
          className="p-nav-btn"
          disabled={currentSlide === 0}
          onClick={() => onSelectSlide(Math.max(0, currentSlide - 1))}
        >
          <ChevronLeft size={18} /> Précédente
        </button>

        <div className="p-dots">
          {SLIDES_META.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectSlide(idx)}
              className={`p-dot ${idx === currentSlide ? 'active' : ''} ${
                s.speaker === 'Arthur' ? 'd-arthur' : s.speaker === 'Ruben' ? 'd-ruben' : 'd-duo'
              }`}
              title={`Slide ${s.id} (${s.speaker})`}
            />
          ))}
        </div>

        <button
          type="button"
          className="p-nav-btn"
          disabled={currentSlide === SLIDES_META.length - 1}
          onClick={() => onSelectSlide(Math.min(SLIDES_META.length - 1, currentSlide + 1))}
        >
          Suivante <ChevronRight size={18} />
        </button>
      </div>
    </aside>
  );
};
