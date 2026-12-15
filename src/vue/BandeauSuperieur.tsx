import React from 'react';
import { ModeConfig } from '../modeles/conduiteTypes';

interface BandeauSuperieurProps {
  modeConfig: ModeConfig;
  cycleDriveMinutes: number;
  totalDriveMinutes: number;
  vigilance: number;
  securityScore: number;
  lastScoreDelta: { value: number; key: number } | null;
  isPaused: boolean;
  timeMultiplier: 1 | 3;
  muted: boolean;
  isDriving?: boolean;
  onTogglePause: () => void;
  onToggleSpeed: () => void;
  onAdvance30Min: () => void;
  onToggleMute: () => void;
  onOpenDebrief: () => void;
}

function formatHoursMinutes(totalMin: number): string {
  const safe = Math.max(0, Math.floor(totalMin));
  const h = String(Math.floor(safe / 60)).padStart(2, '0');
  const m = String(safe % 60).padStart(2, '0');
  return `${h}h${m}`;
}

export const BandeauSuperieur: React.FC<BandeauSuperieurProps> = ({
  modeConfig,
  cycleDriveMinutes,
  totalDriveMinutes,
  vigilance,
  securityScore,
  lastScoreDelta,
  isPaused,
  timeMultiplier,
  muted,
  isDriving = false,
  onTogglePause,
  onToggleSpeed,
  onAdvance30Min,
  onToggleMute,
  onOpenDebrief,
}) => {
  const clampedVigilance = Math.max(0, Math.min(100, vigilance));
  const totalSegments = 12;
  const activeSegments = Math.round((clampedVigilance / 100) * totalSegments);
  const progressRatio = Math.max(
    0,
    Math.min(1, totalDriveMinutes / Math.max(1, modeConfig.targetTotalMinutes))
  );

  const cycleDanger = cycleDriveMinutes >= 270;
  const cycleWarning = cycleDriveMinutes >= 255;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* Ligne 1 : Identité, Chauffeur, Score + Contrôles */}
      <header
        className="retro-box"
        style={{
          padding: '10px 14px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              padding: '6px 10px',
              border: '2px solid #22d3ee',
              background: '#07192c',
              fontFamily: 'var(--font-pixel)',
              fontSize: '10px',
              color: '#67e8f9',
            }}
          >
            [🚚 CONFLUENCE TRANSPORTS]
          </div>

          <div
            style={{
              padding: '6px 10px',
              border: '2px solid #334155',
              background: '#0b1320',
              fontFamily: 'var(--font-pixel)',
              fontSize: '10px',
              color: '#facc15',
            }}
          >
            CHAUFFEUR : 🧑 Alex
          </div>

          <div
            style={{
              position: 'relative',
              padding: '6px 10px',
              border: '2px solid #334155',
              background: '#0b1320',
              fontFamily: 'var(--font-pixel)',
              fontSize: '10px',
              color: securityScore >= 80 ? '#4ade80' : '#fbbf24',
            }}
          >
            SCORE SÉCURITÉ : {securityScore}/100 ⭐
            {lastScoreDelta && (
              <span
                key={lastScoreDelta.key}
                style={{
                  position: 'absolute',
                  top: '-10px',
                  right: '-14px',
                  padding: '2px 5px',
                  background: lastScoreDelta.value >= 0 ? '#14532d' : '#7f1d1d',
                  border: '1px solid',
                  borderColor: lastScoreDelta.value >= 0 ? '#4ade80' : '#f87171',
                  color: lastScoreDelta.value >= 0 ? '#86efac' : '#fca5a5',
                  fontSize: '9px',
                }}
              >
                {lastScoreDelta.value >= 0 ? `+${lastScoreDelta.value}` : lastScoreDelta.value}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <button type="button" className="retro-btn" onClick={onAdvance30Min}>
            ⏩ +30 MIN
          </button>
          <button type="button" className="retro-btn" onClick={onToggleSpeed}>
            ⚡ x{timeMultiplier}
          </button>
          <button type="button" className="retro-btn" onClick={onTogglePause}>
            {isPaused ? '▶ REPRENDRE' : '⏸ PAUSE'}
          </button>
          <button
            type="button"
            className="retro-btn"
            style={{
              borderColor: muted ? '#64748b' : '#f59e0b',
              color: muted ? '#94a3b8' : '#fbbf24',
            }}
            onClick={onToggleMute}
          >
            {muted ? '🔇 OFF' : '🔊 SON'}
          </button>
          <button
            type="button"
            className="retro-btn"
            style={{
              background: '#14532d',
              borderColor: '#22c55e',
              color: '#dcfce7',
            }}
            onClick={onOpenDebrief}
          >
            🏁 FIN TOURNÉE
          </button>
        </div>
      </header>

      {/* Ligne 2 : Vigilance par segments, Chrono conduite, Tournée & Statut */}
      <div
        className="retro-box"
        style={{
          padding: '8px 14px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          fontFamily: 'var(--font-pixel)',
          fontSize: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#cbd5e1' }}>VIGILANCE :</span>
          <div style={{ display: 'flex', gap: '2px', background: '#05080f', padding: '3px', border: '1px solid #334155' }}>
            {Array.from({ length: totalSegments }).map((_, idx) => {
              const filled = idx < activeSegments;
              const segColor =
                clampedVigilance > 45
                  ? '#22c55e'
                  : clampedVigilance > 15
                  ? '#f59e0b'
                  : '#ef4444';
              return (
                <span
                  key={idx}
                  style={{
                    width: '8px',
                    height: '12px',
                    background: filled ? segColor : '#1e293b',
                    display: 'inline-block',
                  }}
                />
              );
            })}
          </div>
          <span style={{ color: clampedVigilance > 45 ? '#4ade80' : '#fbbf24' }}>
            {Math.round(clampedVigilance)}%
          </span>
        </div>

        <div
          style={{
            padding: '5px 10px',
            border: '2px solid',
            borderColor: cycleDanger ? '#ef4444' : cycleWarning ? '#f59e0b' : '#2c4363',
            background: '#07111e',
            color: cycleDanger ? '#f87171' : cycleWarning ? '#fbbf24' : '#e2e8f0',
          }}
        >
          CHRONO CONDUITE : {formatHoursMinutes(cycleDriveMinutes)} / 04h30 max
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#cbd5e1' }}>
            TOURNÉE : {formatHoursMinutes(totalDriveMinutes)} /{' '}
            {formatHoursMinutes(modeConfig.targetTotalMinutes)}
          </span>
          <div
            style={{
              width: '72px',
              height: '10px',
              background: '#05080f',
              border: '1px solid #475569',
            }}
          >
            <div
              style={{
                width: `${Math.round(progressRatio * 100)}%`,
                height: '100%',
                background: '#38bdf8',
              }}
            />
          </div>
        </div>

        <div
          style={{
            padding: '5px 10px',
            border: '2px solid',
            borderColor: isDriving ? '#22c55e' : '#38bdf8',
            background: isDriving ? '#052e16' : '#082f49',
            color: isDriving ? '#86efac' : '#7dd3fc',
          }}
        >
          ● {isDriving ? 'Conduite normale' : 'Au dépôt (Arrêt)'}
        </div>
      </div>

      {/* Bandeau contextuel mode Défi Jury ou Entraînement */}
      {modeConfig.id === 'challenge' && (
        <div
          style={{
            padding: '7px 14px',
            background: 'rgba(127, 29, 29, 0.38)',
            border: '2px solid #dc2626',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            fontFamily: 'var(--font-pixel)',
            fontSize: '10px',
          }}
        >
          <span style={{ color: '#fca5a5' }}>
            ⚡ DÉFI JURY : Réparez l&apos;anomalie au dépôt, gérez les crises en 25s et terminez
            avec Score &gt;= 90 &amp; 0 infraction !
          </span>
          <span style={{ color: '#38bdf8' }}>OBJECTIF STRICT : SCORE &gt;= 90</span>
        </div>
      )}
    </div>
  );
};