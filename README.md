# 🕵️ HIDDEN FILE 404 — Mystery Puzzle Game

> 🔗 **Live Website:** https://rg100152.github.io/HIDDEN-FILE-404/

<p align="center">
  <img src="assets/ui/logo.png" alt="HIDDEN FILE 404 Logo" width="120">
</p>

<p align="center">
  <img src="banner.png" alt="HIDDEN FILE 404 Banner" width="100%">
</p>

<p align="center">
  <a href="https://rg100152.github.io/HIDDEN-FILE-404/">
    <img src="https://img.shields.io/badge/🌐%20LIVE%20WEBSITE-rg100152.github.io%2FHIDDEN--FILE--404-00ff66?style=for-the-badge" alt="Live Website">
  </a>
</p>

<p align="center">
  <a href="https://rg100152.github.io/HIDDEN-FILE-404/">
    <img src="https://img.shields.io/badge/▶%20PLAY%20NOW-Live%20Demo-00ff66?style=for-the-badge&logo=github" alt="Play Now">
  </a>
  <a href="https://github.com/Rg100152/HIDDEN-FILE-404">
    <img src="https://img.shields.io/badge/⭐%20Star-Repository-080c0a?style=for-the-badge&logo=github" alt="Star">
  </a>
  <a href="https://github.com/Rg100152/HIDDEN-FILE-404/fork">
    <img src="https://img.shields.io/badge/🍴%20Fork-Project-6b7c74?style=for-the-badge&logo=github" alt="Fork">
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/levels-100-00ff66?style=flat-square" alt="100 levels">
  <img src="https://img.shields.io/badge/theme-dark%20web-080c0a?style=flat-square" alt="dark web">
  <img src="https://img.shields.io/badge/backend-Flask-00ff66?style=flat-square&logo=python" alt="Flask">
  <img src="https://img.shields.io/badge/frontend-HTML%2FCSS%2FJS-00ff66?style=flat-square&logo=javascript" alt="frontend">
  <img src="https://img.shields.io/github/last-commit/Rg100152/HIDDEN-FILE-404?style=flat-square&color=00ff66" alt="last commit">
  <img src="https://img.shields.io/github/repo-size/Rg100152/HIDDEN-FILE-404?style=flat-square&color=6b7c74" alt="repo size">
</p>

<p align="center">
  <b>🕵️ A dark-web themed, browser-based mystery puzzle game with 100 levels.</b><br>
  <sub>UV flashlight · Brightness reveal · Zoom lens · Jigsaw · Tile puzzles · Python backend</sub>
</p>

---

## 📑 Table of Contents

- [🎮 Play Now](#-play-now)
- [📸 Preview](#-preview)
- [✨ Features](#-features)
- [🚀 Quick Start](#-quick-start)
- [🗂️ Project Structure](#️-project-structure)
- [🔌 API](#-api-flask)
- [🌐 Live Demo](#-live-demo)
- [🛠️ Tech Stack](#️-tech-stack)
- [📄 License](#-license)

---

## 🎮 Play Now

> **Live Demo:** [https://rg100152.github.io/HIDDEN-FILE-404/](https://rg100152.github.io/HIDDEN-FILE-404/)

Click the button above to start investigating. No install required.

---

## 📸 Preview

<p align="center">
  <img src="screenshot.png" alt="Game screenshot" width="92%" style="border:2px solid #00ff66;border-radius:8px;">
</p>

---

## ✨ Features

<table>
<tr>
<td width="50%">

### 🎮 Gameplay
- **100 Levels** — easy to master
- **UV Flashlight** — reveal hidden cipher text
- **Brightness Reveal** — uncover dark CCTV clues
- **Zoom Lens** — magnify micro-evidence
- **Jigsaw Mode** — reassemble torn photos
- **Tile Mode** — remove cover tiles

</td>
<td width="50%">

### ⚙️ System
- **Progress Save** — `localStorage`
- **Sound** — Web Audio API (no files)
- **Python Backend** — Flask REST API
- **Responsive** — desktop + mobile
- **Offline Ready** — fallback levels
- **100% Vanilla** — no frameworks

</td>
</tr>
</table>

---

## 🚀 Quick Start

### Option 1 — Python Flask (recommended)

```bash
pip install --break-system-packages flask
python3 app.py
```

Open: **http://127.0.0.1:5000**

### Option 2 — Static server

```bash
python3 -m http.server 8000
```

Open: **http://localhost:8000**

### Option 3 — Open directly

Double-click `index.html`. Fallback levels load automatically.

---

## 🗂️ Project Structure

```
HIDDEN-FILE-404/
├── index.html
├── style.css
├── script.js
├── app.py               # Flask backend
├── banner.png
├── screenshot.png
├── assets/
│   ├── audio/
│   └── ui/
│       └── logo.png
├── levels/
│   ├── manifest.json    # 100 level index
│   └── level-01..100/
│       ├── config.json
│       └── clue-main.jpg
└── README.md
```

---

## 🔌 API (Flask)

| Endpoint | Method | Description |
|---|---|---|
| `/api/levels` | GET | Returns manifest of all 100 levels |
| `/api/level/<id>` | GET | Returns config for one level |
| `/api/check` | POST | Validates a passcode |

---

## 🌐 Live Demo

> 🟢 **Deployed via GitHub Pages:**  
> **https://rg100152.github.io/HIDDEN-FILE-404/**

All static assets, levels, and images are served directly from the repository.

---

## 🛠️ Tech Stack

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask&logoColor=white" alt="Flask">
  <img src="https://img.shields.io/badge/GitHub%20Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages">
</p>

---

## 📄 License

MIT — free to use, modify, and share.

---

<p align="center">
  Made with 🕵️ by <a href="https://github.com/Rg100152">Rg100152</a><br>
  <sub>⭐ Star this repo if you enjoyed the game!</sub>
</p>
