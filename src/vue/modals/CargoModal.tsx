import React from 'react';
import {
  COLD_MAX_C,
  COLD_MIN_C,
  MAX_AXLE_LOAD_TONS,
  MAX_PTAC_TONS,
} from '../../moteur/useConduiteMoteur';

interface CargoModalProps {
  colisRemaining?: number;
  colisDeliveredCount?: number;
  lastDeliveryAmount?: number | null;
  atDeliveryPoint?: boolean;
  deliveryPointName?: string | null;
  requiredDeliveryAmount?: number;
  cargoTons?: number;
  totalWeightTons?: number;
  estimatedMaxAxleTons?: number;
  weightCompliant?: boolean;
  fridgeTempC?: number;
  fridgeAlarm?: boolean;
  onConfirmDelivery?: () => void;
  onSetFridgeTemp?: (tempC: number) => void;
  onClose: () => void;
}

export const CargoModal: React.FC<CargoModalProps> = ({
  colisRemaining = 18,
  colisDeliveredCount = 0,
  lastDeliveryAmount = null,
  atDeliveryPoint = false,
  deliveryPointName = null,
  requiredDeliveryAmount = 0,
  cargoTons = 6.3,
  totalWeightTons = 17.8,
  estimatedMaxAxleTons = 8.1,
  weightCompliant = true,
  fridgeTempC = 2.0,
  fridgeAlarm = false,
  onConfirmDelivery,
  onSetFridgeTemp,
  onClose,
}) => {
  const tempRiseRatePerSimMin = Number(
    (0.012 * Math.max(0.25, totalWeightTons / 10)).toFixed(3)
  );
  const outOfColdRange = fridgeTempC < COLD_MIN_C || fridgeTempC > COLD_MAX_C;
  const qtyToDrop = Math.min(colisRemaining, Math.max(1, Math.min(5, requiredDeliveryAmount || 1)));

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
          maxWidth: '700px',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#071728',
          border: '3px solid #22c55e',
          boxShadow: '0 0 22px rgba(34, 197, 94, 0.25), 6px 6px 0 #030712',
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
            marginBottom: '16px',
          }}
        >
          <div style={{ fontFamily: 'var(--font-pixel)', fontSize: '12px', color: '#4ade80' }}>
            📦 COLIS, POIDS &amp; TEMPÉRATURE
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

        {/* 1. Stock & consigne de dépôt imposée par le point de livraison (1 à 5 colis max) */}
        <div
          style={{
            background: '#050e1a',
            border: `2px solid ${atDeliveryPoint ? '#22c55e' : '#2c4363'}`,
            padding: '14px',
            marginBottom: '14px',
          }}
        >
          <div style={{ fontSize: '21px', marginBottom: '8px' }}>
            Colis à bord : <strong style={{ color: '#38bdf8' }}>{colisRemaining} colis</strong> •
            Déjà livrés : <strong style={{ color: '#4ade80' }}>{colisDeliveredCount}</strong>
            {lastDeliveryAmount !== null && (
              <span style={{ color: '#fbbf24' }}> (dernier dépôt : {lastDeliveryAmount} colis)</span>
            )}
          </div>

          {atDeliveryPoint && colisRemaining > 0 ? (
            <>
              <div
                style={{
                  background: 'rgba(20, 83, 45, 0.45)',
                  border: '2px solid #4ade80',
                  padding: '10px 12px',
                  marginBottom: '12px',
                  fontSize: '19px',
                  color: '#dcfce7',
                }}
              >
                📍 Point de livraison : <strong>{deliveryPointName || 'Étape client'}</strong>.
                <br />
                Consigne du point : vous devez déposer{' '}
                <strong style={{ color: '#facc15' }}>{qtyToDrop} colis</strong> ici (entre 1 et 5
                colis max).
              </div>

              {onConfirmDelivery && (
                <button
                  type="button"
                  className="retro-btn"
                  style={{
                    background: '#14532d',
                    borderColor: '#4ade80',
                    color: '#dcfce7',
                  }}
                  onClick={onConfirmDelivery}
                >
                  🚚 DÉPOSER {qtyToDrop} COLIS DEMANDÉS
                </button>
              )}
            </>
          ) : (
            <div style={{ fontSize: '18px', color: '#94a3b8' }}>
              {colisRemaining > 0
                ? 'En circulation : le point de livraison indiquera combien de colis déposer (1 à 5 max) à l’arrivée.'
                : 'Tous les colis de la tournée ont été livrés.'}
            </div>
          )}
        </div>

        {/* 2. Poids */}
        <div
          style={{
            background: weightCompliant ? '#051624' : '#2b090d',
            border: `2px solid ${weightCompliant ? '#38bdf8' : '#ef4444'}`,
            padding: '12px 14px',
            marginBottom: '14px',
            fontSize: '20px',
          }}
        >
          Poids des colis : <strong>{cargoTons} t</strong> • Poids total camion :{' '}
          <strong>{totalWeightTons} t</strong> / PTAC max <strong>{MAX_PTAC_TONS} t</strong> • Essieu
          max estimé : <strong>{estimatedMaxAxleTons} t</strong> /{' '}
          <strong>{MAX_AXLE_LOAD_TONS} t</strong>{' '}
          <span style={{ color: weightCompliant ? '#4ade80' : '#fca5a5' }}>
            {weightCompliant ? '(CONFORME)' : '(SURCHARGE !)'}
          </span>
        </div>

        {/* 3. Régulation de la température */}
        <div
          style={{
            background: fridgeAlarm || outOfColdRange ? '#2b090d' : '#050e1a',
            border: `2px solid ${fridgeAlarm || outOfColdRange ? '#ef4444' : '#22d3ee'}`,
            padding: '14px',
            marginBottom: '18px',
          }}
        >
          <div style={{ fontSize: '21px', marginBottom: '6px' }}>
            ❄️ Température actuelle : <strong>{fridgeTempC}°C</strong> (plage cible : {COLD_MIN_C}°C
            à {COLD_MAX_C}°C)
          </div>
          <div style={{ fontSize: '18px', color: '#94a3b8', marginBottom: '12px' }}>
            Hausse liée au poids : +{tempRiseRatePerSimMin}°C / min de conduite (plus le camion est
            lourd, plus la température monte vite).
          </div>

          {onSetFridgeTemp && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                className="retro-btn"
                onClick={() => onSetFridgeTemp(fridgeTempC - 0.5)}
              >
                -0.5°C
              </button>
              <button
                type="button"
                className="retro-btn"
                onClick={() => onSetFridgeTemp(2.0)}
              >
                ❄ RÉGLER À 2.0°C
              </button>
              <button
                type="button"
                className="retro-btn"
                onClick={() => onSetFridgeTemp(fridgeTempC + 0.5)}
              >
                +0.5°C
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#14532d',
              border: '2px solid #4ade80',
              padding: '10px 16px',
              cursor: 'pointer',
              fontFamily: 'var(--font-pixel)',
              fontSize: '10px',
              color: '#dcfce7',
            }}
          >
            FERMER ✓
          </button>
        </div>
      </div>
    </div>
  );
};