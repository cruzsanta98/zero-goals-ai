# ZERO GOALS AI

Application d'analyse probabiliste de matchs de football, centrée sur deux marchés :
- **1 + GG** : victoire de l'équipe à domicile et les deux équipes marquent.
- **2 + GG** : victoire de l'équipe à l'extérieur et les deux équipes marquent.

> Les sorties sont des estimations statistiques, jamais des garanties de gain. L'application ne place aucun pari.

## Démarrage
Prérequis : Node.js 20.9+.

```bash
npm install
npm run dev
```

Ouvrir http://localhost:3000.

## Périmètre du MVP
- Interface française et tableau de bord des rencontres.
- Moteur de Poisson indépendant des fournisseurs de données.
- Calcul séparé des probabilités 1+GG et 2+GG.
- Filtrage par qualité des données et seuil de confiance.
- Historique des pronostics et résultats, prêt pour persistance.
- Mode démonstration clairement identifié tant qu'aucune source live n'est configurée.

## Données
Aucune donnée sportive réelle n'est inventée. Le MVP démarre avec des exemples explicitement marqués « Démo ». Une intégration fournisseur devra être configurée après vérification de ses conditions, limites gratuites, couverture et attribution.

## Variables d'environnement
Copier `.env.example` vers `.env.local` si une source de données ou Supabase est configuré. L'application fonctionne sans ces variables en mode démonstration.

## Principes
- Pas de promesse de gains ni de « pari sûr ».
- Afficher la date, la source et la fraîcheur des données.
- Refuser une recommandation lorsque les données sont insuffisantes.
- Mesurer les performances hors échantillon avant toute affirmation de fiabilité.
- Aucun déploiement automatique n'est déclenché par ce dépôt.
