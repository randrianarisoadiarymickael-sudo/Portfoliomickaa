# Portfolio de Diary Mickael Randrianarisoa

Mon portfolio de développeur Odoo et Full Stack Java/Angular, basé à Antananarivo.
Le site présente mon parcours, mes projets et mes compétences, avec un personnage 3D et un
clavier 3D interactifs.

## Ce que contient le site

| Section | Contenu |
| --- | --- |
| Accueil | Nom, métier, statut actuel, heure d'Antananarivo et personnage 3D animé |
| À propos | Présentation et faits clés (formation, poste actuel, ville) |
| Ce que je fais | Odoo et Full Stack, avec les technologies de chaque domaine |
| Parcours | Mes expériences, de Vireo Madagascar à GasConcept |
| Projets choisis | Du plus récent au plus ancien : Ateroo, Gestion d'incidents (CNaPS), Vireo Madagascar, Secur-IT, Jeu 2D Poudlard, Windows sous WDS |
| Stack | Clavier 3D : chaque touche montre une compétence |
| Contact | Formulaire d'envoi, téléphone, e-mail et globe 3D |

## Technologies

- **React 18 + TypeScript**, compilé avec **Vite 5**
- **Three.js** et **@react-three/fiber** pour le personnage, le clavier et le globe 3D
- **GSAP** (ScrollSmoother, ScrollTrigger, SplitText) pour les animations au défilement
- **Web3Forms** pour le formulaire de contact (aucun serveur à gérer)

## Modifier le contenu

Tout le contenu personnel est dans un seul fichier : **`src/data/profile.ts`**.

- `profile` : nom, contacts, CV, liens GitHub et LinkedIn, texte « À propos »
- `career` : les expériences du parcours
- `works` : les projets (garder l'ordre du plus récent au plus ancien). Un lien GitHub
  affiche « Voir le code », tout autre lien affiche « Voir le site ».
- `skills` : les touches du clavier 3D
- `avatar` : les couleurs du personnage 3D (peau, cheveux, vêtements, casque)

Les images des projets sont dans `public/projects/`, le logo dans `src/components/Logo.tsx`
et `public/favicon.svg`, les couleurs et polices du site dans `src/index.css`.

## Lancer le projet

```bash
npm install
npm run dev       # développement sur http://localhost:5173
npm run dev:lan   # même chose, accessible depuis le téléphone sur le même Wi-Fi
npm run build     # version de production dans dist/
npm run preview   # teste la version de production avec les en-têtes de sécurité
```

## Mise en ligne (Netlify)

- **Depuis GitHub** : sur Netlify, « Add new site », puis « Import from Git », et choisir ce dépôt.
  Netlify lit `netlify.toml` (commande `npm run build`, dossier `dist`).
- **Glisser-déposer** : lancer `npm run build`, puis déposer le dossier `dist` sur Netlify.

Le fichier `vercel.json` fait la même chose si le site est hébergé sur Vercel.

## Sécurité

- En-têtes HTTP (CSP stricte, protection anti-iframe, HSTS, Permissions-Policy) dans
  `public/_headers` pour Netlify et `vercel.json` pour Vercel.
- Formulaire de contact : validation, longueurs maximales, champ piège anti-robots et
  un envoi par minute.
- La clé Web3Forms est publique par nature : la limiter à son domaine dans le tableau de bord
  Web3Forms, ou la passer par `VITE_WEB3FORMS_KEY` (voir `.env.example`).
- Si un service externe est ajouté (statistiques, police, API), ajouter son domaine à la CSP.

## Crédits

- Le personnage 3D (`public/models/character.enc`) et la structure de départ viennent du portfolio de
  **Moncy Yohannan** (https://www.moncy.dev), voir `LICENSE`.
- Clavier 3D inspiré du portfolio de **Naresh Khatri** (licence MIT) : modèle de touche, sons et chat
  bongo, voir `public/keyboard/LICENSE-keyboard-assets-MIT.txt`.
- Animations de défilement : GSAP (ScrollSmoother et SplitText gratuits depuis la version 3.13).
