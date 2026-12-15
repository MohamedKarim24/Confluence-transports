import React from 'react';
import { INSPECTION_POINTS } from '../../referentiel';
import { GameMode, InspectionPoint } from '../../modeles/conduiteTypes';

interface InspectionModalProps {
  mode?: GameMode;
  checkedPoints: string[] | Record<string, boolean> | Set<string>;
  fixedAnomalies?: string[] | Record<string, boolean> | Set<string>;
  onInspectPoint: (point: InspectionPoint) => void;
  onFixAnomaly?: (point: InspectionPoint) => void;
  onValidate: () => void;
  onClose: () => void;
}

const POINT_ICONS: Record<string, string> = {
  mirrors: '🛡️',
  vest: '🦺',
  lights: '💡',
  extinguisher: '🧯',
  tires: '🛞',
};

function hasPoint(collection: any, id: string): boolean {
  if (!collection) return false;
  if (collection instanceof Set) return collection.has(id);
  if (Array.isArray(collection)) return collection.includes(id);
  if (typeof collection === 'object') return Boolean(collection[id]);
  return false;
}

export const InspectionModal: React.FC<InspectionModalProps> = ({
  mode,
  checkedPoints,
  fixedAnomalies,
  onInspectPoint,
  onFixAnomaly,
  onValidate,
  onClose,
}) => {
  const slots = INSPECTION_POINTS.slice(0, 5);
  const checkedCount = slots.filter((p) => hasPoint(checkedPoints, p.id)).length;
  const allChecked = checkedCount >= slots.length;

  const anomalyPoint =
    mode === 'challenge'
      ? slots.find((p) => p.hasAnomalyInChallenge && hasPoint(checkedPoints, p.id) && !hasPoint(fixedAnomalies, p.id))
      : undefined;

  const canValidate = allChecked && !anomalyPoint;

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
        zIndex: 60,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '780px',
          maxHeight: '92vh',
          overflowY: 'auto',
          background: '#071728',
          border: '3px solid #22d3ee',
          boxShadow: '0 0 24px rgba(34, 211, 238, 0.35), 6px 6px 0 #030712',
          padding: '20px 24px',
          color: '#f8fafc',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '6px',
          }}
        >
          <div style={{ fontFamily: 'var(--font-pixel)', fontSize: '12px', color: '#67e8f9' }}>
            🔍 1. TOUR DU CAMION (CONTRÔLE PRÉ-DÉPART)
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: '11px',
                padding: '6px 10px',
                background: '#050e1a',
                border: '2px solid #2c4363',
                color: allChecked ? '#4ade80' : '#e2e8f0',
              }}
            >
              {checkedCount} / {slots.length}
            </span>
            <button
              type="button"
              className="retro-btn"
              style={{ padding: '6px 10px', fontSize: '10px' }}
              onClick={onClose}
              aria-label="Fermer"
            >
              ✕
            </button>
          </div>
        </div>

        <p style={{ margin: '0 0 14px 0', fontSize: '23px', color: '#cbd5e1' }}>
          Cliquez sur les {slots.length} points de sécurité autour du véhicule.
        </p>

        <div style={{ borderTop: '2px dashed rgba(148, 163, 184, 0.35)', marginBottom: '16px' }} />

        <div
          style={{
            background: '#0b192c',
            border: '2px solid #1e3a5f',
            padding: '22px 18px',
            marginBottom: '16px',
          }}
        >
          {/* Ligne supérieure */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-around',
              gap: '12px',
              marginBottom: '16px',
            }}
          >
            {slots.slice(0, 2).map((point) => {
              const ok = hasPoint(checkedPoints, point.id);
              const icon = POINT_ICONS[point.id] ?? '🔹';
              return (
                <button
                  key={point.id}
                  type="button"
                  onClick={() => onInspectPoint(point)}
                  style={{
                    background: ok ? '#064e3b' : '#1e1305',
                    border: `2px solid ${ok ? '#22c55e' : '#f59e0b'}`,
                    color: ok ? '#dcfce7' : '#fef08a',
                    fontFamily: 'var(--font-pixel)',
                    fontSize: '10px',
                    padding: '9px 12px',
                    cursor: 'pointer',
                    boxShadow: '2px 2px 0 #04070d',
                  }}
                >
                  {icon} {point.label.toUpperCase()} {ok ? 'OK ✓' : '[VÉRIFIER]'}
                </button>
              );
            })}
          </div>

          {/* Silhouette pixel du camion */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              margin: '8px auto 14px auto',
              maxWidth: '420px',
            }}
          >
            <div
              style={{
                width: '84px',
                height: '66px',
                background: '#2563eb',
                border: '2px solid #1d4ed8',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '10px',
                  left: '14px',
                  width: '36px',
                  height: '22px',
                  background: '#93c5fd',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '-10px',
                  left: '14px',
                  width: '20px',
                  height: '20px',
                  background: '#0f172a',
                  border: '2px solid #475569',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '-10px',
                  right: '8px',
                  width: '20px',
                  height: '20px',
                  background: '#0f172a',
                  border: '2px solid #475569',
                }}
              />
            </div>

            <div
              style={{
                width: '190px',
                height: '78px',
                background: '#2563eb',
                border: '2px solid #1d4ed8',
                marginLeft: '4px',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <div style={{ width: '100%', height: '8px', background: '#38bdf8' }} />
              <div
                style={{
                  position: 'absolute',
                  bottom: '-10px',
                  right: '42px',
                  width: '20px',
                  height: '20px',
                  background: '#0f172a',
                  border: '2px solid #475569',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '-10px',
                  right: '12px',
                  width: '20px',
                  height: '20px',
                  background: '#0f172a',
                  border: '2px solid #475569',
                }}
              />
            </div>
          </div>

          {/* Ligne inférieure */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-around',
              gap: '12px',
              marginTop: '14px',
            }}
          >
            {slots.slice(2).map((point) => {
              const checked = hasPoint(checkedPoints, point.id);
              const isFault = Boolean(
                mode === 'challenge' &&
                  point.hasAnomalyInChallenge &&
                  checked &&
                  !hasPoint(fixedAnomalies, point.id)
              );
              const ok = checked && !isFault;
              const icon = POINT_ICONS[point.id] ?? '🔹';
              return (
                <button
                  key={point.id}
                  type="button"
                  onClick={() => onInspectPoint(point)}
                  style={{
                    background: isFault ? '#450a0a' : ok ? '#064e3b' : '#1e1305',
                    border: `2px solid ${isFault ? '#ef4444' : ok ? '#22c55e' : '#f59e0b'}`,
                    color: isFault ? '#fecaca' : ok ? '#dcfce7' : '#fef08a',
                    fontFamily: 'var(--font-pixel)',
                    fontSize: '10px',
                    padding: '9px 12px',
                    cursor: 'pointer',
                    boxShadow: '2px 2px 0 #04070d',
                  }}
                >
                  {icon} {point.label.toUpperCase()}{' '}
                  {isFault ? '[DÉFAUT !]' : ok ? 'OK ✓' : '[VÉRIFIER]'}
                </button>
              );
            })}
          </div>
        </div>

        {anomalyPoint && (
          <div
            style={{
              background: 'rgba(127, 29, 29, 0.5)',
              border: '2px solid #ef4444',
              padding: '14px 16px',
              marginBottom: '16px',
            }}
          >
            <div style={{ fontSize: '23px', color: '#fca5a5', marginBottom: '10px' }}>
              ⚠ Anomalie détectée : {anomalyPoint.anomalyLabel ?? anomalyPoint.label} !
            </div>
            {onFixAnomaly && (
              <button
                type="button"
                onClick={() => onFixAnomaly(anomalyPoint)}
                style={{
                  background: '#451a03',
                  border: '2px solid #f59e0b',
                  color: '#fef08a',
                  fontFamily: 'var(--font-pixel)',
                  fontSize: '10px',
                  padding: '9px 14px',
                  cursor: 'pointer',
                  boxShadow: '2px 2px 0 #04070d',
                }}
              >
                🔧 RÉPARER L&apos;ANOMALIE (+3 PTS)
              </button>
            )}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '12px',
          }}
        >
          <button
            type="button"
            disabled={!canValidate}
            onClick={onValidate}
            style={{
              background: canValidate ? '#15803d' : '#1e293b',
              border: `2px solid ${canValidate ? '#4ade80' : '#475569'}`,
              color: canValidate ? '#ffffff' : '#94a3b8',
              fontFamily: 'var(--font-pixel)',
              fontSize: '10px',
              padding: '10px 16px',
              cursor: canValidate ? 'pointer' : 'not-allowed',
            }}
          >
            VALIDER L&apos;INSPECTION ✓
          </button>
        </div>
      </div>
    </div>
  );
};