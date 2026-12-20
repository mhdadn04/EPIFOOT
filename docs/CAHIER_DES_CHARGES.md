# Cahier des charges — Plateforme EpiFoot FC

| | |
|---|---|
| Projet | Site vitrine + espace club (dashboards membre et admin) |
| Club | EpiFoot FC — EPITECH Bénin, Cotonou |
| Version | 0.2 (maquette v2 : univers foot, terrain et buts revus) |
| Date | 20/12/2026 |
| Porteur | Mohamed ALASSANE (Président) |
| Équipe technique | Mohamed ALASSANE, Rayann (chargé tech) |
| Adresse cible | https://epifoot.vercel.app |
| Maquette | `maquette/index.html` (prototype cliquable) |

---

## 1. Contexte

Le club gère aujourd'hui ses membres avec Microsoft Forms, un classeur Excel sur OneDrive, des Office Scripts et Power Automate, le tout sur le compte étudiant du président. Ce système recense les membres et les présences, mais :

- le QR de présence est fixe : on peut le photographier et pointer à distance ;
- un membre ne voit ni ses stats, ni l'agenda, et ne peut pas s'inscrire à une séance ;
- annuler ou déplacer une séance n'existe pas ;
- tout disparaît à la suppression du compte étudiant du président.

Le projet remplace ce système par une plateforme web du club, reprise des données existantes comprise. Le design est propre au club : univers football, couleurs du logo EpiFoot.

## 2. Objectifs

1. Donner au club une vitrine publique.
2. Donner à chaque membre un tableau de bord : présences, XP, buts, passes décisives, agenda.
3. Donner au bureau un espace d'administration : séances, présence par QR, buteurs, membres, publications.
4. Rendre la présence fiable : QR qui change toutes les 25 s, réservé aux inscrits.
5. Rappeler aux inscrits la séance 30 min avant.
6. Survivre aux changements de bureau : au moins deux admins, rôles transférables, documentation de passation.
7. **Coût nul** : aucun achat, aucun abonnement.

## 3. Acteurs et rôles

| Rôle | Titulaire actuel | Accès |
|---|---|---|
| Visiteur | Tout le monde | Vitrine uniquement |
| Membre permanent | Tout inscrit au club | Son tableau de bord, planning, inscriptions, pointage, classement, ses stats |
| Chargé de communication | Godsave ABALLO | Membre + publications (actus, affiches) sur la vitrine. Le reste de son travail (réseaux, groupes de discussion) se fait hors plateforme |
| Chargé tech | Rayann | Accès admin **temporaire** jusqu'au 28/02/2027 (fin du projet), puis membre |
| Vice-président | Tehronne TIGRI | Tout, comme le président |
| Président | Mohamed ALASSANE | Tout, y compris l'attribution des rôles |

Règles :
- Un utilisateur a un rôle à la fois. Le rôle par défaut est « membre ».
- Une attribution de rôle peut avoir une date d'expiration. À cette date, le compte repasse automatiquement en membre.
- Seuls le président et le VP attribuent les rôles. Il doit toujours rester au moins un président actif.

## 4. Périmètre fonctionnel

### 4.1 Vitrine (public)
- Accueil : présentation, chiffres clés (membres, séances jouées, buts), prochaines séances, bureau, actus, tenue obligatoire, bouton « Rejoindre ».
- Les actus sont gérées depuis l'espace « Publications ».
- Les chiffres et les séances viennent des données réelles (pas de saisie en double).

### 4.2 Connexion et inscription au club
- Connexion par lien magique envoyé par email, **limitée aux adresses `@epitech.eu`**. Pas de mot de passe.
- Le club est réservé aux personnes d'EPITECH, actuelles ou passées : les alumni gardent leur adresse `@epitech.eu` et peuvent s'inscrire. Aucune autre adresse n'est acceptée.
- À la première connexion : fiche à compléter (nom et prénom, WhatsApp, promotion et rentrée, parcours, acceptation du règlement, remarques). Les listes reprennent celles du formulaire actuel.
- L'ID membre est attribué automatiquement (`EPI-001`, `EPI-002`…). Les ID existants sont conservés à l'import.
- Les champs exclus du cahier initial restent exclus (statut, poste, niveau, disponibilités, équipe compétition, contact d'urgence, droit à l'image, participation aux événements).

### 4.3 Tableau de bord membre
- Bandeau d'accueil : présences (sur le nombre de séances), XP et niveau, buts, passes décisives, rang au classement.
- Notifications : rappels, séances annulées ou déplacées, XP gagnés, confirmations d'inscription.
- Liste des prochaines séances et événements, avec inscription en un clic.

### 4.4 Planning et inscriptions aux séances
- Calendrier présenté comme un programme de matchs (liste des séances à venir, semaine par semaine), avec un filtre « mes séances ».
- Le membre peut s'inscrire à n'importe quelle séance ouverte.
- **Les inscriptions ferment 24 h avant la séance**, et **la désinscription n'est plus possible moins de 24 h avant**. Exemple : pour une séance demain à 15h30, on ne peut plus s'inscrire ni se désinscrire à partir d'aujourd'hui 15h30.
- Une séance a un nombre de places. Une fois complète, l'inscription est fermée (liste d'attente : hors V1).
- Les séances annulées restent visibles barrées, avec un lien vers la nouvelle date.

### 4.5 Présence par QR code
- Le jour J, un admin ouvre l'écran de présence de la séance (pour projection ou sur téléphone).
- Un QR et un code à 6 chiffres affiché dessous **changent toutes les 25 s**. Un compte à rebours est visible.
- Le membre scanne le QR (ou tape le code sur `/p`) en étant connecté. Le pointage est accepté si :
  1. le jeton correspond à la fenêtre actuelle ou à la précédente (tolérance de 25 s) ;
  2. la séance est en cours (ouverte par l'admin, pas clôturée) ;
  3. **le membre est inscrit à la séance** ;
  4. il n'a pas déjà pointé.
- Un refus affiche un message clair. Les scans refusés de non-inscrits apparaissent dans la liste en direct de l'admin.
- **Pointage manuel** par un admin en dernier recours. Il est tracé (« manuel » et l'admin qui l'a fait).
- Quand l'admin clôture la séance, les inscrits qui n'ont pas pointé sont marqués absents.

### 4.6 Système d'XP

| Événement | XP |
|---|---|
| Présence à une séance | +10 |
| Bonus : inscrit et présent | +5 |
| Inscrit, absent, sans s'être désinscrit | −5 |
| But marqué | +3 |
| Passe décisive | +2 |

- 100 XP = 1 niveau. L'XP total ne peut pas descendre sous 0.
- Une séance annulée ne fait perdre aucun XP.
- L'XP est **recalculé à partir des événements** (présences, buts) et jamais saisi à la main. Le barème reste donc modifiable sans casser l'historique.

### 4.7 Terrain : équipes, rotations et buts (admin)
Fonctionnement réel des séances : les joueurs sont mélangés. Quand il y a des équipes, elles sont recomposées à chaque séance et désignées par leur rang (Équipe 1, Équipe 2…). Avec plusieurs équipes, on joue des rotations de 10 min entre deux équipes : la perdante sort, la gagnante reste.

- **Équipes du jour (facultatif)** : composées à la main ou tirées au sort parmi les présents. Elles ne valent que pour la séance.
- **Rotations (facultatif)** : pour chaque rotation, les deux équipes et la gagnante. Un bilan donne le classement des équipes de la séance.
- **Buts** : seulement le buteur et le passeur décisif (facultatif). **Pas de minute, pas d'équipe.**
- Un but peut être ajouté ou supprimé. Les stats et l'XP se mettent à jour aussitôt sur les dashboards.
- Les rotations ne rapportent pas d'XP pour l'instant.
- Classement : XP, buts, passes décisives, présences, avec un podium.

### 4.8 Gestion des séances (admin)
- Créneaux fixes (2 par semaine ; provisoire : jeudi 16h00–17h30, dimanche 15h30–17h00). Les séances sont générées automatiquement chaque semaine.
- Une séance ponctuelle peut aussi être créée (entraînement, match, classico, tournoi).
- **Annuler** une séance, avec un motif envoyé aux inscrits.
- **Reprogrammer** une séance à une autre date, heure ou lieu, en gardant les inscrits ; ils sont prévenus.
- Voir la liste des inscrits et pointer à la main.

### 4.9 Gestion des membres (admin)
- Liste avec recherche, fiche membre, et modification des informations.
- **Import** de l'existant depuis le classeur Excel actuel (Membres et Présences).
- **Export** Excel/CSV des membres et des présences.

### 4.10 Publications (chargé com, VP, président)
- Créer, modifier et publier des actus (titre, texte, image) avec un état brouillon ou publié.
- Les actus publiées s'affichent sur la vitrine.

### 4.11 Notifications et rappels
- **Rappel 30 min avant** chaque séance, pour les inscrits uniquement.
- Canaux : email, et notification push web pour qui l'active (PWA). Une notification apparaît aussi dans le dashboard.
- Événements notifiés : rappel, annulation, reprogrammation, confirmation d'inscription.
- WhatsApp est exclu : l'API officielle est payante.

### 4.12 Charte graphique
- Ambiance : soirée de match. Fond nuit marine, pelouse rayée avec lignes à la craie, bandeau défilant façon diffusion TV.
- Couleurs : nuit `#060E22`, marine `#0B1A3A`, bleu du logo `#2457FF`, pelouse `#0F8A4A`, craie `#F4F6FB`, or `#FFC93C` (XP, podium), rouge `#E5383B`.
- Typo : Barlow Condensed en italique gras pour les titres et les chiffres, Barlow pour le texte.
- Éléments : carte joueur (niveau, PRÉ / XP / BUT / PAS), maillots numérotés, calendrier façon programme de matchs, classement façon championnat avec la forme (5 dernières séances), afficheur LED pour le code de présence.
- Vocabulaire : Vestiaire, Calendrier, Classement, Ma carte joueur, Terrain & buts, Effectif, Staff.
- Logo : version 1 de la 2e ligne des propositions (ballon avec traînées). Une version vectorielle reste à produire.

## 5. Exigences

### 5.1 Exigences fonctionnelles

| ID | Exigence | Priorité |
|---|---|---|
| EF-01 | Vitrine publique avec séances, bureau, actus, règlement | V1 |
| EF-02 | Connexion par lien magique limitée à `@epitech.eu` | V1 |
| EF-03 | Fiche membre à la 1re connexion, ID `EPI-xxx` auto | V1 |
| EF-04 | Rôles : membre, chargé com, chargé tech (expirant), VP, président | V1 |
| EF-05 | Créneaux récurrents et génération automatique des séances | V1 |
| EF-06 | Créer, annuler et reprogrammer une séance, inscrits prévenus | V1 |
| EF-07 | Calendrier avec inscription et désinscription, fermées 24 h avant | V1 |
| EF-08 | QR + code à 6 chiffres qui changent toutes les 25 s | V1 |
| EF-09 | Pointage réservé aux inscrits, une seule fois, séance ouverte | V1 |
| EF-10 | Pointage manuel tracé, et clôture de séance (absences) | V1 |
| EF-11 | Calcul de l'XP selon le barème du §4.6 | V1 |
| EF-12 | Dashboard membre : présences, XP/niveau, buts, passes, rang | V1 |
| EF-13 | Saisie des buts (buteur + passeur) par séance | V1 |
| EF-13b | Équipes du jour et rotations de 10 min (facultatif) | V2 |
| EF-14 | Classements XP / buts / passes / présences | V1 |
| EF-15 | Import depuis le classeur Excel existant | V1 |
| EF-16 | Rappel par email 30 min avant la séance | V1 |
| EF-17 | Publications vitrine (brouillon/publié) | V2 |
| EF-18 | Notifications push web (PWA) | V2 |
| EF-19 | Export Excel/CSV | V2 |
| EF-20 | Mes statistiques : historique séance par séance | V2 |
| EF-21 | Liste d'attente sur les séances complètes | Plus tard |
| EF-22 | Badges / succès liés à l'XP | Plus tard |

### 5.2 Exigences non fonctionnelles

| ID | Exigence |
|---|---|
| ENF-01 | **Coût nul** : uniquement des offres gratuites, sans carte bancaire |
| ENF-02 | Mobile d'abord pour le membre (scan, inscription). Écran admin du QR utilisable en projection |
| ENF-03 | Charte EpiFoot (voir §4.12) : univers foot, couleurs du logo, pas de codes visuels « tech » |
| ENF-04 | Sécurité : contrôle des droits **côté base** (Row Level Security), pas seulement dans l'interface |
| ENF-05 | Le jeton du QR est calculé par le serveur à partir d'un secret propre à la séance, et n'est jamais devinable côté client |
| ENF-06 | Données personnelles : visibles seulement par le membre et les admins. Le numéro WhatsApp n'est jamais public |
| ENF-07 | Sauvegarde automatique hebdomadaire de la base |
| ENF-08 | Passation : comptes GitHub, Vercel et Supabase sur le compte du président pour l'instant, au moins deux admins à tout moment, transfert documenté |
| ENF-09 | Pointage traité en moins de 2 s, même avec 30 membres qui scannent en même temps |
| ENF-10 | Interface en français |

## 6. Architecture technique (zéro coût)

| Couche | Choix | Offre gratuite |
|---|---|---|
| Front + API | Next.js (App Router, TypeScript) | — |
| Hébergement | Vercel, `epifoot.vercel.app` | Hobby (usage non commercial) |
| Base, auth, stockage | Supabase (Postgres, Auth, Storage, RLS) | 500 Mo de base, 1 Go de stockage, 50 000 utilisateurs |
| Tâches planifiées | Supabase `pg_cron` : génération des séances, rappels, expiration des rôles | Inclus |
| Emails | Resend | 3 000 / mois, 100 / jour |
| Push | Web Push (VAPID) + service worker | Gratuit |
| QR | Génération côté client à partir du jeton renvoyé par le serveur | — |
| Code source | GitHub `mhdadn04/EPIFOOT` | Gratuit |
| Sauvegardes | GitHub Actions : `pg_dump` hebdomadaire vers un artefact privé | Gratuit |

**À surveiller :**
- Supabase met en pause un projet gratuit après 7 jours sans activité. Avec 2 séances par semaine et le cron, ça n'arrivera pas en pratique.
- Resend demande un domaine vérifié pour envoyer à n'importe quelle adresse. Sans domaine, on utilisera l'email d'auth de Supabase pour la connexion, et une alternative gratuite pour les rappels (à trancher au lot 1).

### 6.1 Modèle de données (première version)

```
profiles      (id, member_code EPI-xxx, full_name, email, whatsapp, promo, parcours, rules_accepted_at, created_at)
roles         (user_id, role, granted_by, starts_at, expires_at)
slots         (id, weekday, start_time, end_time, place, capacity, active)              -- créneaux récurrents
sessions      (id, slot_id?, kind, starts_at, ends_at, place, capacity, status[open|live|closed|cancelled],
               cancel_reason, moved_to_session_id, qr_secret)
registrations (session_id, user_id, created_at, cancelled_at)
attendances   (session_id, user_id, method[qr|code|manual], scanned_at, recorded_by)
matches       (id, session_id, team_a, team_b, score_a, score_b)
goals         (id, match_id, scorer_id, assist_id?, minute, team)
posts         (id, title, body, image_url, status[draft|published], author_id, published_at)
notifications (id, user_id, kind, payload, read_at, created_at)
push_subscriptions (user_id, endpoint, keys)
xp_view       -- vue SQL calculée à partir de attendances, registrations, goals
```

### 6.2 Jeton QR

`jeton = HMAC(qr_secret_séance, floor(now / 25 s))`. Le code à 6 chiffres est tiré de ce HMAC. Le serveur accepte la fenêtre actuelle et la précédente. Le secret ne quitte jamais le serveur : l'écran admin récupère le jeton toutes les 25 s par une route protégée.

## 7. Reprise de l'existant

1. Exporter les onglets Membres et Présences du classeur OneDrive.
2. Import par script : création des profils avec leur ID `EPI-xxx`, et des séances passées avec leurs présences.
3. Garder le classeur en lecture seule le temps de la transition, puis désactiver les flux Power Automate.

## 8. Lots et planning indicatif

| Lot | Contenu | Durée indicative |
|---|---|---|
| 0 | Validation de la maquette et du cahier des charges, création des comptes du club | 1 semaine |
| 1 | Socle : projet Next.js, Supabase, auth `@epitech.eu`, rôles, fiche membre, import Excel | 2 semaines |
| 2 | Séances : créneaux, planning, inscription, annulation/reprogrammation, rappels email | 2 semaines |
| 3 | Présence QR 25 s, pointage manuel, clôture, XP, dashboard membre | 2 semaines |
| 4 | Matchs et buteurs, classements, vitrine, publications | 2 semaines |
| 5 | Push PWA, exports, sauvegardes, doc de passation, tests en séance réelle | 1 à 2 semaines |

## 9. Hors périmètre (V1)

- Paiements et cotisations.
- Intégration WhatsApp.
- Application mobile native (le site sera installable en PWA).
- Géolocalisation au pointage. Elle reste possible plus tard si la fraude persiste.

## 10. Risques

| Risque | Parade |
|---|---|
| Un membre envoie le QR à un absent | QR valable 25 s, réservé aux inscrits, un seul pointage, contrôle visuel du bureau |
| Pas de réseau au terrain | Pointage manuel par un admin |
| Départ d'un admin ou du président | Au moins 2 admins, rôles qui expirent, transfert des comptes et doc de passation |
| Limites des offres gratuites | Volume du club très en dessous (≈ 50 membres, 2 séances par semaine) |

## 11. Points ouverts

1. Jours et horaires définitifs des 2 séances. Provisoire : jeudi 16h00–17h30 et dimanche 15h30–17h00 (horaires de l'an dernier). Lieux à préciser.
2. Rotations : que se passe-t-il en cas de match nul (les deux sortent ? l'équipe la plus ancienne sort ?) ?
3. Les victoires en rotation doivent-elles rapporter de l'XP ?
4. Autres remarques sur la maquette, à venir.

Tranché le 20/12/2026 : chargé com = publications seulement ; chargé tech admin jusqu'au 28/02/2027 ; comptes sur le compte du président ; réservé aux adresses `@epitech.eu` (alumni compris) ; inscription et désinscription fermées 24 h avant.
