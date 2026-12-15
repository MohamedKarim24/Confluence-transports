import React, { useState } from 'react';
import { GameMode } from '../modeles/conduiteTypes';

interface EcranAccueilProps {
  hasSavedGame: boolean;
  onStartMode: (mode: GameMode) => void;
  onContinue: () => void;
  muted?: boolean;
  onToggleMute?: () => void;
}

type OngletDroit = 'feuille' | 'regles' | 'mission';

export const EcranAccueil: React.FC<EcranAccueilProps> = ({
  hasSavedGame,
  onStartMode,
  onContinue,
  muted = false,
  onToggleMute,
}) => {
  const [ongletDroit, setOngletDroit] = useState<OngletDroit>('feuille');

  return (
    <div className="accueil-wrapper scanlines-overlay">
      <div className="accueil-grid">
        {/* Colonne gauche : Titre, badge chauffeur, modes et boutons utilitaires */}
        <div>
          <h1 className="titre-confluence">CONFLUENCE</h1>
          <div className="titre-transports">TRANSPORTS</div>

          <div className="badge-chauffeur-rouge">CHAUFFEUR N° 047 • ALEX</div>

          <div className="liste-modes-accueil">
            <button
              type="button"
              className="carte-mode-btn carte-mode--vert"
              onClick={() => onStartMode('standard')}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span aria-hidden="true">🚚</span>
                <span>NOUVELLE TOURNÉE</span>
              </span>
              <span style={{ fontSize: '10px', color: '#86efac' }}>STANDARD (08H30)</span>
            </button>

            <button
              type="button"
              className="carte-mode-btn carte-mode--creme"
              disabled={!hasSavedGame}
              onClick={onContinue}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span aria-hidden="true">▶</span>
                <span>CONTINUER</span>
              </span>
              <span style={{ fontSize: '10px', color: '#334155' }}>
                {hasSavedGame ? 'SAUVEGARDE LOCALE' : 'AUCUNE SAUVEGARDE'}
              </span>
            </button>

            <button
              type="button"
              className="carte-mode-btn carte-mode--creme"
              onClick={() => onStartMode('training')}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span aria-hidden="true">🎓</span>
                <span>MODE ENTRAÎNEMENT</span>
              </span>
              <span style={{ fontSize: '10px', color: '#15803d' }}>GUIDÉ &amp; SÉCURISÉ</span>
            </button>

            <button
              type="button"
              className="carte-mode-btn carte-mode--defi"
              onClick={() => onStartMode('challenge')}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span aria-hidden="true">⚡</span>
                <span>MODE DÉFI JURY</span>
              </span>
              <span style={{ fontSize: '10px', color: '#b91c1c' }}>ANOMALIES &amp; CRISES</span>
            </button>

            <div className="barre-utilitaires-accueil">
              <button
                type="button"
                className="btn-utilitaire-creme"
                onClick={() =>
                  setOngletDroit((prev) => (prev === 'regles' ? 'feuille' : 'regles'))
                }
              >
                <span aria-hidden="true">📋</span>
                <span>RÈGLES</span>
              </button>

              <button
                type="button"
                className="btn-utilitaire-creme"
                onClick={() => {
                  if (onToggleMute) onToggleMute();
                }}
              >
                <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
                <span>SON : {muted ? 'OFF' : 'ON'}</span>
              </button>

              <button
                type="button"
                className="btn-utilitaire-creme"
                onClick={() =>
                  setOngletDroit((prev) => (prev === 'mission' ? 'feuille' : 'mission'))
                }
              >
                <span aria-hidden="true">ℹ</span>
                <span>MISSION</span>
              </button>
            </div>
          </div>
        </div>

        {/* Colonne droite : Panneau cyan "FEUILLE DE ROUTE — DÉPÔT LYON" */}
        <aside className="panneau-feuille-route" aria-label="Feuille de route">
          <div className="feuille-route-header">
            <span aria-hidden="true">🖥️</span>
            <span>
              {ongletDroit === 'feuille' && 'FEUILLE DE ROUTE — DÉPÔT LYON'}
              {ongletDroit === 'regles' && 'RÈGLES RÉGLEMENTAIRES TRANSPORT'}
              {ongletDroit === 'mission' && 'OBJECTIF DE LA SIMULATION'}
            </span>
          </div>

          {ongletDroit === 'feuille' && (
            <>
              <p style={{ margin: '0 0 8px 0', fontSize: '23px', lineHeight: 1.35 }}>
                Bienvenue <strong style={{ color: '#facc15' }}>Alex</strong>. Avant de quitter le
                dépôt, effectuez obligatoirement le{' '}
                <strong style={{ color: '#38bdf8' }}>Tour du camion</strong> (5 points de
                contrôle).
              </p>

              <div className="feuille-route-encadre">
                <div style={{ fontSize: '21px', lineHeight: 1.3 }}>
                  <span style={{ color: '#4ade80', fontWeight: 700 }}>🚚 Standard :</span>{' '}
                  08h30 de conduite sur 2 cycles + pause 45 min.
                </div>
                <div style={{ fontSize: '21px', lineHeight: 1.3 }}>
                  <span style={{ color: '#facc15', fontWeight: 700 }}>🎓 Entraînement :</span>{' '}
                  Moniteur pas-à-pas, 0 pénalité, arrêt auto RSE.
                </div>
                <div style={{ fontSize: '21px', lineHeight: 1.3 }}>
                  <span style={{ color: '#fb923c', fontWeight: 700 }}>⚡ Défi Jury :</span>{' '}
                  Défaut caché à réparer + crises chronométrées (Score ≥ 90).
                </div>
              </div>
            </>
          )}

          {ongletDroit === 'regles' && (
            <div className="feuille-route-encadre" style={{ marginTop: 0 }}>
              <div style={{ fontSize: '18px', lineHeight: 1.35 }}>
                • <strong style={{ color: '#facc15' }}>1. Conduite &amp; repos (4 h 30) :</strong>{' '}
                Règl. (CE) 561/2006 &amp; (UE) 165/2006–165/2014, C. transp. art. L. 3312-1+ —
                pause continue ≥ 45 min (ou 15 + 30 min) après 4 h 30 max, chronotachygraphe
                numérique.
              </div>
              <div style={{ fontSize: '18px', lineHeight: 1.35 }}>
                • <strong style={{ color: '#4ade80' }}>2. Site &amp; masses (seuil 3 t) :</strong>{' '}
                C. trav. art. R. 4515-1 à 11 &amp; C. transp. art. D. 3222-1 — protocole écrit
                sur site ; ≥ 3 t : indications répartition/essieux par le transporteur ; &lt; 3 t :
                exécution sous sa responsabilité.
              </div>
              <div style={{ fontSize: '18px', lineHeight: 1.35 }}>
                • <strong style={{ color: '#fb923c' }}>3. Poids &amp; distances (50 m) :</strong>{' '}
                C. route art. R. 312-2 à R. 312-6, R. 412-2 &amp; R. 413-8/9 — respect PTAC &amp;
                charge essieu (12–13 t max), intervalle ≥ 50 m entre PL &gt; 3,5 t.
              </div>
              <div style={{ fontSize: '18px', lineHeight: 1.35 }}>
                • <strong style={{ color: '#38bdf8' }}>4. Chaîne du froid ATP :</strong> Accord
                ATP &amp; C. rural art. R. 231-59-1 à 7 — engins attestés et température maintenue
                (ex. 0 à 4 °C) enregistrée en continu.
              </div>
            </div>
          )}

          {ongletDroit === 'mission' && (
            <div className="feuille-route-encadre" style={{ marginTop: 0 }}>
              <div style={{ fontSize: '21px', lineHeight: 1.35 }}>
                Démonstration interactive pour le jury sur la prévention des risques routiers, la
                réglementation sociale européenne (RSE) et la gestion opérationnelle en cabine.
              </div>
              <div style={{ fontSize: '21px', lineHeight: 1.35, color: '#67e8f9' }}>
                Astuce : utilisez « +30 MIN » ou « x1 / x3 » en cours de tournée pour tester
                rapidement les seuils RSE, les points de livraison et les événements.
              </div>
            </div>
          )}
        </aside>
      </div>

      <footer className="pied-accueil">
        <span>CONFLUENCE TRANSPORTS • SIMULATION SÉCURITÉ ROUTIÈRE</span>
        <span>PROTOTYPE INTERACTIF • 16-BIT CABINE</span>
      </footer>
    </div>
  );
};