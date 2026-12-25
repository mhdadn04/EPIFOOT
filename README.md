# EpiFoot FC — plateforme du club

Site vitrine + espace club (dashboards membre et staff) du club de foot d'EPITECH Bénin.
Cible : https://epifoot.vercel.app

- `docs/CAHIER_DES_CHARGES.md` : cahier des charges (v0.3) et exigences
- `maquette/` : prototype cliquable historique (`cd maquette && python3 -m http.server 8765`, puis http://127.0.0.1:8765)
- `app/`, `components/`, `lib/` : application Next.js (App Router, TypeScript) fonctionnelle — `npm install && npm run dev`

## Fonctionnement

- Connexion par magic link sur adresse `@epitech.eu` uniquement (`/api/auth/request-link`, `/auth/verify`).
- Sans `RESEND_API_KEY`, le lien de connexion est affiché directement sur `/login` (développement local).
- Persistance locale via `node:sqlite` dans `data/epifoot.db` (variable `EPIFOOT_DB_PATH` pour la surcharger), pré-remplie au premier lancement à partir de `lib/data.ts` pour la démo.
- Inscription / désinscription jusqu'à 24 h avant la séance, pointage par QR rotatif (25 s) ou code à 6 chiffres réservé aux inscrits, pointage manuel staff en dernier recours, saisie des buts et passeurs, XP et classement, publications, rôles avec date de fin et passation.
- Vérifications : `npm run typecheck`, `npm run build`.

L'ancien système (Microsoft Forms + Excel + Power Automate) se trouve dans `../EPIFOOT_Microsoft365/`.
