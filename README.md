# omniaframe-site

Page de présentation d'OmniaFrame, compagnon fan-made pour Warframe : <https://omniaframe.cabalex.dev>.

Site statique, sans framework ni build : `public/index.html`, `public/style.css`, `public/main.js`, `public/icon.svg` (favicon : symbole Clavis micro) et `public/logo.svg` (en-tête : symbole Clavis compact), tirés du kit de DA CLAVIS v0.5.0. Français par défaut, bascule en anglais (bouton en haut à droite, choix retenu dans le navigateur). Aucune image ni aucun visuel de Warframe ou de Digital Extremes.

## Comment Forge le sert

- Site Forge de type **HTML statique**, domaine `omniaframe.cabalex.dev`, dossier web **`/public`**, dépôt `CabAlexis/omniaframe-site`, branche `main`.
- Déploiement : **Deploy Now** (ou déploiement au push) ; rien à construire, le script de déploiement par défaut (`git pull`) suffit.
- Certificat Let's Encrypt activé sur le domaine.

## Où vont les mises à jour

Les installateurs et les fichiers de mise à jour de l'app **ne sont pas dans ce dépôt ni dans `public/`** : un redéploiement Forge les effacerait. Ils vivent sur le VPS dans :

```
/home/forge/omniaframe-updates/beta/
  latest.yml                          lu par l'app et par la page
  OmniaFrame-Setup-<version>.exe       installateur (3 dernières versions gardées)
  OmniaFrame-Setup-<version>.exe.blockmap
  OmniaFrame-Setup-latest.exe          copie de la dernière, lien fixe de repli
```

URL publique : `https://omniaframe.cabalex.dev/updates/beta/`. Ils sont envoyés par `npm run release` puis `rsync` depuis le dépôt de l'app (procédure : `docs/PUBLIER.md` du dépôt OmniaFrame).

À coller une fois dans Forge (site → **Files → Edit Nginx Configuration**, dans le bloc `server` du HTTPS, avant le `location /` existant) :

```nginx
location ^~ /updates/ {
    alias /home/forge/omniaframe-updates/;
    location ~* \.yml$ {
        # Un add_header dans une location annule ceux du server : on les répète
        # (ajouter aussi la ligne Strict-Transport-Security si le server en a une).
        add_header Cache-Control "no-cache" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-Frame-Options "SAMEORIGIN" always;
    }
}
```

`^~` évite qu'une `location` regex du `server` capte ces URL ; l'alias et la `location` ont tous deux le « / » final (pas de traversée de chemin).

**Qui peut écrire ce dossier.** Toute personne qui peut écrire dans `/home/forge/omniaframe-updates/` peut distribuer un faux installateur à toutes les apps installées (bêta non signée : ADR 0005 du dépôt de l’app). Avec le dossier à `forge`, c'est aussi le cas de tout site du VPS qui tourne sous `forge` (faille PHP, déploiement piégé). Recommandé : un utilisateur Unix dédié aux envois, propriétaire du dossier (755/644), utilisé pour le `rsync` à la place de `forge`.

Puis créer le dossier une fois : `ssh forge@<VPS> 'mkdir -p /home/forge/omniaframe-updates/beta'`.

## Bouton « Télécharger la bêta »

`main.js` lit `updates/beta/latest.yml` (sans cache) et pointe le bouton sur le fichier de son champ `path` (nom contrôlé : `OmniaFrame-Setup-<version>.exe`), et affiche la version. Sans JavaScript, ou si `latest.yml` est illisible, le bouton garde le lien fixe `updates/beta/OmniaFrame-Setup-latest.exe`.

## Aperçu en local

```sh
cd public && python3 -m http.server 8000
```

Le bouton reste sur le lien fixe tant qu'il n'y a pas de `public/updates/beta/latest.yml` (ne jamais le commiter).
