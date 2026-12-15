import React from 'react';

interface PapersModalProps {
  papersVerified?: boolean;
  onTogglePapers?: () => void;
  onClose: () => void;
}

export const PapersModal: React.FC<PapersModalProps> = ({
  papersVerified = true,
  onTogglePapers,
  onClose,
}) => {
  const docs = [
    { titre: 'PERMIS POIDS LOURDS (CAT. C / EC)', statut: 'VALIDE • N° 74-982104' },
    { titre: 'CARTE QUALIFICATION CONDUCTEUR (FCO)', statut: 'À JOUR • EXP. 2028' },
    { titre: 'LETTRE DE VOITURE CMR & FEUILLE DE ROUTE', statut: 'CONFORME • DÉPÔT LYON' },
    { titre: 'CONTRÔLE TECHNIQUE & ASSURANCE PL', statut: 'VÉRIFIÉ EN CABINE' },
  ];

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
          maxWidth: '640px',
          background: '#071728',
          border: '3px solid #22d3ee',
          boxShadow: '0 0 22px rgba(34, 211, 238, 0.25), 6px 6px 0 #030712',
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
            marginBottom: '14px',
          }}
        >
          <div style={{ fontFamily: 'var(--font-pixel)', fontSize: '12px', color: '#67e8f9' }}>
            📄 4. PAPIERS DE BORD &amp; CABINE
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
          {docs.map((doc) => (
            <div
              key={doc.titre}
              style={{
                background: '#050e1a',
                border: '2px solid #2c4363',
                padding: '10px 14px',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span style={{ fontFamily: 'var(--font-pixel)', fontSize: '10px', color: '#e2e8f0' }}>
                {doc.titre}
              </span>
              <span style={{ fontFamily: 'var(--font-pixel)', fontSize: '9px', color: '#4ade80' }}>
                {doc.statut} ✓
              </span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
          {onTogglePapers ? (
            <button type="button" className="retro-btn" onClick={onTogglePapers}>
              {papersVerified ? '✓ DOSSIER VÉRIFIÉ' : 'VÉRIFIER LE DOSSIER'}
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#082f49',
              border: '2px solid #22d3ee',
              padding: '10px 16px',
              cursor: 'pointer',
              fontFamily: 'var(--font-pixel)',
              fontSize: '10px',
              color: '#e0f2fe',
            }}
          >
            FERMER LE DOSSIER
          </button>
        </div>
      </div>
    </div>
  );
};