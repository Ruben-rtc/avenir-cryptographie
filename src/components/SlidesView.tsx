import React from 'react';
import {
  ShieldCheck,
  Lock,
  KeyRound,
  Cpu,
  AlertTriangle,
  Database,
  Clock,
  Layers,
  RefreshCw,
  FileText,
  Play,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Download,
} from 'lucide-react';
import { LiquidGlass } from './LiquidGlass';
import { HolographicEmblem, HolographicHybridRings, QuantumLatticeArt } from './SlideArtworks';

interface SlidesViewProps {
  currentSlide: number;
  onStartPresentation: () => void;
}

export const SlidesView: React.FC<SlidesViewProps> = ({ currentSlide, onStartPresentation }) => {
  switch (currentSlide) {
    /* =====================================================================
       SLIDE 1 — HERO TITLE (Arthur & Ruben)
       ===================================================================== */
    case 0:
      return (
        <section className="slide slide-hero">
          <div className="hero-content">
            <div className="eyebrow-row">
              <LiquidGlass radius={999} displacement={14} blur={12} glow="iridescent" className="pill-badge">
                <Sparkles size={18} />
                <span>CPNV · Module A-32 · TP02 Certificats</span>
              </LiquidGlass>
            </div>

            <h1 className="hero-title">
              Se préparer à l’avenir
              <span className="gradient-prism"> de la cryptographie</span>
            </h1>

            <p className="hero-lead">
              Menace quantique, certificats hybrides &amp; crypto-agilité
            </p>

            <div className="hero-actions">
              <LiquidGlass
                radius={999}
                displacement={20}
                blur={16}
                glow="iridescent"
                className="cta-capsule"
                onClick={onStartPresentation}
              >
                <span>Commencer la présentation</span>
                <span className="cta-circle">
                  <ArrowRight size={22} />
                </span>
              </LiquidGlass>

              <LiquidGlass radius={999} displacement={14} blur={12} glow="blue" className="duo-capsule">
                <span className="speaker-dot dot-arthur" />
                <span>Arthur</span>
                <span className="sep">·</span>
                <span className="speaker-dot dot-ruben" />
                <span>Ruben</span>
              </LiquidGlass>
            </div>
          </div>
        </section>
      );

    /* =====================================================================
       SLIDE 2 — PARTIE 1 (ARTHUR) : NOS CERTIFICATS AUJOURD'HUI
       ===================================================================== */
    case 1:
      return (
        <section className="slide">
          <header className="slide-header">
            <span className="part-tag tag-arthur">PARTIE 1 · ARTHUR</span>
            <h2 className="slide-title">
              Aujourd’hui, tout repose sur <span className="gradient-prism">RSA &amp; ECC</span>
            </h2>
          </header>

          <div className="cards-grid cols-3">
            <LiquidGlass radius={30} displacement={22} blur={16} glow="blue" className="feature-card">
              <div className="icon-orb orb-blue">
                <ShieldCheck size={34} />
              </div>
              <h3>Certificats X.509</h3>
              <p>Prouvent l’identité d’un site web, d’un serveur ou d’une entreprise.</p>
            </LiquidGlass>

            <LiquidGlass radius={30} displacement={22} blur={16} glow="violet" className="feature-card">
              <div className="icon-orb orb-violet">
                <Lock size={34} />
              </div>
              <h3>HTTPS / TLS</h3>
              <p>Chiffre chaque connexion grâce à l’échange de clés asymétrique.</p>
            </LiquidGlass>

            <LiquidGlass radius={30} displacement={22} blur={16} glow="peach" className="feature-card">
              <div className="icon-orb orb-peach">
                <KeyRound size={34} />
              </div>
              <h3>SSO &amp; Signatures</h3>
              <p>Valide nos connexions uniques et l’authenticité des fichiers signés.</p>
            </LiquidGlass>
          </div>

          <LiquidGlass radius={24} displacement={16} blur={14} glow="iridescent" className="bottom-banner">
            <span className="banner-label">LE PRINCIPE</span>
            <span className="banner-text">
              Sûr aujourd’hui car casser ces maths prendrait <strong>des millions d’années</strong> à un PC classique.
            </span>
          </LiquidGlass>
        </section>
      );

    /* =====================================================================
       SLIDE 3 — PARTIE 1 (ARTHUR) : SHOR VS GROVER
       ===================================================================== */
    case 2:
      return (
        <section className="slide">
          <header className="slide-header">
            <span className="part-tag tag-arthur">PARTIE 1 · ARTHUR</span>
            <h2 className="slide-title">
              Le choc quantique : <span className="gradient-prism">Shor vs Grover</span>
            </h2>
          </header>

          <div className="cards-grid cols-2">
            <LiquidGlass radius={32} displacement={24} blur={16} glow="peach" className="compare-card card-danger">
              <div className="compare-top">
                <span className="status-pill pill-danger">
                  <XCircle size={20} /> MENACE CRITIQUE
                </span>
                <Cpu size={32} className="muted-icon" />
              </div>
              <h3>Algorithme de Shor</h3>
              <p className="big-stat">Casse l’asymétrique</p>
              <ul className="clean-list">
                <li><strong>RSA, ECDSA &amp; Diffie-Hellman</strong> deviennent obsolètes</li>
                <li>Certificats X.509 <strong>falsifiables</strong></li>
                <li>Sessions TLS classiques <strong>déchiffrables</strong></li>
              </ul>
            </LiquidGlass>

            <LiquidGlass radius={32} displacement={24} blur={16} glow="blue" className="compare-card card-safe">
              <div className="compare-top">
                <span className="status-pill pill-ok">
                  <CheckCircle2 size={20} /> IMPACT MAÎTRISÉ
                </span>
                <Lock size={32} className="muted-icon" />
              </div>
              <h3>Algorithme de Grover</h3>
              <p className="big-stat">Affaiblit le symétrique</p>
              <ul className="clean-list">
                <li>Divise la force effective des clés par <strong>2</strong></li>
                <li>Parade simple : <strong>doubler la taille des clés</strong></li>
                <li>Utiliser <strong>AES-256</strong> &amp; <strong>SHA-384 / 512</strong></li>
              </ul>
            </LiquidGlass>
          </div>
        </section>
      );

    /* =====================================================================
       SLIDE 4 — PARTIE 1 (ARTHUR) : HNDL (INSPIRED DIRECTLY BY MOODBOARD!)
       ===================================================================== */
    case 3:
      return (
        <section className="slide slide-editorial">
          <header className="slide-header center-header">
            <span className="part-tag tag-arthur">PARTIE 1 · ARTHUR · MENACE DÉJÀ ACTIVE</span>
          </header>

          <div className="editorial-hero-type">
            <div className="ed-line">COLLECTER</div>
            <div className="ed-strike-wrap">
              <span className="ed-strike">PLUS TARD</span>
            </div>
            <div className="ed-line gradient-prism">MAINTENANT</div>
            <div className="ed-sub">DÉCHIFFRER DEMAIN</div>
          </div>

          <div className="hndl-flow">
            <LiquidGlass radius={24} displacement={18} blur={14} glow="blue" className="flow-step">
              <Database size={26} />
              <div>
                <strong>1. Interception</strong>
                <span>Données chiffrées capturées aujourd’hui</span>
              </div>
            </LiquidGlass>

            <ArrowRight size={28} className="flow-arrow" />

            <LiquidGlass radius={24} displacement={18} blur={14} glow="violet" className="flow-step">
              <Clock size={26} />
              <div>
                <strong>2. Stockage</strong>
                <span>Conservées jusqu’au « Jour Q »</span>
              </div>
            </LiquidGlass>

            <ArrowRight size={28} className="flow-arrow" />

            <LiquidGlass radius={24} displacement={18} blur={14} glow="peach" className="flow-step">
              <AlertTriangle size={26} />
              <div>
                <strong>3. Déchiffrement</strong>
                <span>Lecture des secrets sensibles</span>
              </div>
            </LiquidGlass>
          </div>
        </section>
      );

    /* =====================================================================
       SLIDE 5 — PARTIE 1 (ARTHUR) : POURQUOI AGIR AVANT LE JOUR Q ?
       ===================================================================== */
    case 4:
      return (
        <section className="slide">
          <header className="slide-header">
            <span className="part-tag tag-arthur">PARTIE 1 · ARTHUR</span>
            <h2 className="slide-title">
              Pourquoi agir <span className="gradient-prism">avant le « Jour Q » ?</span>
            </h2>
          </header>

          <div className="split-layout">
            <div className="stack-cards">
              <LiquidGlass radius={28} displacement={20} blur={15} glow="peach" className="metric-card">
                <div className="metric-value">15–30 ans</div>
                <div className="metric-copy">
                  <h3>Durée de vie des secrets</h3>
                  <p>Dossiers médicaux, banques, secrets d’État et d’entreprise.</p>
                </div>
              </LiquidGlass>

              <LiquidGlass radius={28} displacement={20} blur={15} glow="violet" className="metric-card">
                <div className="metric-value">5–10 ans</div>
                <div className="metric-copy">
                  <h3>Temps de migration mondiale</h3>
                  <p>Remplacer des milliards de certificats, serveurs et objets connectés.</p>
                </div>
              </LiquidGlass>
            </div>

            <LiquidGlass radius={34} displacement={24} blur={18} glow="iridescent" className="equation-card">
              <span className="banner-label">THÉORÈME DE MOSCA</span>
              <div className="mosca-formula">
                <span className="m-chip">Durée du secret</span>
                <span className="m-op">+</span>
                <span className="m-chip">Temps de migration</span>
                <span className="m-op">&gt;</span>
                <span className="m-chip m-alert">Arrivée du Quantique</span>
              </div>
              <p className="mosca-result">
                Il faut préparer la transition <strong>dès maintenant</strong>.
              </p>
            </LiquidGlass>
          </div>
        </section>
      );

    /* =====================================================================
       SLIDE 6 — PARTIE 2 (RUBEN) : LA PQC & STANDARDS NIST
       ===================================================================== */
    case 5:
      return (
        <section className="slide">
          <header className="slide-header">
            <span className="part-tag tag-ruben">PARTIE 2 · RUBEN</span>
            <h2 className="slide-title">
              La solution : la <span className="gradient-prism">Post-Quantique (PQC)</span>
            </h2>
          </header>

          <div className="pqc-layout">
            <div className="cards-grid cols-3 pqc-cards">
              <LiquidGlass radius={28} displacement={22} blur={15} glow="blue" className="nist-card">
                <span className="fips-badge">FIPS 203</span>
                <h3>ML-KEM</h3>
                <p className="nist-sub">ex-CRYSTALS-Kyber</p>
                <p className="nist-role">Échange de clés (TLS, VPN)</p>
                <span className="nist-tag">+ Secours : HQC (2025)</span>
              </LiquidGlass>

              <LiquidGlass radius={28} displacement={22} blur={15} glow="violet" className="nist-card">
                <span className="fips-badge">FIPS 204</span>
                <h3>ML-DSA</h3>
                <p className="nist-sub">ex-CRYSTALS-Dilithium</p>
                <p className="nist-role">Signatures &amp; Certificats X.509</p>
                <span className="nist-tag">Réseaux euclidiens</span>
              </LiquidGlass>

              <LiquidGlass radius={28} displacement={22} blur={15} glow="peach" className="nist-card">
                <span className="fips-badge">FIPS 205</span>
                <h3>SLH-DSA</h3>
                <p className="nist-sub">ex-SPHINCS+</p>
                <p className="nist-role">Signatures de secours (Hachage)</p>
                <span className="nist-tag">Très conservateur</span>
              </LiquidGlass>
            </div>

            <LiquidGlass radius={24} displacement={16} blur={14} glow="iridescent" className="bottom-banner pqc-banner">
              <div className="pqc-mini-art">
                <QuantumLatticeArt />
              </div>
              <div className="pqc-banner-copy">
                <span className="banner-label">À RETENIR (PQC ≠ QKD)</span>
                <span className="banner-text">
                  La <strong>PQC</strong> tourne sur nos ordinateurs <strong>classiques</strong> actuels — sans matériel quantique !
                </span>
              </div>
            </LiquidGlass>
          </div>
        </section>
      );

    /* =====================================================================
       SLIDE 7 — PARTIE 2 (RUBEN) : CERTIFICATS HYBRIDES & IMPACT TAILLE
       ===================================================================== */
    case 6:
      return (
        <section className="slide">
          <header className="slide-header">
            <span className="part-tag tag-ruben">PARTIE 2 · RUBEN</span>
            <h2 className="slide-title">
              Certificats X.509 : <span className="gradient-prism">le mode hybride</span>
            </h2>
          </header>

          <div className="split-layout hybrid-layout">
            <LiquidGlass radius={32} displacement={24} blur={16} glow="iridescent" className="visual-glass-card">
              <HolographicHybridRings />
              <p className="visual-caption">
                Recommandé par l’<strong>ANSSI</strong> &amp; le <strong>BSI</strong> : si l’un faiblit, l’autre protège toujours.
              </p>
            </LiquidGlass>

            <div className="stack-cards">
              <LiquidGlass radius={28} displacement={20} blur={15} glow="blue" className="info-card">
                <div className="info-head">
                  <Layers size={26} />
                  <h3>Déjà actif en TLS 1.3</h3>
                </div>
                <p>
                  <strong>X25519MLKEM768</strong> est déjà utilisé aujourd’hui par Chrome et Cloudflare.
                </p>
              </LiquidGlass>

              <LiquidGlass radius={28} displacement={20} blur={15} glow="peach" className="info-card">
                <div className="info-head">
                  <AlertTriangle size={26} />
                  <h3>Défi : taille des signatures</h3>
                </div>
                <div className="size-bars">
                  <div className="bar-row">
                    <span>ECDSA</span>
                    <div className="bar-track"><div className="bar-fill fill-small" /></div>
                    <strong>64 o</strong>
                  </div>
                  <div className="bar-row">
                    <span>ML-DSA</span>
                    <div className="bar-track"><div className="bar-fill fill-large" /></div>
                    <strong>2 420 o</strong>
                  </div>
                </div>
                <p className="bar-note">Impact sur les pare-feux et les <em>handshakes</em> TLS.</p>
              </LiquidGlass>
            </div>
          </div>
        </section>
      );

    /* =====================================================================
       SLIDE 8 — PARTIE 2 (RUBEN) : CRYPTO-AGILITÉ
       ===================================================================== */
    case 7:
      return (
        <section className="slide">
          <header className="slide-header">
            <span className="part-tag tag-ruben">PARTIE 2 · RUBEN</span>
            <h2 className="slide-title">
              La vraie clé : la <span className="gradient-prism">Crypto-Agilité</span>
            </h2>
          </header>

          <div className="agility-top">
            <LiquidGlass radius={26} displacement={18} blur={15} glow="iridescent" className="agility-def">
              <div className="agility-emblem-wrap">
                <HolographicEmblem />
              </div>
              <div>
                <span className="banner-label">DÉFINITION</span>
                <p className="agility-lead">
                  Pouvoir <strong>changer d’algorithme ou de certificat</strong> rapidement, sans réécrire ses applications ni couper le service.
                </p>
              </div>
            </LiquidGlass>
          </div>

          <div className="cards-grid cols-4">
            <LiquidGlass radius={26} displacement={18} blur={14} glow="blue" className="step-card">
              <span className="step-num">01</span>
              <h3>Inventaire</h3>
              <p>Cartographier tous ses certificats (<strong>CBOM</strong>).</p>
            </LiquidGlass>

            <LiquidGlass radius={26} displacement={18} blur={14} glow="violet" className="step-card">
              <span className="step-num">02</span>
              <h3>Prioriser</h3>
              <p>Protéger d’abord les données longue durée.</p>
            </LiquidGlass>

            <LiquidGlass radius={26} displacement={18} blur={14} glow="peach" className="step-card">
              <span className="step-num">03</span>
              <h3>Hybride</h3>
              <p>Activer TLS 1.3 hybride et tester la PKI.</p>
            </LiquidGlass>

            <LiquidGlass radius={26} displacement={18} blur={14} glow="iridescent" className="step-card">
              <span className="step-num">04</span>
              <h3>Automatiser</h3>
              <p>Renouveler automatiquement via <strong>ACME</strong>.</p>
            </LiquidGlass>
          </div>
        </section>
      );

    /* =====================================================================
       SLIDE 9 — PARTIE 2 (RUBEN) : CALENDRIER OFFICIEL 2025 -> 2035
       ===================================================================== */
    case 8:
      return (
        <section className="slide">
          <header className="slide-header">
            <span className="part-tag tag-ruben">PARTIE 2 · RUBEN</span>
            <h2 className="slide-title">
              Feuille de route officielle <span className="gradient-prism">2025 → 2035</span>
            </h2>
          </header>

          <div className="timeline-track">
            <LiquidGlass radius={30} displacement={22} blur={16} glow="blue" className="tl-card">
              <span className="tl-year">2024 – 2026</span>
              <h3>Standardisation</h3>
              <ul className="clean-list">
                <li>Standards <strong>FIPS 203, 204, 205</strong></li>
                <li>Ajout de <strong>HQC</strong> (2025)</li>
                <li>TLS hybride &amp; inventaires CBOM</li>
              </ul>
            </LiquidGlass>

            <div className="tl-connector" aria-hidden="true">
              <ArrowRight size={30} />
            </div>

            <LiquidGlass radius={30} displacement={22} blur={16} glow="violet" className="tl-card">
              <span className="tl-year">2030</span>
              <h3>Dépréciation</h3>
              <ul className="clean-list">
                <li><strong>NIST IR 8547</strong> : fin des nouveaux déploiements RSA &amp; ECC</li>
                <li>Migration prioritaire des systèmes sensibles (ANSSI / BSI)</li>
              </ul>
            </LiquidGlass>

            <div className="tl-connector" aria-hidden="true">
              <ArrowRight size={30} />
            </div>

            <LiquidGlass radius={30} displacement={22} blur={16} glow="peach" className="tl-card">
              <span className="tl-year">2035</span>
              <h3>Interdiction</h3>
              <ul className="clean-list">
                <li><strong>Interdiction totale</strong> de RSA, ECDSA et Diffie-Hellman</li>
                <li>Infrastructure 100 % post-quantique</li>
              </ul>
            </LiquidGlass>
          </div>
        </section>
      );

    /* =====================================================================
       SLIDE 10 — CONCLUSION + VIDÉO RÉSUMÉ 1 MIN + PDF
       ===================================================================== */
    case 9:
    default:
      return (
        <section className="slide">
          <header className="slide-header">
            <span className="part-tag tag-duo">CONCLUSION · ARTHUR &amp; RUBEN</span>
            <h2 className="slide-title">
              Tout retenir <span className="gradient-prism">en 1 minute</span>
            </h2>
          </header>

          <div className="final-layout">
            <LiquidGlass radius={30} displacement={20} blur={16} glow="iridescent" className="video-card">
              <div className="video-header">
                <Play size={20} />
                <span>Vidéo résumé · 1 min · Duo voix FR</span>
              </div>
              <video
                className="recap-video"
                controls
                preload="metadata"
                poster="./assets/hero-shield.jpg"
                src="./assets/resume-cryptographie-1min.mp4"
              >
                Votre navigateur ne supporte pas la lecture vidéo MP4.
              </video>
            </LiquidGlass>

            <div className="final-right">
              <LiquidGlass radius={26} displacement={18} blur={14} glow="blue" className="recap-pill">
                <CheckCircle2 size={26} className="recap-ico" />
                <div>
                  <strong>Shor casse RSA/ECC</strong>
                  <span>Grover → AES-256 &amp; SHA-384+</span>
                </div>
              </LiquidGlass>

              <LiquidGlass radius={26} displacement={18} blur={14} glow="violet" className="recap-pill">
                <ShieldCheck size={26} className="recap-ico" />
                <div>
                  <strong>PQC + Certificats Hybrides</strong>
                  <span>ML-KEM · ML-DSA · SLH-DSA · HQC</span>
                </div>
              </LiquidGlass>

              <LiquidGlass radius={26} displacement={18} blur={14} glow="peach" className="recap-pill">
                <RefreshCw size={26} className="recap-ico" />
                <div>
                  <strong>Crypto-Agilité dès maintenant</strong>
                  <span>Objectif 2030 / 2035 · Automatisation ACME</span>
                </div>
              </LiquidGlass>

              <a
                href="./TP02_Certificats_Avenir_Cryptographie_Arthur_Ruben.pdf"
                download
                className="pdf-link-reset"
              >
                <LiquidGlass radius={999} displacement={16} blur={14} glow="iridescent" className="pdf-download-btn">
                  <FileText size={20} />
                  <span>Télécharger la fiche PDF (QCM)</span>
                  <Download size={18} />
                </LiquidGlass>
              </a>
            </div>
          </div>
        </section>
      );
  }
};
