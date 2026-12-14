# Se préparer à l’avenir de la cryptographie

**CPNV — Module A-32 : Authentification, certificats et SSO (TP02 — Certificats)**  
**Sujet 8** · Réalisé par **Arthur & Ruben** (14.12.2026)

---

## Contenu du projet

- **Présentation Web interactive (Liquid Glass)** : `src/` — Design Dark Futuriste & Liquid Glass optique (`SVG feDisplacementMap` + caustiques irisées), 10 slides ultra-lisibles (5–10 min), avec **Mode Présentateur synchronisé** (`N` ou bouton *2e écran* pour le beamer).
- **Documentation PDF conforme CPNV** : [`docs/TP02_Certificats_Avenir_Cryptographie_Arthur_Ruben.pdf`](docs/TP02_Certificats_Avenir_Cryptographie_Arthur_Ruben.pdf) (police **Segoe UI 12pt**, sans page de garde, sans table des matières, avec synthèse QCM).
- **Vidéo résumé 1 minute (duo voix FR + musique + effets)** : [`public/assets/resume-cryptographie-1min.mp4`](public/assets/resume-cryptographie-1min.mp4) (également intégrée directement sur la dernière slide !).

---

## Lancer en local

```bash
npm install
npm run dev
```

Raccourcis clavier pendant la présentation :
- `→` / `Espace` : Slide suivante
- `←` : Slide précédente
- `N` : Afficher / masquer les **Notes Présentateur** (Arthur & Ruben + chronomètre)
- `F` : Plein écran

---

## Déployer sur GitHub Pages

Le workflow GitHub Actions (`.github/workflows/deploy.yml`) est déjà prêt :

1. Créez un nouveau dépôt sur GitHub (ex. `avenir-cryptographie`).
2. Poussez ce dossier sur la branche `main` :
   ```bash
   git init
   git add .
   git commit -m "Présentation Liquid Glass : Avenir de la cryptographie"
   git branch -M main
   git remote add origin https://github.com/<TON_USER>/avenir-cryptographie.git
   git push -u origin main
   ```
3. Sur GitHub : **Settings → Pages → Source : GitHub Actions**.  
   Votre site sera automatiquement en ligne en ~1 minute !
