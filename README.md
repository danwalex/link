# danwalex.link

Page **link-in-bio** de danwalex, servie par un **Cloudflare Worker** sur
`link.danwalex.com` et `danwalex.com`.

Listes groupées façon Réglages iOS : surfaces plates, séparateurs d'un pixel,
typographie du système. Clair et sombre suivent le réglage de l'appareil. Aucune
ressource externe, aucune police à télécharger, aucun tracker.

Quatre sections : **Parcours** (rôles de modération et de sysadmin), **Réseaux** (Twitch, X, Instagram, TikTok, GitHub), **Contact**
(prestations sur `presta@danwalex.com`, contact général sur `contact@danwalex.com`)
et **Infra** (page de statut).

Dans le Parcours, c'est le **nom** qui porte l'information (Vald, Joyca,
OneBlock) et le rôle qui est secondaire, sur une seconde ligne. L'inverse — rôle
en texte plein, nom en gris à droite — enterrait la seule chose qui compte et
répétait « modérateur » d'une ligne à l'autre.

Le rôle en cours porte un badge « Actuel » ; les autres l'annoncent en toutes
lettres (« Ancienne modération », « Ancien sysadmin »). La tuile pleine ou
ajourée ne fait que doubler l'information, elle ne la porte jamais seule.

Ces lignes sont des `<div>`, pas des `<a>` : ni chevron, ni survol, ni curseur
main. Les styles interactifs visent `a.row` et non `.row`, pour que la
distinction tienne sans exception. La disponibilité pour des prestations est annoncée
par une pastille à onde dans l'en-tête.

> Le lien de statut pointe sur `uptime.danwalex.com` : **`status.danwalex.com` ne
> résout pas** (NXDOMAIN). Quand le hostname existera, il n'y a que le `href` de
> la ligne à changer dans `index.html`.

## Structure

```
public/index.html        la page : en-tête, liste de liens, bouton partager
public/assets/style.css  thème clair + sombre, animations, états d'interaction
public/assets/app.js      année dynamique + partage (Web Share API, sinon copie)
public/favicon.svg        monogramme, s'inverse selon le thème du navigateur
public/robots.txt         annexe
public/_headers           en-têtes de sécurité et règles de cache
src/index.js              le Worker (point d'entrée, extensible)
wrangler.jsonc            config Cloudflare
```

## Modifier les liens

Tout est dans `public/index.html`, dans le bloc `<nav id="liens">` : un `<li>`
par ligne. Pour en ajouter une, copie un bloc et change `href`, le libellé et la
valeur affichée à droite. La couleur de la tuile vient de la classe
`row--<marque>`, en bas de `public/assets/style.css` :

```css
.row--twitch { --tile: #9146ff; }
```

Chaque section a sa propre base de cadence (`.group--reseaux`, `.group--contact`)
dans `style.css` : sans ça les lignes de la seconde démarreraient en même temps
que celles de la première.

Les marques noires (X, TikTok, GitHub) utilisent `--tile-neutral`, qui s'inverse
avec le thème : une tuile grise sur fond noir tombe à 1,9:1 de contraste et
disparaît.

Les icônes sont les marques officielles ([simple-icons](https://simpleicons.org)),
déclarées une seule fois en haut de `index.html` dans le `<svg class="sprite">`.

> **À faire** : le lien Discord est commenté dans `index.html` — l'ancienne
> version pointait vers un `discord.gg/ton-serveur` factice. Mets la vraie
> invitation et décommente le bloc.

## Typographie

Pas de police embarquée : la pile commence par `-apple-system`, donc **SF Pro**
sur Mac et iPhone, Segoe UI Variable sur Windows, Roboto sur Android. La page
paraît native sur chaque plateforme et il n'y a rien à télécharger.

## Fond animé

Quatre formes dérivent et **fusionnent** quand elles se rapprochent : le principe
des metaballs, obtenu en CSS avec un flou suivi d'un contraste poussé
(`filter: blur() contrast()`), sans WebGL ni librairie. C'est organique parce que
continu et sans maille — les versions précédentes en trames de points restaient
des réseaux réguliers, mécaniques par construction.

**Le contraste est borné par construction** : le filtre produit du noir ou du
blanc pur, et c'est l'`opacity` de la couche (`--field-opacity`) qui plafonne ce
que la page reçoit. Quoi qu'il se passe dans le filtre, le pire cas — la méta
13 px posée sur une forme — vaut 4,63:1 en clair et 4,67:1 en sombre.

Effet de bord agréable : quand une forme passe derrière une carte, la carte se
détache **mieux** (1,23:1 contre 1,18:1 en sombre), la forme poussant le fond à
l'opposé du ton de la carte.

## Animations

Le nom se révèle **lettre par lettre**, chacune montant derrière son propre
masque, avec un flou gaussien **vertical uniquement** qui se résorbe pendant la
montée : les bords horizontaux des lettres restent nets, ce qu'un `blur()` CSS
isotrope ne sait pas faire. Le filtre est retiré à la fin de l'animation, pour
que le texte redevienne parfaitement net.

L'avatar porte un **anneau tracé au bruit** : chaque point du cercle est déplacé
par un bruit octavé échantillonné *sur* un cercle, donc naturellement périodique
— le contour se referme toujours proprement tout en ondulant sans se répéter.
L'écart au disque est calculé pour qu'il ne le touche jamais, même à l'amplitude
maximale du bruit.

Ces deux techniques sont reprises de démos Codrops (flou directionnel sur du
texte en mouvement, contour déplacé par bruit octavé) et réécrites ici : axe
vertical au lieu d'horizontal, cercle au lieu de rectangle arrondi.

L'entrée du reste de la page est une cascade sur un vrai **ressort amorti**
(ζ = 0,78, 26 points via `linear()`), pas une Bézier qui l'imite.

`prefers-reduced-motion: reduce` coupe tout : animations, filtre de flou, et
l'anneau se fige sur une seule image.

L'entrée est une cascade : monogramme, nom, handle, bio, méta, liste, bouton,
pied. La courbe `--spring` n'est pas une approximation de Bézier mais un vrai
**ressort amorti** (ζ = 0,78) échantillonné en 26 points via `linear()` : il
dépasse de 2 % puis se pose.

Les lignes n'apparaissent qu'en opacité, jamais en translation : un `translate`
les ferait glisser à l'intérieur du bloc arrondi, ce qui se voit. Les états
d'interaction (surlignage de ligne, chevron qui avance, bouton qui s'enfonce)
sont en CSS pur — le JS ne fait que l'année et le partage.

`prefers-reduced-motion: reduce` coupe tout.

## Fond sombre

Le thème sombre n'est pas en noir pur : le fond est un graphite `#15161a` et les
cartes `#24252c`. L'écart de luminance entre les deux ne fait que 1,18:1, c'est
donc le **liseré d'un pixel** qui détache la carte. En clair, c'est l'inverse :
pas de liseré marqué, c'est l'ombre (`--lift`) qui fait le travail.

## Contrastes

Tous les couples texte/fond sont vérifiés au calcul, dans les deux thèmes, avec
un minimum de 4,5:1 (texte) et 3:1 (tuiles, chevron). Attention si tu touches
aux couleurs : les gris système d'Apple (`#6e6e73`, `#86868b`) **ne passent pas**
AA sur `#f5f5f7` en 12-13 px — les valeurs du fichier sont recalculées pour ça.

## Développer en local

```bash
npm install
npm run dev          # http://localhost:8787
```

Wrangler 4 exige **Node 20+** (`nvm use 22`).

## Déployer

Le Worker est relié à ce dépôt : un `git push` sur `main` suffit, Cloudflare
construit et déploie. Attention, **toute branche poussée part en production** —
ça se restreint dans *Workers → Settings → Build → non-production branches*.

À la main :

```bash
npx wrangler login   # une seule fois
npm run deploy
```

## En-têtes

`public/_headers` applique une **CSP stricte** : `default-src 'none'`, et
seulement `style-src`, `script-src` et `img-src` en `'self'`. Ni `font-src` ni
`data:` puisque la page ne charge ni police ni image inline. S'y ajoutent
`nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`,
`Cross-Origin-Opener-Policy` et un HSTS d'un an sur l'hôte.

Le cache est réglé par fichier : HTML toujours revalidé, CSS et JS une heure.
Les règles sont volontairement disjointes — Cloudflare **cumule** les en-têtes
de toutes les règles qui matchent au lieu de garder la plus précise.

## Image de partage (optionnel)

La page déclare `twitter:card: summary` sans `og:image` : les embeds Discord / X
affichent le titre et la description, sans visuel. Pour en ajouter un, dépose un
PNG **1200×630** en `public/assets/og.png` et ajoute dans `<head>` :

```html
<meta property="og:image" content="https://danwalex.com/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
```
