# HIDDEN FILE 404 — Mystery Puzzle Game

![Banner](banner.png)

A dark-web themed mystery puzzle game. 100 levels. Pure HTML/CSS/JS + Python Flask backend.

![Screenshot](screenshot.png)

## Run

```
pip install --break-system-packages flask
python3 app.py
```

Open (https://rg100152.github.io/HIDDEN-FILE-404/)

## Features

- 100 levels loaded from `levels/manifest.json` and `levels/level-XX/config.json`
- UV flashlight, brightness/contrast, zoom lens, jigsaw, tile puzzles
- Progress saved in localStorage
- Sound via Web Audio API
- Works on `file://` via embedded fallback levels

## Upload to GitHub

```
git remote add origin https://github.com/<username>/<repo>.git
git branch -M main
git push -u origin main
```
