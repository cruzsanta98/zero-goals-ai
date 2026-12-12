# Automatisation — plan d'exécution

## Une fois hébergé et les secrets configurés
1. Cron quotidien : charger les rencontres des compétitions activées pour aujourd'hui et les prochains jours.
2. Pré-calcul hebdomadaire : récupérer les rencontres de la semaine à venir.
3. Analyse par lot : appeler les statistiques d'équipe avec cache; respecter strictement le quota du fournisseur.
4. Filtrage : écarter matchs avec données manquantes, équipes récemment promues sans échantillon, matchs amicaux et calendriers incertains.
5. Snapshot : enregistrer les probabilités et la version du modèle avant le coup d'envoi.
6. Résultats : récupérer les scores finaux après confirmation du statut final.
7. Évaluation : calculer le Brier score, calibration et taux de sélection; ne pas confondre taux de réussite et rentabilité.

## Limites présentes
Aucun cron n'est activé dans le cloud. Le fournisseur requiert une clé privée, la base de données requiert une instance Supabase, et le déploiement requiert l'accord explicite du propriétaire.
