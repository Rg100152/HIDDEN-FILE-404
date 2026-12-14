#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
HIDDEN FILE 404 — Flask Web Server (Python backend)

Install:
    pip install --break-system-packages flask

Run:
    python3 app.py
Then open http://127.0.0.1:5000
"""

import json
import os
from flask import Flask, jsonify, send_from_directory, abort

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
LEVELS_DIR = os.path.join(BASE_DIR, "levels")

app = Flask(__name__, static_folder=BASE_DIR, static_url_path="")


@app.route("/")
def index():
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/api/levels")
def api_levels():
    manifest_path = os.path.join(LEVELS_DIR, "manifest.json")
    if not os.path.exists(manifest_path):
        abort(404)
    with open(manifest_path, encoding="utf-8") as f:
        data = json.load(f)
    return jsonify(data)


@app.route("/api/level/<level_id>")
def api_level(level_id):
    # level_id like "level-01" or "1"
    if level_id.isdigit():
        level_id = f"level-{int(level_id):02d}"
    config_path = os.path.join(LEVELS_DIR, level_id, "config.json")
    if not os.path.exists(config_path):
        abort(404)
    with open(config_path, encoding="utf-8") as f:
        data = json.load(f)
    data["id"] = level_id
    return jsonify(data)


@app.route("/api/check", methods=["POST"])
def api_check():
    from flask import request
    body = request.get_json(silent=True) or {}
    level_id = body.get("level_id")
    answer = body.get("answer", "")
    if not level_id:
        return jsonify({"ok": False, "error": "missing level_id"}), 400
    if level_id.isdigit():
        level_id = f"level-{int(level_id):02d}"
    config_path = os.path.join(LEVELS_DIR, level_id, "config.json")
    if not os.path.exists(config_path):
        return jsonify({"ok": False, "error": "level not found"}), 404
    with open(config_path, encoding="utf-8") as f:
        cfg = json.load(f)
    correct = (cfg.get("answer") or "").strip().lower()
    ok = answer.strip().lower() == correct and correct != ""
    return jsonify({"ok": ok})


@app.route("/levels/<path:filepath>")
def serve_level_file(filepath):
    return send_from_directory(LEVELS_DIR, filepath)


@app.route("/<path:filepath>")
def serve_static(filepath):
    full = os.path.join(BASE_DIR, filepath)
    if os.path.isfile(full):
        return send_from_directory(BASE_DIR, filepath)
    abort(404)


if __name__ == "__main__":
    print("HIDDEN FILE 404 server starting on http://127.0.0.1:5000")
    app.run(host="127.0.0.1", port=5000, debug=False)
