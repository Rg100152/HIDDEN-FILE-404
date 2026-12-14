# 🕵️ HIDDEN FILE 404 — Mystery Puzzle Game

<p align="center">
  <img src="banner.png" alt="HIDDEN FILE 404 Banner" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/levels-100-00ff66?style=for-the-badge" alt="100 levels">
  <img src="https://img.shields.io/badge/theme-dark%20web-080c0a?style=for-the-badge" alt="dark web">
  <img src="https://img.shields.io/badge/backend-Flask-00ff66?style=for-the-badge" alt="Flask">
  <img src="https://img.shields.io/badge/frontend-HTML%2FCSS%2FJS-00ff66?style=for-the-badge" alt="frontend">
  <img src="https://img.shields.io/github/license/Rg100152/HIDDEN-FILE-404?style=for-the-badge" alt="license">
</p>

<p align="center">
  <b>A dark-web themed, browser-based mystery puzzle game with 100 levels.</b><br>
  UV flashlight · Brightness reveal · Zoom lens · Jigsaw · Tile puzzles
</p>

---

## 📸 Preview

<p align="center">
  <img src="screenshot.png" alt="Game screenshot" width="90%">
</p>

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎮 100 Levels | From easy desk puzzles to master-level decryption |
| 🔦 UV Flashlight | Move your mouse to reveal hidden cipher text |
| 📺 Brightness Reveal | Boost dark CCTV footage to uncover clues |
| 🔍 Zoom Lens | Magnify micro-clues on evidence photos |
| 🧩 Jigsaw Mode | Reassemble torn evidence photos |
| 🧱 Tile Mode | Remove cover tiles to reveal secrets |
| 💾 Progress Save | Auto-saved in `localStorage` |
| 🔊 Sound | Web Audio API beeps (no external files) |
| 🐍 Python Backend | Flask server with REST API |
| 📱 Responsive | Works on desktop and mobile |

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

> Deployed via GitHub Pages (static mode):  
> **https://rg100152.github.io/HIDDEN-FILE-404/**

---

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Python 3, Flask
- **Images:** Downloaded via `duckduckgo_search` + Pillow fallback
- **Progress:** `localStorage`

---

## 📄 License

MIT — free to use, modify, and share.

---

<p align="center">
  Made with 🕵️ by <a href="https://github.com/Rg100152">Rg100152</a>
</p>
