import React from 'react';
import { ModeConfig } from '../../modeles/conduiteTypes';

interface DebriefModalProps {
  modeConfig?: ModeConfig;
  securityScore?: number;
  violationsCount?: number;
  totalDriveMinutes?: number;
  failReason?: string | null;
  scoreLogs?: any[];
  onRestart: () => void;
  onBackToTitle: () => void;
}

function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.floor(minutes));
  const h = String(Math.floor(safe / 60)).padStart(2, '0');
  const m = String(safe % 60).padStart(2, '0');
  return `${h}h${m}`;
}

export const DebriefModal: React.FC<DebriefModalProps> = ({
  modeConfig,
  securityScore = 100,
  violationsCount = 0,
  totalDriveMinutes = 0,
  failReason,
  scoreLogs = [],
  onRestart,
  onBackToTitle,
}) => {
  const passed = !failReason && securityScore >= 80 && violationsCount === 0;
  const modeAny = modeConfig as any;
  const modeText =
    modeAny?.label || modeAny?.title || modeAny?.name || modeAny?.id || '';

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
        zIndex: 75,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '760px',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#071728',
          border: '3px solid #22d3ee',
          boxShadow: '0 0 24px rgba(34, 211, 238, 0.3), 6px 6px 0 #030712',
          padding: '22px 24px',
          color: '#f8fafc',
        }}
      >
        <div
          style={{
            marginBottom: '14px',
            paddingBottom: '12px',
            borderBottom: '2px dashed rgba(34, 211, 238, 0.4)',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-pixel)',
              fontSize: '13px',
              color: '#67e8f9',
              marginBottom: '4px',
            }}
          >
            🏁 BILAN DE TOURNÉE {modeText ? `— ${String(modeText).toUpperCase()}` : ''}
          </div>
          <div style={{ fontSize: '21px', color: passed ? '#86efac' : '#fde047' }}>
            {failReason
              ? failReason
              : passed
              ? 'Évaluation satisfaisante : conduite sécurisée et conformité RSE respectée.'
              : 'Bilan terminé : vérifiez les points de sécurité et infractions enregistrées.'}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '10px',
            marginBottom: '16px',
          }}
        >
          <div style={{ background: '#050e1a', border: '2px solid #2c4363', padding: '10px 12px' }}>
            <div style={{ fontFamily: 'var(--font-pixel)', fontSize: '9px', color: '#94a3b8' }}>
              SCORE SÉCURITÉ
            </div>
            <div
              style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: '15px',
                color: securityScore >= 90 ? '#4ade80' : '#fbbf24',
                marginTop: '6px',
              }}
            >
              {securityScore}/100
            </div>
          </div>

          <div style={{ background: '#050e1a', border: '2px solid #2c4363', padding: '10px 12px' }}>
            <div style={{ fontFamily: 'var(--font-pixel)', fontSize: '9px', color: '#94a3b8' }}>
              TEMPS CONDUITE
            </div>
            <div
              style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: '15px',
                color: '#38bdf8',
                marginTop: '6px',
              }}
            >
              {formatDuration(totalDriveMinutes)}
            </div>
          </div>

          <div style={{ background: '#050e1a', border: '2px solid #2c4363', padding: '10px 12px' }}>
            <div style={{ fontFamily: 'var(--font-pixel)', fontSize: '9px', color: '#94a3b8' }}>
              INFRACTIONS RSE
            </div>
            <div
              style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: '15px',
                color: violationsCount === 0 ? '#4ade80' : '#f87171',
                marginTop: '6px',
              }}
            >
              {violationsCount}
            </div>
          </div>
        </div>

        <div
          style={{
            background: '#050e1a',
            border: '2px solid #1e3a5f',
            padding: '12px 14px',
            marginBottom: '18px',
            maxHeight: '200px',
            overflowY: 'auto',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-pixel)',
              fontSize: '10px',
              color: '#67e8f9',
              marginBottom: '8px',
            }}
          >
            JOURNAL CHRONOTACHYGRAPHE &amp; ÉVÉNEMENTS
          </div>
          {scoreLogs.length === 0 ? (
            <div style={{ fontSize: '20px', color: '#94a3b8' }}>
              Aucun événement enregistré sur cette session.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {scoreLogs.map((entry: any, idx: number) => (
                <div
                  key={entry?.id || idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '10px',
                    fontSize: '20px',
                    borderBottom: '1px solid rgba(51, 65, 85, 0.5)',
                    paddingBottom: '4px',
                  }}
                >
                  <span>{entry?.label || entry?.message || String(entry)}</span>
                  {typeof entry?.delta === 'number' && entry.delta !== 0 && (
                    <span
                      style={{
                        fontFamily: 'var(--font-pixel)',
                        fontSize: '10px',
                        color: entry.delta > 0 ? '#4ade80' : '#f87171',
                      }}
                    >
                      {entry.delta > 0 ? `+${entry.delta}` : entry.delta}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: '12px' }}>
          <button
            type="button"
            onClick={onBackToTitle}
            style={{
              background: '#0f172a',
              border: '2px solid #94a3b8',
              boxShadow: '3px 3px 0 #04070d',
              padding: '10px 14px',
              cursor: 'pointer',
              fontFamily: 'var(--font-pixel)',
              fontSize: '10px',
              color: '#e2e8f0',
            }}
          >
            ◀ MENU PRINCIPAL
          </button>

          <button
            type="button"
            onClick={onRestart}
            style={{
              background: '#14532d',
              border: '2px solid #22c55e',
              boxShadow: '3px 3px 0 #04070d',
              padding: '10px 16px',
              cursor: 'pointer',
              fontFamily: 'var(--font-pixel)',
              fontSize: '10px',
              color: '#dcfce7',
            }}
          >
            ↻ REJOUER LA TOURNÉE
          </button>
        </div>
      </div>
    </div>
  );
};