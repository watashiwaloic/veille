#!/usr/bin/env python3
"""Recrée les PNG (icônes et médailles) depuis les fichiers images.b64.part*.json."""
import base64
import json
from pathlib import Path

root = Path(__file__).resolve().parent
parts = sorted(root.glob("images.b64.part*.json"))
if not parts:
    raise SystemExit("Aucun images.b64.part*.json dans ce dossier.")

count = 0
for part in parts:
    data = json.loads(part.read_text(encoding="utf-8"))
    for rel, b64 in data.items():
        dest = root / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(base64.b64decode(b64))
        count += 1

print(f"{count} images restaurées. Tu peux charger ce dossier dans chrome://extensions/.")
