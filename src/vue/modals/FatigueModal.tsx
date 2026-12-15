import React from 'react';

interface FatigueModalProps {
  driverName?: string;
  cycleDriveMinutes?: number;
  vigilance?: number;
  isOverLimit?: boolean;
  onTakeRest: () => void;
  onContinueDespiteFatigue?: () => void;
  onContinueDriving?: () => void;
}

function formatChrono(minutes: number): string {
  const safe = Math.max(0, Math.floor(minutes));
  const h = String(Math.floor(safe / 60)).padStart(2, '0');
  const m = String(safe % 60).padStart(2, '0');
  return `${h}h${m}`;
}

export const FatigueModal: React.FC<FatigueModalProps> = ({
  driverName = 'Alex',
  cycleDriveMinutes = 255,
  vigilance = 18,
  isOverLimit: overLimitProp,
  onTakeRest,
  onContinueDespiteFatigue,
  onContinueDriving,
}) => {
  const isOverLimit = overLimitProp ?? cycleDriveMinutes > 270;
  const chronoLabel = formatChrono(cycleDriveMinutes);
  const handleContinue = onContinueDespiteFatigue || onContinueDriving || (() => {});

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(2, 6, 14, 0.78)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 65,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '680px',
          background: isOverLimit ? '#24090d' : '#1e1406',
          border: `3px solid ${isOverLimit ? '#f87171' : '#f59e0b'}`,
          boxShadow: isOverLimit
            ? '0 0 24px rgba(239, 68, 68, 0.35), 6px 6px 0 #030712'
            : '0 0 24px rgba(245, 158, 11, 0.3), 6px 6px 0 #030712',
          padding: '24px 26px',
          textAlign: 'center',
          color: '#f8fafc',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '5px 12px',
            border: `2px solid ${isOverLimit ? '#ef4444' : '#f59e0b'}`,
            background: isOverLimit ? 'rgba(127, 29, 29, 0.55)' : 'rgba(120, 53, 15, 0.55)',
            color: isOverLimit ? '#fca5a5' : '#fbbf24',
            fontFamily: 'var(--font-pixel)',
            fontSize: '10px',
            marginBottom: '14px',
          }}
        >
          {isOverLimit
            ? `🚨 INFRACTION RSE : 04H30 DÉPASSÉE !`
            : `⚠ PAUSE OBLIGATOIRE RECOMMANDÉE (${chronoLabel})`}
        </div>

        {isOverLimit ? (
          <>
            <h2
              style={{
                margin: '0 0 12px 0',
                fontFamily: 'var(--font-pixel)',
                fontSize: '15px',
                lineHeight: 1.45,
                color: '#f87171',
              }}
            >
              Limite légale de conduite dépassée ({chronoLabel}) !
            </h2>
            <p style={{ margin: '0 0 22px 0', fontSize: '23px', lineHeight: 1.35, color: '#e2e8f0' }}>
              Infraction enregistrée sur le chronotachygraphe (
              <strong style={{ color: '#f87171' }}>-15 pts</strong>). Chaque tranche de 15 min
              supplémentaire coûte <strong style={{ color: '#f87171' }}>-5 pts</strong> et fait
              chuter votre vigilance vers <strong style={{ color: '#f87171' }}>0 %</strong>.
            </p>
          </>
        ) : (
          <>
            <h2
              style={{
                margin: '0 0 10px 0',
                fontSize: '27px',
                lineHeight: 1.3,
                color: '#f8fafc',
                fontWeight: 600,
              }}
            >
              « Attention <span style={{ color: '#facc15' }}>{driverName}</span>, vous approchez
              des <span style={{ color: '#f87171' }}>4h30</span> de conduite ! Que faites-vous ? »
            </h2>
            <p style={{ margin: '0 0 22px 0', fontSize: '22px', color: '#cbd5e1' }}>
              Chrono cycle : <strong style={{ color: '#facc15' }}>{chronoLabel}</strong> • Vigilance
              actuelle : <strong style={{ color: '#facc15' }}>{Math.round(vigilance)}%</strong>
            </p>
          </>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '14px',
          }}
        >
          <button
            type="button"
            onClick={onTakeRest}
            style={{
              background: '#06331b',
              border: '2px solid #22c55e',
              boxShadow: '3px 3px 0 #04070d',
              padding: '14px 16px',
              cursor: 'pointer',
              color: '#dcfce7',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: '11px',
                color: '#4ade80',
                marginBottom: '6px',
              }}
            >
              {isOverLimit ? '☕ PRENDRE LA PAUSE 45 MIN' : "🟢 ☕ S'ARRÊTER À L'AIRE"}
            </div>
            <div style={{ fontSize: '20px', lineHeight: 1.25 }}>
              {isOverLimit
                ? "Stopper l'infraction et récupérer 100 %"
                : 'Pause légale 45 min (+3 pts Sécurité)'}
            </div>
          </button>

          <button
            type="button"
            onClick={handleContinue}
            style={{
              background: isOverLimit ? '#0b1320' : '#3b0a12',
              border: `2px solid ${isOverLimit ? '#ef4444' : '#fb7185'}`,
              boxShadow: '3px 3px 0 #04070d',
              padding: '14px 16px',
              cursor: 'pointer',
              color: '#fecdd3',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: '11px',
                color: isOverLimit ? '#fbbf24' : '#fda4af',
                marginBottom: '6px',
              }}
            >
              {isOverLimit ? '⚠ CONTINUER EN INFRACTION' : '🔴 🚚 CONTINUER'}
            </div>
            <div style={{ fontSize: '20px', lineHeight: 1.25 }}>
              {isOverLimit
                ? '-5 pts toutes les 15 min supplémentaires'
                : 'Infraction RSE (-15 pts) dès 04h30 dépassée'}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};