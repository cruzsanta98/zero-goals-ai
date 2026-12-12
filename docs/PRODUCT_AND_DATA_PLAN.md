# Product and data plan

## Markets
- 1 + GG: home team wins and both teams score.
- 2 + GG: away team wins and both teams score.
- Draw + GG is calculated for comparison only, never selected as a target market.

## Analysis pipeline
1. Retrieve scheduled fixtures and record provider, retrieval timestamp and competition coverage.
2. Retrieve recent team metrics, separating home and away performance.
3. Validate completeness, freshness, duplicate fixtures and impossible values.
4. Calculate expected goals and scoreline probabilities.
5. Aggregate exact scorelines into market probabilities.
6. Apply data-quality and minimum-probability gates. The system may return no pick.
7. Store immutable model version and probability snapshot before kickoff.
8. Import final scores from a trusted source and evaluate calibration/Brier score.

## Required inputs before a real recommendation
- At least 5 recent matches per team, ideally 10.
- Home/away split and goals for/against.
- Competition and kickoff time with timezone.
- Confirmed source and fetch timestamp.
- Absence/injury context only when supported by a reliable source.
- Odds are optional context, never a substitute for model validation.

## Data provider gate
No provider is connected in this scaffold. Before integration, verify in writing/documentation:
- free-tier availability from France;
- leagues and seasons covered;
- rate limits and attribution requirements;
- permitted storage and display;
- uptime and update cadence.

Do not scrape sites in violation of their terms. Never fill missing fixtures or statistics with invented values.

## Evaluation
Track predictions made before kickoff separately from retrospective analysis. Report sample size, Brier score, calibration buckets, hit rate and confidence intervals. Do not market the model as profitable without a sufficiently large, time-separated test set and realistic odds/closing-line comparison.

## Current limitations
The dashboard uses clearly labeled fictitious demo inputs. It is not a live fixture feed, does not recommend real matches, and cannot place bets.
