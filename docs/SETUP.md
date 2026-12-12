# Configuration du MVP

## API-Football
1. Créer un compte sur https://www.api-football.com/ et vérifier les limites affichées sur le tableau de bord.
2. Le palier gratuit affiché au moment de la vérification annonce 100 requêtes/jour. Les limites de saisons et de couverture varient selon les compétitions.
3. Créer une clé et la définir côté serveur comme `FOOTBALL_DATA_API_KEY`. Ne jamais la placer dans une variable `NEXT_PUBLIC_*` ni dans Git.
4. Le endpoint `GET /api/fixtures?date=YYYY-MM-DD` récupère les rencontres du jour.
5. Le endpoint `GET /api/analyze?fixtureId=ID` utilise une requête fixture et deux requêtes de statistiques d'équipes. Il faut donc surveiller le quota.

## Supabase (optionnel)
Créer un projet, appliquer `supabase/migrations/0001_initial_schema.sql`, puis définir côté serveur :
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (secret serveur uniquement)

Le scan hebdomadaire enregistre les rencontres dans la table `matches`. Les tables predictions et results sont prêtes pour les prochaines étapes. N'exposez jamais la clé service role au navigateur.

## Scan hebdomadaire
Configurer dans les secrets de déploiement :
- `SCAN_SECRET` : secret aléatoire long.
- `APP_BASE_URL` : URL publique de l'application (variable GitHub Actions).

Le workflow `.github/workflows/weekly-scan.yml` est planifié le lundi à 06:15 UTC. Il doit appeler le endpoint protégé `POST /api/scan`. Aucun scan cloud ne fonctionnera tant que l'application n'est pas déployée et ces secrets configurés.

## Variables d'environnement
Voir `.env.example`. Aucun secret réel ne doit être commité.
