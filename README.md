# VitaNova.ci

Application e-commerce Next.js + TypeScript + Supabase, prévue pour Render.

## Fonctionnalités incluses
- Boutique responsive et catalogue public.
- Fiches produit, panier local et commande sans compte.
- Création atomique des commandes côté PostgreSQL, avec vérification des prix et stocks.
- Suivi de commande par référence et téléphone.
- Authentification Supabase pour l'administration.
- Gestion initiale des produits et statuts des commandes.
- Devise FCFA (XOF), livraison en Côte d'Ivoire.
- Paiement à la livraison et choix Mobile Money (intégration de paiement réelle à connecter).

## Prérequis
- Node.js 20.9+ (Node 22 recommandé)
- npm
- Projet Supabase
- Compte GitHub et Render

## Installation locale
1. Décompresser le projet.
2. Ouvrir un terminal dans le dossier `vitanova`.
3. Installer les dépendances :
   ```bash
   npm install
   ```
4. Copier `.env.example` vers `.env.local`.
5. Renseigner :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (clé publishable/anon)
   - `NEXT_PUBLIC_SITE_URL=http://localhost:3000`
6. Dans Supabase > SQL Editor, exécuter tout le contenu de `supabase/schema.sql`.
7. Démarrer :
   ```bash
   npm run dev
   ```
8. Ouvrir http://localhost:3000.

## Créer le premier administrateur
1. Dans Supabase > Authentication > Users, créer un utilisateur avec son e-mail et un mot de passe fort.
2. Copier son UUID.
3. Dans Supabase > SQL Editor, exécuter (remplacer UUID) :
   ```sql
   insert into public.admin_users(user_id, role)
   values ('UUID-DE-L-UTILISATEUR', 'admin');
   ```
4. Accéder à `/admin/connexion`.

Important : la création d'un compte Supabase Auth ne donne pas automatiquement le rôle administrateur. Il faut l'ajouter explicitement à `admin_users`.

## Déployer sur GitHub
Créer un dépôt privé `vitanova`, puis depuis le dossier du projet :
```bash
git init
git add .
git commit -m "Initial VitaNova.ci application"
git branch -M main
git remote add origin https://github.com/VOTRE-COMPTE/vitanova.git
git push -u origin main
```
Ou téléverser les fichiers depuis l'interface GitHub.

## Déployer sur Render
1. Render > New > Web Service > connecter le dépôt GitHub.
2. Runtime : Node.
3. Build command : `npm install && npm run build`.
4. Start command : `npm run start`.
5. Ajouter les variables d'environnement :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (URL Render, puis domaine final)
6. Lancer le déploiement.

Le fichier `render.yaml` fournit une configuration de départ. Vérifier le plan et le coût Render avant mise en production.

## Images produits
La version initiale accepte une URL d'image dans l'administration. Pour une mise en production, créer un bucket Supabase Storage privé/public adapté, ajouter un flux d'upload validé et appliquer des politiques de stockage. Ne pas rendre le service-role key publique.

## Paiement Mobile Money
Le choix Mobile Money est enregistré sur la commande, mais aucun débit Mobile Money n'est encore exécuté. Avant d'encaisser réellement, sélectionner un prestataire opérant en Côte d'Ivoire (par ex. agrégateur compatible Orange Money, MTN MoMo, Moov Money), obtenir ses identifiants API, puis implémenter une route serveur de création de paiement, une vérification de signature webhook et une confirmation serveur-à-serveur. Ne jamais marquer une commande payée depuis le navigateur.

## Sécurité et vérifications avant ouverture publique
- Configurer les URLs de redirection Auth Supabase.
- Vérifier les politiques RLS et tester les accès avec un compte anonyme et un compte admin.
- Ajouter CAPTCHA/rate limiting aux formulaires publics et au suivi de commande.
- Configurer sauvegardes, alertes et journalisation.
- Vérifier les règles de livraison, frais et délais.
- Ajouter pages légales : CGV, confidentialité, retours/remboursements et mentions légales.
- Ajouter tests automatisés et surveillance.
- Effectuer une commande test avant lancement.

## Limites de cette version
Ce package constitue une base fonctionnelle de démarrage, pas encore une plateforme commerciale entièrement auditée. La gestion des catégories côté interface, l'upload Storage, les frais de livraison configurables, les e-mails/SMS, les coupons, les webhooks de paiement et les tests automatisés restent à développer/configurer avant un lancement à grande échelle.
