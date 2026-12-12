"use client";

import { useMemo, useState } from "react";
import { MatchInput, predictMatch, percent } from "@/lib/engine";

const demoMatches: MatchInput[] = [
  { id: "m1", home: "Paris FC", away: "Lyon", competition: "Ligue 1 · Démo", kickoff: "Exemple — date fictive", homeAttack: 1.05, homeDefense: 0.98, awayAttack: 1.18, awayDefense: 0.92, dataQuality: 0.82 },
  { id: "m2", home: "Lille", away: "Monaco", competition: "Ligue 1 · Démo", kickoff: "Exemple — date fictive", homeAttack: 1.16, homeDefense: 0.86, awayAttack: 1.10, awayDefense: 0.95, dataQuality: 0.76 },
  { id: "m3", home: "Marseille", away: "Rennes", competition: "Ligue 1 · Démo", kickoff: "Exemple — date fictive", homeAttack: 1.22, homeDefense: 1.04, awayAttack: 1.02, awayDefense: 1.08, dataQuality: 0.58 }
];

export default function Home() {
  const [minimum, setMinimum] = useState(20);
  const predictions = useMemo(() => demoMatches.map(predictMatch), []);
  const filtered = predictions.filter(p => Math.max(p.homeWinAndBtts, p.awayWinAndBtts) * 100 >= minimum);
  const selected = filtered.filter(p => p.recommendation !== "AUCUNE");

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">ZG</span><span>ZERO <b>GOALS AI</b></span></a>
        <span className="demo-pill"><i /> MODE DÉMO</span>
      </header>

      <section className="hero">
        <div className="eyebrow">LABORATOIRE D’ANALYSE FOOTBALL</div>
        <h1>Décider avec les <em>données.</em></h1>
        <p>Un moteur probabiliste focalisé sur deux marchés : victoire à domicile + les deux équipes marquent, ou victoire à l’extérieur + les deux équipes marquent.</p>
        <div className="market-row"><span>1 + GG <small>DOMICILE & BTTS</small></span><span>2 + GG <small>EXTÉRIEUR & BTTS</small></span></div>
      </section>

      <section className="stats">
        <article><span>RENCONTRES ANALYSÉES</span><strong>{predictions.length.toString().padStart(2, "0")}</strong><small>Exemples fictifs</small></article>
        <article><span>SÉLECTIONS RETENUES</span><strong>{selected.length.toString().padStart(2, "0")}</strong><small>Après filtres qualité</small></article>
        <article><span>SEUIL MINIMUM</span><strong>{minimum}%</strong><small>Probabilité estimée</small></article>
      </section>

      <section className="panel">
        <div className="panel-head"><div><div className="eyebrow">CENTRE DE CONTRÔLE</div><h2>Analyse des rencontres</h2></div><span className="live-tag">MOTEUR POISSON · LOCAL</span></div>
        <div className="filter"><label htmlFor="threshold">Seuil d’affichage de la probabilité : <b>{minimum}%</b></label><input id="threshold" type="range" min="10" max="45" step="1" value={minimum} onChange={e => setMinimum(Number(e.target.value))}/></div>
        <div className="match-list">
          {filtered.map(match => (
            <article className="match" key={match.id}>
              <div className="match-meta"><span>{match.competition}</span><span>{match.kickoff}</span></div>
              <div className="teams"><strong>{match.home}</strong><span>VS</span><strong>{match.away}</strong></div>
              <div className="prob-grid">
                <div><small>1 + GG</small><b>{percent(match.homeWinAndBtts)}</b></div>
                <div><small>N + GG</small><b>{percent(match.drawAndBtts)}</b></div>
                <div><small>2 + GG</small><b>{percent(match.awayWinAndBtts)}</b></div>
              </div>
              <div className="result-line"><span>Signal du moteur</span><b className={match.recommendation === "AUCUNE" ? "muted" : "signal"}>{match.recommendation}</b></div>
              {match.warning && <p className="warning">{match.warning}</p>}
            </article>
          ))}
          {filtered.length === 0 && <p className="empty">Aucune rencontre ne correspond au seuil. C’est volontaire : le moteur ne force pas de sélection.</p>}
        </div>
      </section>

      <section className="disclaimer"><b>Transparence des données</b><p>Cette première version utilise des paramètres de démonstration fictifs. Les probabilités affichées ne sont pas des pronostics réels et ne doivent pas guider une mise. Aucune source live n’est encore connectée, aucun pari n’est placé et aucun gain n’est garanti.</p></section>
      <footer>ZERO GOALS AI <span>·</span> MVP 0.1.0 <span>·</span> Analyse, pas certitude.</footer>
    </main>
  );
}
