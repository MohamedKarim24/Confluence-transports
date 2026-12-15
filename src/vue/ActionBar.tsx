import React from 'react';
import { ActiveModal } from '../modeles/conduiteTypes';

interface ActionBarProps {
  inspectionCompleted: boolean;
  cycleDriveMinutes: number;
  onOpenModal: (modal: ActiveModal) => void;
  onBackToTitle: () => void;
}

export const ActionBar: React.FC<ActionBarProps> = ({
  inspectionCompleted,
  cycleDriveMinutes,
  onOpenModal,
  onBackToTitle,
}) => {
  const restReady = cycleDriveMinutes >= 255;

  return (
    <section
      style={{
        background: '#09111e',
        border: '2px solid #1e293b',
        padding: '12px 14px',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ fontFamily: 'var(--font-pixel)', fontSize: '10px', color: '#94a3b8' }}>
          👇 BARRE D&apos;ACTIONS PRINCIPALES (4 GROS BOUTONS)
        </div>

        <button
          type="button"
          className="retro-btn"
          style={{ fontSize: '9px', padding: '5px 10px' }}
          onClick={onBackToTitle}
        >
          ◀ MENU MODES
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '10px',
        }}
      >
        <button
          type="button"
          onClick={() => onOpenModal('inspection')}
          style={{
            background: '#061a2e',
            border: '2px solid #38bdf8',
            padding: '12px 14px',
            textAlign: 'left',
            cursor: 'pointer',
            color: '#f8fafc',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontFamily: 'var(--font-pixel)',
              fontSize: '11px',
              color: '#38bdf8',
              marginBottom: '6px',
            }}
          >
            <span>🔍 1. TOUR DU CAMION</span>
            {inspectionCompleted && <span style={{ color: '#4ade80' }}>✓</span>}
          </div>
          <div style={{ fontSize: '18px', color: '#cbd5e1' }}>
            (Vérifier pneus, feux, rétros)
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenModal('cargo')}
          style={{
            background: '#062617',
            border: '2px solid #22c55e',
            padding: '12px 14px',
            textAlign: 'left',
            cursor: 'pointer',
            color: '#f8fafc',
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
            📦 2. COLIS &amp; TEMPÉRATURE
          </div>
          <div style={{ fontSize: '18px', color: '#cbd5e1' }}>
            (Colis, poids &amp; froid 0–4 °C)
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenModal('rest')}
          style={{
            background: restReady ? '#3b1d06' : '#1b1407',
            border: `2px solid ${restReady ? '#fb923c' : '#d97706'}`,
            padding: '12px 14px',
            textAlign: 'left',
            cursor: 'pointer',
            color: '#f8fafc',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-pixel)',
              fontSize: '11px',
              color: '#fbbf24',
              marginBottom: '6px',
            }}
          >
            ☕ 3. PAUSE (45 MIN)
          </div>
          <div style={{ fontSize: '18px', color: '#cbd5e1' }}>
            (Clignote en <strong style={{ color: '#fb923c' }}>orange</strong> quand pause dispo)
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenModal('papers')}
          style={{
            background: '#0b172a',
            border: '2px solid #64748b',
            padding: '12px 14px',
            textAlign: 'left',
            cursor: 'pointer',
            color: '#f8fafc',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-pixel)',
              fontSize: '11px',
              color: '#e2e8f0',
              marginBottom: '6px',
            }}
          >
            📄 4. PAPIERS &amp; CABINE
          </div>
          <div style={{ fontSize: '18px', color: '#cbd5e1' }}>
            (Permis, carte FCO, gendarmerie)
          </div>
        </button>
      </div>
    </section>
  );
}; 