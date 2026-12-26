# Veille

Mode sombre pensé pour les yeux. L'extension ne retourne pas les couleurs : elle remplace les fonds clairs par une palette prévue pour les yeux, et elle laisse les photos tranquilles.

- Fond jamais noir pur
- Texte ivoire, pas blanc pur
- Thème **Nuit chaude** par défaut
- Actif dès l'installation

## Partager / installer depuis ce dépôt

Les images (icônes, médailles) sont dans `images.b64.part*.json`. GitHub les reçoit en texte, il faut les remettre en PNG une fois.

1. Télécharge le dépôt : bouton vert **Code** → **Download ZIP**, puis décompresse.
2. Dans le dossier, lance :

```bash
python3 restore_images.py
```

3. Ouvre `chrome://extensions/`
4. Active le **mode développeur**
5. **Charger l'extension non empaquetée** et choisis ce dossier (celui qui contient `manifest.json`)
6. Recharge les pages déjà ouvertes (F5)

## Mettre à jour

Remplace le dossier, relance `python3 restore_images.py`, puis clique **Recharger** sur la carte de l'extension.
