import React from 'react';
import { CrisisEvent } from '../../modeles/conduiteTypes';

interface CrisisModalProps {
  crisis: CrisisEvent;
  secondsLeft: number;
  vigilance?: number;
  fridgeTempC?: number;
  totalWeightTons?: number;
  papersVerified?: boolean;
  onVerifyPapers?: () => void;
  onResolve: () => void;
  onClose: () => void;
}

export const CrisisModal: React.FC<CrisisModalProps> = ({
  crisis,
  secondsLeft,
  vigilance = 100,
  fridgeTempC = 2.0,
  totalWeightTons = 17.8,
  papersVerified = false,
  onVerifyPapers,
  onResolve,
  onClose,
}) => {
  const haystack = `${crisis.id ?? ''} ${crisis.title}`.toLowerCase();
  const isGendarmerie =
    haystack.includes('gendarmerie') ||
    haystack.includes('papier') ||
    haystack.includes('permis');
  const isColdAlert =
    haystack.includes('froid') ||
    haystack.includes('atp') ||
    haystack.includes('temp');
  const isArrimageOrMassAlert =
    haystack.includes('arrimage') ||
    haystack.includes('protocole') ||
    haystack.includes('ptac') ||
    haystack.includes('essieu') ||
    haystack.includes('charge');
  const isTrafficJam = haystack.includes('bouchon') || haystack.includes('travaux');

  const extra = crisis as CrisisEvent & { description?: string; detail?: string };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(2, 6, 14, 0.82)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 70,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '660px',
          background: '#18080c',
          border: '3px solid #ef4444',
          boxShadow: '0 0 24px rgba(239, 68, 68, 0.35), 6px 6px 0 #030712',
          padding: '22px 24px',
          color: '#f8fafc',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px',
          }}
        >
          <div style={{ fontFamily: 'var(--font-pixel)', fontSize: '12px', color: '#fca5a5' }}>
            ⚠ {crisis.title}
          </div>
          <span
            style={{
              fontFamily: 'var(--font-pixel)',
              fontSize: '11px',
              padding: '6px 10px',
              background: '#450a0a',
              border: '2px solid #f87171',
              color: '#fef08a',
            }}
          >
            {Math.max(0, Math.ceil(secondsLeft))}s
          </span>
        </div>

        <p style={{ fontSize: '21px', color: '#fee2e2', margin: '0 0 12px 0' }}>
          {extra.description ||
            extra.detail ||
            (isTrafficJam
              ? 'Ralentissement / bouchon : votre barre de fatigue diminue plus vite.'
              : crisis.title)}
        </p>

        {isGendarmerie && (
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.75)',
              border: '2px solid #38bdf8',
              padding: '12px 14px',
              marginBottom: '18px',
              fontSize: '19px',
              color: '#e0f2fe',
            }}
          >
            <div style={{ marginBottom: '8px', fontWeight: 'bold' }}>
              Documents à présenter au gendarme :
            </div>
            <div>• Permis de conduire (catégorie poids lourd)</div>
            <div>• Carte de qualification conducteur (FCO) &amp; carte chronotachygraphe</div>
            <div>• Certificat d&apos;immatriculation (carte grise) &amp; attestation d&apos;assurance</div>

            <div style={{ marginTop: '12px' }}>
              {papersVerified ? (
                <span style={{ color: '#4ade80' }}>
                  ✓ Papiers vérifiés : prêts à être présentés.
                </span>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#fbbf24' }}>⚠ Papiers non préparés.</span>
                  {onVerifyPapers && (
                    <button
                      type="button"
                      className="retro-btn"
                      style={{ fontSize: '10px', padding: '7px 12px' }}
                      onClick={onVerifyPapers}
                    >
                      PRÉPARER LES PAPIERS
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {!isGendarmerie && isColdAlert && (
          <div
            style={{
              background: 'rgba(8, 47, 73, 0.65)',
              border: '2px solid #22d3ee',
              padding: '12px 14px',
              marginBottom: '18px',
              fontSize: '19px',
              color: '#cffafe',
            }}
          >
            • Température : <strong>{fridgeTempC}°C</strong> (norme ATP : <strong>0 °C à 4 °C</strong>).
            <br />• Masse : <strong>{totalWeightTons} t</strong> (la température monte plus vite
            quand le camion est lourd).
          </div>
        )}

        {!isGendarmerie && !isColdAlert && isArrimageOrMassAlert && (
          <div
            style={{
              background: 'rgba(20, 83, 45, 0.35)',
              border: '2px solid #4ade80',
              padding: '12px 14px',
              marginBottom: '18px',
              fontSize: '19px',
              color: '#dcfce7',
            }}
          >
            • Protocole site (C. trav. R. 4515-1+) &amp; répartition des masses (seuil 3 t / PTAC
            &amp; essieux C. route R. 312-2+).
            <br />• Masse actuelle : <strong>{totalWeightTons} t</strong>.
          </div>
        )}

        {!isGendarmerie && !isColdAlert && !isArrimageOrMassAlert && isTrafficJam && (
          <div
            style={{
              background: 'rgba(127, 29, 29, 0.35)',
              border: '2px solid #f87171',
              padding: '12px 14px',
              marginBottom: '18px',
              fontSize: '19px',
              color: '#fecaca',
            }}
          >
            • Votre barre de fatigue diminue plus vite dans le bouchon (actuelle :{' '}
            <strong>{Math.round(vigilance)}%</strong>).
            <br />• Gardez vos distances de sécurité.
          </div>
        )}

        {!isGendarmerie && !isColdAlert && !isArrimageOrMassAlert && !isTrafficJam && (
          <div
            style={{
              background: 'rgba(127, 29, 29, 0.35)',
              border: '2px solid #f87171',
              padding: '12px 14px',
              marginBottom: '18px',
              fontSize: '19px',
              color: '#fecaca',
            }}
          >
            • Code de la route (art. R. 412-2) : maintenez au moins <strong>50 m</strong> entre
            poids lourds (&gt; 3,5 t).
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          {!isTrafficJam && (
            <button
              type="button"
              className="retro-btn"
              style={{ fontSize: '10px', padding: '9px 14px' }}
              onClick={onClose}
            >
              GARDER EN FOND
            </button>
          )}
          <button
            type="button"
            className="retro-btn"
            style={{
              background: '#14532d',
              borderColor: '#4ade80',
              color: '#dcfce7',
              fontSize: '10px',
              padding: '9px 14px',
            }}
            onClick={onResolve}
          >
            {isTrafficJam
              ? 'OK ✓'
              : isGendarmerie
                ? `PRÉSENTER LES PAPIERS (+${crisis.rewardPoints} PTS) ✓`
                : `VALIDER LA MANŒUVRE (+${crisis.rewardPoints} PTS) ✓`}
          </button>
        </div>
      </div>
    </div>
  );
};