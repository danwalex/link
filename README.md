# danwalex.link

Page **link-in-bio** (style Linktree) de danwalex, servie par un **Cloudflare Worker**
sur `link.danwalex.com` et `danwalex.com`.

Thème sombre, animée sobrement, responsive, accessible (contrastes AA, navigation
clavier complète, `prefers-reduced-motion` respecté) et **sans aucune dépendance
externe au chargement** : la police est auto-hébergée, il n'y a ni CDN ni tracker.

## Structure

```
public/index.html                        la page : profil, liste de liens, bouton partager
public/assets/style.css                  thème, accents par plateforme, animations
public/assets/app.js                     année dynamique + partage (Web Share API, sinon copie)
public/assets/space-grotesk-latin.woff2  Space Grotesk variable, sous-ensemble latin (22 Ko)
public/favicon.svg  public/robots.txt    annexes
public/_headers                          en-têtes de sécurité et règles de cache
src/index.js                             le Worker (point d'entrée, extensible)
wrangler.jsonc                           config Cloudflare
```

## Modifier les liens

Tout est dans `public/index.html`, dans le bloc `<nav id="liens">` : un `<li>` par
lien. Pour en ajouter un, copie un bloc existant et change `href`, le titre et le
sous-titre. La couleur d'accent au survol vient de la classe `link--<marque>`,
définie en bas de `public/assets/style.css` :

```css
.link--twitch { --brand: #9146ff; }
```

Les icônes sont les marques officielles ([simple-icons](https://simpleicons.org)),
déclarées une seule fois en haut de `index.html` dans le `<svg class="sprite">`.

> **À faire** : le lien Discord est commenté dans `index.html` — l'ancienne version
> pointait vers un `discord.gg/ton-serveur` factice. Mets la vraie invitation et
> décommente le bloc.

## Développer en local

```bash
npm install
npm run dev          # http://localhost:8787
```

Wrangler 4 exige **Node 20+** (`nvm use 22`).

## Déployer

```bash
npx wrangler login   # une seule fois : connecte ton compte Cloudflare
npm run deploy
```

Si le Worker est relié à ce dépôt GitHub (*Workers → Settings → Build*), un simple
`git push` sur `main` suffit : Cloudflare construit et déploie tout seul.

## En-têtes

`public/_headers` applique une **CSP stricte** (`default-src 'none'`) : la page ne
contient donc ni style ni script inline, tout passe par les fichiers de `assets/`.
S'y ajoutent `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`,
`Permissions-Policy`, `Cross-Origin-Opener-Policy` et un HSTS d'un an sur l'hôte
(sans `includeSubDomains`).

Le cache est réglé par type : HTML toujours revalidé, `assets/*` une heure, la
police un an en `immutable`.

## Image de partage (optionnel)

La page déclare `twitter:card: summary` sans `og:image` : les embeds Discord / X
affichent le titre et la description, sans visuel. Pour en ajouter un, dépose un
PNG **1200×630** en `public/assets/og.png` et ajoute dans `<head>` :

```html
<meta property="og:image" content="https://danwalex.com/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
```
