import React from 'react';

interface RestAreaModalProps {
  cycleDriveMinutes?: number;
  vigilance?: number;
  onTakeRest: () => void;
  onClose: () => void;
}

export const RestAreaModal: React.FC<RestAreaModalProps> = ({
  cycleDriveMinutes = 0,
  vigilance = 100,
  onTakeRest,
  onClose,
}) => {
  const remainingBeforeMax = Math.max(0, 270 - cycleDriveMinutes);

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
          maxWidth: '620px',
          background: '#071728',
          border: '3px solid #f59e0b',
          boxShadow: '0 0 22px rgba(245, 158, 11, 0.25), 6px 6px 0 #030712',
          padding: '22px 24px',
          color: '#f8fafc',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '12px',
          }}
        >
          <div style={{ fontFamily: 'var(--font-pixel)', fontSize: '12px', color: '#fbbf24' }}>
            ☕ 3. AIRE DE REPOS &amp; CHRONOTACHYGRAPHE RSE
          </div>
          <button
            type="button"
            className="retro-btn"
            style={{ padding: '5px 10px', fontSize: '10px' }}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <p style={{ margin: '0 0 14px 0', fontSize: '22px', color: '#e2e8f0', lineHeight: 1.35 }}>
          Temps restant avant plafond 04h30 du cycle :{' '}
          <strong style={{ color: remainingBeforeMax <= 15 ? '#f87171' : '#4ade80' }}>
            {remainingBeforeMax} min
          </strong>{' '}
          • Vigilance actuelle : <strong style={{ color: '#facc15' }}>{Math.round(vigilance)}%</strong>.
        </p>

        <div
          style={{
            background: '#050e1a',
            border: '2px solid #2c4363',
            padding: '12px 14px',
            marginBottom: '18px',
            fontSize: '20px',
            color: '#cbd5e1',
          }}
        >
          Une pause légale de <strong>45 minutes</strong> remet le compteur du cycle en cours à{' '}
          <strong>00h00</strong> et restaure la vigilance à <strong>100%</strong>.
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button type="button" className="retro-btn" onClick={onClose}>
            FERMER
          </button>
          <button
            type="button"
            onClick={onTakeRest}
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
            ☕ EFFECTUER LA PAUSE (45 MIN)
          </button>
        </div>
      </div>
    </div>
  );
};