# Fournisseurs de données — vérification au 12 décembre 2026

## Candidat technique : API-Football (API-SPORTS)
- Offre affichée : 0 USD, 100 requêtes/jour.
- Endpoints documentés : fixtures, résultats, statistiques de match, blessures, compositions, confrontations et prédictions.
- Authentification : en-tête `x-apisports-key`.
- Limites : les saisons et la couverture dépendent de la compétition; la couverture doit être contrôlée pour chaque ligue.
- Statut dans le dépôt : adaptateur technique préparé, aucune clé n'est configurée.

Sources officielles :
- https://www.api-football.com/pricing
- https://www.api-football.com/documentation-v3

## Alternative : football-data.org
- Offre gratuite et couverture de 12 compétitions majeures indiquées dans la comparaison publique consultée.
- Plus limité pour les statistiques détaillées et les blessures.
- Vérifier les conditions exactes et l'attribution avant usage dans le produit.
- https://www.football-data.org/

## Alternative à examiner : SportStatsAPI
- La documentation annonce un palier gratuit sans carte, mais à usage non commercial et avec attribution.
- Les statistiques détaillées, blessures et historiques avancés sont annoncés comme payants.
- Ne pas l'utiliser pour une activité commerciale sur le seul fondement du palier gratuit.
- https://sportstatsapi.com/developers/free-football-api/

## Décision de mise en œuvre
API-Football est retenu uniquement comme premier adaptateur de développement. Avant publication commerciale, obtenir confirmation écrite de la licence d'affichage, de stockage, de redistribution et d'usage commercial. Le dépôt ne contient aucune clé ni données sportives inventées présentées comme réelles.
