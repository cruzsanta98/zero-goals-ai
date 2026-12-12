"use client";

import { useEffect, useMemo, useState } from "react";
import { MatchInput, Prediction, predictMatch, percent } from "@/lib/engine";
import type { Fixture } from "@/lib/providers/types";

const demoMatches: MatchInput[] = [
  { id: "m1", home: "Paris FC", away: "Lyon", competition: "Ligue 1 · Démo", kickoff: "Exemple — date fictive", homeAttack: 1.05, homeDefense: 0.98, awayAttack: 1.18, awayDefense: 0.92, dataQuality: 0.82 },
  { id: "m2", home: "Lille", away: "Monaco", competition: "Ligue 1 · Démo", kickoff: "Exemple — date fictive", homeAttack: 1.16, homeDefense: 0.86, awayAttack: 1.10, awayDefense: 0.95, dataQuality: 0.76 },
  { id: "m3", home: "Marseille", away: "Rennes", competition: "Ligue 1 · Démo", kickoff: "Exemple — date fictive", homeAttack: 1.22, homeDefense: 1.04, awayAttack: 1.02, awayDefense: 1.08, dataQuality: 0.58 }
];

type ProviderState = "checking" | "demo" | "live" | "error";

function localDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit"
  }).format(new Date());
}

function statusLabel(status: Fixture["status"]) {
  return ({ scheduled: "À VENIR", live: "EN COURS", finished: "TERMINÉ", postponed: "REPORTÉ", unknown: "STATUT INCONNU" })[status];
}

export default function Home() {
  const [minimum, setMinimum] = useState(20);
  const [providerState, setProviderState] = useState<ProviderState>("checking");
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [providerMessage, setProviderMessage] = useState("");
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<Prediction | null>(null);
  const [analysisError, setAnalysisError] = useState("");

  const predictions = useMemo(() => demoMatches.map(predictMatch), []);
  const filtered = predictions.filter(p => Math.max(p.homeWinAndBtts, p.awayWinAndBtts) * 100 >= minimum);
  const selected = filtered.filter(p => p.recommendation !== "AUCUNE");

  useEffect(() => {
    let active = true;
    async function loadProvider() {
      try {
        const healthResponse = await fetch("/api/health", { cache: "no-store" });
        if (!healthResponse.ok) throw new Error("État du service indisponible.");
        const health = await healthResponse.json();
        if (!active) return;
        if (!health.providerConfigured) {
          setProviderState("demo");
          setProviderMessage("Aucune clé fournisseur configurée. Les exemples ci-dessous restent fictifs.");
          return;
        }
        const fixtureResponse = await fetch(`/api/fixtures?date=${localDate()}`, { cache: "no-store" });
        const payload = await fixtureResponse.json();
        if (!fixtureResponse.ok || !payload.ok) throw new Error(payload.message || "Impossible de charger les rencontres.");
        if (!active) return;
        setFixtures(payload.fixtures);
        setProviderState("live");
        setProviderMessage(`${payload.count} rencontre(s) réelle(s) reçue(s) depuis API-Football pour aujourd'hui.`);
      } catch (error) {
        if (!active) return;
        setProviderState("error");
        setProviderMessage(error instanceof Error ? error.message : "Erreur de connexion au fournisseur.");
      }
    }
    loadProvider();
    return () => { active = false; };
  }, []);

  async function analyzeFixture(fixtureId: string) {
    setAnalyzingId(fixtureId);
    setAnalysis(null);
    setAnalysisError("");
    try {
      const response = await fetch(`/api/analyze?fixtureId=${encodeURIComponent(fixtureId)}`, { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok || !payload.ok) throw new Error(payload.message || "Analyse indisponible.");
      setAnalysis(payload.prediction);
    } catch (error) {
      setAnalysisError(error instanceof Error ? error.message : "Erreur pendant l'analyse.");
    } finally {
      setAnalyzingId(null);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">ZG</span><span>ZERO <b>GOALS AI</b></span></a>
        <span className="demo-pill"><i /> {providerState === "live" ? "DONNÉES LIVE" : providerState === "checking" ? "CONNEXION…" : providerState === "error" ? "SOURCE INDISPONIBLE" : "MODE DÉMO"}</span>
      </header>

      <section className="hero">
        <div className="eyebrow">LABORATOIRE D’ANALYSE FOOTBALL</div>
        <h1>Décider avec les <em>données.</em></h1>
        <p>Un moteur probabiliste focalisé sur deux marchés : victoire à domicile + les deux équipes marquent, ou victoire à l’extérieur + les deux équipes marquent.</p>
        <div className="market-row"><span>1 + GG <small>DOMICILE & BTTS</small></span><span>2 + GG <small>EXTÉRIEUR & BTTS</small></span></div>
      </section>

      <section className="stats">
        <article><span>RENCONTRES ANALYSÉES</span><strong>{providerState === "live" ? fixtures.length.toString().padStart(2, "0") : predictions.length.toString().padStart(2, "0")}</strong><small>{providerState === "live" ? "Source réelle · API-Football" : "Exemples fictifs"}</small></article>
        <article><span>SÉLECTIONS RETENUES</span><strong>{providerState === "live" ? "—" : selected.length.toString().padStart(2, "0")}</strong><small>{providerState === "live" ? "Analyser une rencontre pour calculer" : "Après filtres qualité"}</small></article>
        <article><span>SEUIL MINIMUM</span><strong>{minimum}%</strong><small>Probabilité estimée · mode démo</small></article>
      </section>

      {providerState === "live" && (
        <section className="panel live-panel">
          <div className="panel-head"><div><div className="eyebrow">FLUX FOURNISSEUR</div><h2>Rencontres du jour</h2></div><span className="live-tag">API-FOOTBALL · LIVE</span></div>
          <p className="provider-message">{providerMessage}</p>
          <div className="fixture-list">
            {fixtures.map(fixture => (
              <article className="fixture" key={fixture.id}>
                <div><div className="match-meta"><span>{fixture.competition}</span><span>{statusLabel(fixture.status)}</span></div><div className="teams"><strong>{fixture.home}</strong><span>VS</span><strong>{fixture.away}</strong></div><small className="fixture-time">{new Date(fixture.kickoff).toLocaleString("fr-FR", { timeZone: "Europe/Paris", dateStyle: "short", timeStyle: "short" })}</small></div>
                <button className="analyze-button" disabled={analyzingId !== null || fixture.status !== "scheduled"} onClick={() => analyzeFixture(fixture.id)}>{analyzingId === fixture.id ? "ANALYSE…" : fixture.status === "scheduled" ? "ANALYSER" : "INDISPONIBLE"}</button>
              </article>
            ))}
            {fixtures.length === 0 && <p className="empty">Aucune rencontre reçue pour cette date.</p>}
          </div>
          {analysis && (
            <article className="analysis-result">
              <div className="eyebrow">RÉSULTAT DU MODÈLE · ESTIMATION EXPÉRIMENTALE</div>
              <h3>{analysis.home} — {analysis.away}</h3>
              <div className="prob-grid"><div><small>1 + GG</small><b>{percent(analysis.homeWinAndBtts)}</b></div><div><small>N + GG</small><b>{percent(analysis.drawAndBtts)}</b></div><div><small>2 + GG</small><b>{percent(analysis.awayWinAndBtts)}</b></div></div>
              <div className="result-line"><span>Signal du moteur</span><b className={analysis.recommendation === "AUCUNE" ? "muted" : "signal"}>{analysis.recommendation}</b></div>
              <p className="warning">Basé uniquement sur les moyennes saisonnières domicile/extérieur disponibles. Ce n'est pas une garantie ni un conseil de pari.</p>
            </article>
          )}
          {analysisError && <p className="warning">{analysisError}</p>}
        </section>
      )}

      {providerState === "error" && <section className="disclaimer"><b>Source réelle indisponible</b><p>{providerMessage} Les données fictives ne sont pas présentées comme des matchs réels.</p></section>}

      {providerState === "demo" && (
        <section className="panel">
          <div className="panel-head"><div><div className="eyebrow">CENTRE DE CONTRÔLE</div><h2>Analyse des rencontres</h2></div><span className="live-tag">MOTEUR POISSON · DÉMO</span></div>
          <div className="filter"><label htmlFor="threshold">Seuil d’affichage de la probabilité : <b>{minimum}%</b></label><input id="threshold" type="range" min="10" max="45" step="1" value={minimum} onChange={e => setMinimum(Number(e.target.value))}/></div>
          <div className="match-list">
            {filtered.map(match => (
              <article className="match" key={match.id}>
                <div className="match-meta"><span>{match.competition}</span><span>{match.kickoff}</span></div>
                <div className="teams"><strong>{match.home}</strong><span>VS</span><strong>{match.away}</strong></div>
                <div className="prob-grid"><div><small>1 + GG</small><b>{percent(match.homeWinAndBtts)}</b></div><div><small>N + GG</small><b>{percent(match.drawAndBtts)}</b></div><div><small>2 + GG</small><b>{percent(match.awayWinAndBtts)}</b></div></div>
                <div className="result-line"><span>Signal du moteur</span><b className={match.recommendation === "AUCUNE" ? "muted" : "signal"}>{match.recommendation}</b></div>
                {match.warning && <p className="warning">{match.warning}</p>}
              </article>
            ))}
            {filtered.length === 0 && <p className="empty">Aucune rencontre ne correspond au seuil. Le moteur ne force pas de sélection.</p>}
          </div>
        </section>
      )}

      {providerState === "checking" && <section className="disclaimer"><b>Vérification de la source</b><p>Connexion au service de données en cours. Les exemples ne sont pas affichés comme des résultats réels.</p></section>}
      {providerState === "demo" && <section className="disclaimer"><b>Transparence des données</b><p>{providerMessage} Ces probabilités ne sont pas des pronostics réels et ne doivent pas guider une mise. Aucune source live n’est encore connectée, aucun pari n’est placé et aucun gain n’est garanti.</p></section>}
      <footer>ZERO GOALS AI <span>·</span> MVP 0.3.0 <span>·</span> Analyse, pas certitude.</footer>
    </main>
  );
}
