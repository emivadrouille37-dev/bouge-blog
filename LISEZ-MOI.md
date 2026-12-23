# Blog Bouge. — mode d'emploi

Le blog est rangé sur **GitHub** (l'armoire), affiché par **Cloudflare Pages** (la vitrine, gratuite),
(offre Workers gratuite), et tu le gères depuis **ton-site/admin** (ton bureau).

## Mettre le blog en ligne (une seule fois)

1. **GitHub** (compte `emivadrouille37-dev`) : clique sur **New repository** et nomme-le exactement
   `bouge-blog`. Clique ensuite sur « uploading an existing file » et glisse TOUT le contenu de ce
   dossier (pas le dossier lui-même). Valide avec « Commit changes ».
   Astuce : sur Mac, le fichier caché `.node-version` n'apparaît pas toujours. Ce n'est pas grave.
2. **Cloudflare** : crée un compte gratuit sur cloudflare.com, puis va dans **Workers & Pages** →
   **Create application** → **Import a repository** (GitHub) → choisis `bouge-blog`.
3. **Réglages** :
   - Project name : `bouge-blog`
   - Build command : `npm run build`
   - Deploy command : `npx wrangler deploy` (laisse ce qui est proposé)
   Clique sur **Deploy**. 1 à 2 minutes plus tard, le blog est en ligne sur
   `bouge-blog.emivadrouille37.workers.dev`. Le fichier `wrangler.jsonc` contient déjà les réglages.
4. Si Cloudflare te donne une autre adresse, dis-le à Claude ou remplace-la dans
   `src/_data/site.json`, `src/admin/config.yml` et `src/robots.txt`.

## Ton nom de domaine (optionnel)

Dans ton projet Cloudflare → onglet **Custom domains** → **Set up a domain** → tape ton adresse
(ex. `bouge-sedentarite.fr`) et suis les indications. Le https s'active tout seul.
Pense ensuite à mettre la nouvelle adresse dans `site.json`, `config.yml` et `robots.txt`.

## Te connecter à l'admin (une seule fois)

1. Sur GitHub : photo de profil → **Settings** → **Developer settings** →
   **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Nom : « Admin Bouge », durée : 1 an. **Repository access** : « Only select
   repositories » → `bouge-blog`. **Permissions** → **Contents** : « Read and write ».
3. Génère le jeton et copie-le (il ne s'affiche qu'une fois).
4. Va sur `ton-site/admin`, choisis **« Sign In Using Access Token »** et colle le jeton.
   (Dans un an, le jeton expire : il suffira d'en refaire un.)

## Au quotidien

`ton-site/admin` → **Articles** → **New** → tu écris → **Save / Publish**.
Le site se met à jour tout seul en 1 à 2 minutes.
Coche « Brouillon » pour enregistrer sans publier.
Bouton vert **« Publier »** (en haut à droite) : met l'article en ligne après confirmation.
Bouton jaune **« Aperçu »** (juste à côté) : montre l'article tel qu'il sera sur le site,
sans le publier. L'onglet se met à jour pendant que tu écris.

## Activer le formulaire de contact (une seule fois, 2 minutes)

1. Va sur **web3forms.com**, tape l'adresse e-mail où tu veux recevoir les messages et clique
   sur « Create Access Key ». Tu reçois une clé par e-mail.
2. Dans ton admin → **Pages** → **Infos du site** → colle la clé dans « Clé Web3Forms », puis publie.
Tant que la clé est vide, la page Contact affiche simplement ton adresse e-mail.
Gratuit jusqu'à 250 messages par mois.

## Polices

Les titres utilisent Fraunces et les textes Alegreya Sans, en attendant TAN Tangkiwood
et Malik. Envoie les fichiers de police à Claude pour les intégrer.

## Structure du blog

- **Accueil** (`src/index.njk`) : présentation, aperçu de l'appli, derniers articles.
- **M'informer** (`src/m-informer.njk`) : tous les articles, avec des filtres par catégorie et une recherche.
- **Contact** (`src/contact.njk`) : tes coordonnées (modifiables dans l'admin → Pages → Infos du site) et un formulaire.

## Écrire un article bien référencé (sédentarité)

- **Un mot-clé principal par article** (ex. « sédentarité au travail »), placé dans le titre, le résumé, le premier paragraphe et au moins un intertitre.
- **Titre pour Google** : 60 caractères maximum, mot-clé au début.
- **Résumé** : entre 120 et 155 caractères, il s'affiche sous le titre dans Google.
- **Intertitres en questions** (« Comment être moins sédentaire au travail ? ») : ce sont les questions que les gens tapent.
- **Varier le vocabulaire** : sédentarité, sédentaire, temps assis, position assise, inactivité physique.
- **Toujours une source**, et un lien vers un autre article du blog quand c'est possible.
- **Image** : remplis la description de l'image (ex. « femme qui travaille debout à son bureau »).
