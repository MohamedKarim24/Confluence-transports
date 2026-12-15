import React, { useEffect, useState } from 'react';

type SceneCrisis = {
  title: string;
  description?: string;
  detail?: string;
};

type SceneModalType =
  | 'inspection'
  | 'fatigue'
  | 'rest'
  | 'cargo'
  | 'papers'
  | 'crisis'
  | 'debrief'
  | null;

interface RoadSceneProps {
  isDriving: boolean;
  isPaused: boolean;
  timeMultiplier?: 1 | 3;
  inspectionCompleted: boolean;
  cycleDriveMinutes: number;
  vigilance: number;
  activeCrisis: SceneCrisis | null;
  crisisSecondsLeft: number;
  onOpenModal: (modal: SceneModalType) => void;
  onResolveCrisis: () => void;
  onStartDriving?: () => void;
}

function formatChrono(minutes: number): string {
  const safe = Math.max(0, Math.floor(minutes));
  const h = String(Math.floor(safe / 60)).padStart(2, '0');
  const m = String(safe % 60).padStart(2, '0');
  return `${h}h${m}`;
}

const PixelPineTree: React.FC<{ scale?: number; style?: React.CSSProperties }> = ({
  scale = 1,
  style,
}) => (
  <svg
    viewBox="0 0 24 36"
    width={Math.round(24 * scale)}
    height={Math.round(36 * scale)}
    shapeRendering="crispEdges"
    style={{ display: 'block', ...style }}
    aria-hidden="true"
  >
    <rect x="10" y="27" width="4" height="8" fill="#78350f" />
    <rect x="4" y="21" width="16" height="7" fill="#15803d" />
    <rect x="6" y="14" width="12" height="8" fill="#16a34a" />
    <rect x="8" y="7" width="8" height="8" fill="#22c55e" />
    <rect x="10" y="2" width="4" height="6" fill="#4ade80" />
  </svg>
);

const PixelRoundTree: React.FC<{ scale?: number; style?: React.CSSProperties }> = ({
  scale = 1,
  style,
}) => (
  <svg
    viewBox="0 0 26 32"
    width={Math.round(26 * scale)}
    height={Math.round(32 * scale)}
    shapeRendering="crispEdges"
    style={{ display: 'block', ...style }}
    aria-hidden="true"
  >
    <rect x="11" y="22" width="4" height="9" fill="#78350f" />
    <rect x="4" y="11" width="18" height="12" fill="#15803d" />
    <rect x="6" y="6" width="14" height="8" fill="#22c55e" />
    <rect x="8" y="4" width="8" height="4" fill="#4ade80" />
  </svg>
);

const PixelCarBack: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <svg
    viewBox="0 0 48 36"
    width="62"
    height="46"
    shapeRendering="crispEdges"
    style={{ display: 'block', filter: 'drop-shadow(0 4px 0 rgba(2,6,23,0.72))', ...style }}
    aria-label="Voiture bleue vue de dos"
  >
    <rect x="5" y="25" width="9" height="9" fill="#0f172a" />
    <rect x="34" y="25" width="9" height="9" fill="#0f172a" />
    <rect x="10" y="5" width="28" height="12" fill="#1d4ed8" />
    <rect x="12" y="7" width="24" height="8" fill="#93c5fd" />
    <rect x="4" y="15" width="40" height="14" fill="#2563eb" />
    <rect x="4" y="15" width="40" height="3" fill="#60a5fa" />
    <rect x="7" y="19" width="8" height="5" fill="#ef4444" />
    <rect x="33" y="19" width="8" height="5" fill="#ef4444" />
    <rect x="18" y="20" width="12" height="5" fill="#e2e8f0" />
    <rect x="6" y="27" width="36" height="3" fill="#1e3a8a" />
  </svg>
);

const PixelTruckBack: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <svg
    viewBox="0 0 68 56"
    width="90"
    height="74"
    shapeRendering="crispEdges"
    style={{ display: 'block', filter: 'drop-shadow(0 5px 0 rgba(2,6,23,0.78))', ...style }}
    aria-label="Camion vu de dos"
  >
    <rect x="8" y="45" width="12" height="9" fill="#0f172a" />
    <rect x="21" y="45" width="12" height="9" fill="#0f172a" />
    <rect x="35" y="45" width="12" height="9" fill="#0f172a" />
    <rect x="48" y="45" width="12" height="9" fill="#0f172a" />
    <rect x="7" y="4" width="54" height="41" fill="#f1f5f9" />
    <rect x="7" y="4" width="54" height="4" fill="#ffffff" />
    <rect x="33" y="8" width="2" height="30" fill="#94a3b8" />
    <rect x="11" y="10" width="18" height="22" fill="none" stroke="#cbd5e1" strokeWidth="2" />
    <rect x="39" y="10" width="18" height="22" fill="none" stroke="#cbd5e1" strokeWidth="2" />
    <rect x="9" y="36" width="10" height="6" fill="#ef4444" />
    <rect x="49" y="36" width="10" height="6" fill="#ef4444" />
    <rect x="22" y="37" width="24" height="5" fill="#facc15" />
  </svg>
);

export const RoadScene: React.FC<RoadSceneProps> = ({
  isDriving,
  isPaused,
  timeMultiplier = 1,
  inspectionCompleted,
  cycleDriveMinutes,
  vigilance,
  activeCrisis,
  crisisSecondsLeft,
  onOpenModal,
  onResolveCrisis,
  onStartDriving,
}) => {
  const [scrollDistance, setScrollDistance] = useState(0);

  useEffect(() => {
    if (!isDriving || isPaused) return;
    const timer = window.setInterval(() => {
      setScrollDistance((d) => (d + 4 * timeMultiplier) % 3200);
    }, 110);
    return () => window.clearInterval(timer);
  }, [isDriving, isPaused, timeMultiplier]);

  const dashOffset = -scrollDistance;

  return (
    <section className="retro-box" style={{ overflow: 'hidden', position: 'relative' }}>
      {/* Bande supérieure interne : bouton Zones cabine + alerte crise éventuelle */}
      <div
        style={{
          padding: '8px 12px',
          background: '#09111e',
          borderBottom: '2px solid #1e293b',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          position: 'relative',
          zIndex: 5,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            className="retro-btn"
            style={{ fontSize: '10px', padding: '6px 10px' }}
            onClick={() => onOpenModal('papers')}
          >
            🕹 Zones cabine
          </button>

          {isDriving && !isPaused && (
            <span
              style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: '9px',
                padding: '5px 8px',
                background: timeMultiplier === 3 ? '#271705' : '#082f49',
                border: `1px solid ${timeMultiplier === 3 ? '#f59e0b' : '#38bdf8'}`,
                color: timeMultiplier === 3 ? '#fbbf24' : '#7dd3fc',
              }}
            >
              VITESSE x{timeMultiplier}
            </span>
          )}
        </div>

        {activeCrisis && (
          <div
            style={{
              flex: '1 1 380px',
              background: 'rgba(127, 29, 29, 0.55)',
              border: '2px solid #ef4444',
              padding: '8px 12px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: '10px',
                  color: '#fca5a5',
                  marginBottom: '2px',
                }}
              >
                ⚠ {activeCrisis.title}
              </div>
              <div style={{ fontSize: '19px', color: '#fee2e2' }}>
                {activeCrisis.description || activeCrisis.detail || activeCrisis.title}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: '11px',
                  padding: '6px 8px',
                  background: '#450a0a',
                  border: '2px solid #f87171',
                  color: '#fef08a',
                }}
              >
                {Math.max(0, Math.ceil(crisisSecondsLeft))}s
              </span>
              <button
                type="button"
                className="retro-btn"
                style={{
                  background: '#14532d',
                  borderColor: '#4ade80',
                  color: '#dcfce7',
                  fontSize: '10px',
                }}
                onClick={onResolveCrisis}
              >
                RÉSOUDRE ➔
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Zone Pare-brise + Rétroviseurs latéraux */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '92px 1fr 92px',
          height: '330px',
          background: '#070d18',
          position: 'relative',
        }}
      >
        {/* Rétroviseur gauche */}
        <div
          style={{
            background: '#0b1320',
            borderRight: '3px solid #1e293b',
            padding: '12px 10px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              height: '210px',
              border: '3px solid #04070d',
              background: isDriving
                ? 'linear-gradient(180deg, #38bdf8 0%, #bae6fd 52%, #22c55e 53%, #475569 78%, #1e293b 100%)'
                : 'linear-gradient(180deg, #38bdf8 0%, #64748b 55%, #1e293b 100%)',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: '4px',
            }}
          >
            <span
              style={{
                width: '7px',
                height: '64px',
                background: vigilance < 40 ? '#ef4444' : '#991b1b',
                border: '1px solid #450a0a',
                display: 'inline-block',
              }}
            />
          </div>
        </div>

        {/* Pare-brise central : Scène 2D autoroute en perspective */}
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: '#0284c7',
          }}
        >
          <svg
            viewBox="0 0 800 330"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              display: 'block',
            }}
          >
            <defs>
              <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="55%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#e0f2fe" />
              </linearGradient>
              <linearGradient id="roadGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="45%" stopColor="#334155" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>

            <rect x="0" y="0" width="800" height="145" fill="url(#skyGrad)" />

            <rect x="120" y="28" width="54" height="10" fill="#f8fafc" opacity="0.85" />
            <rect x="132" y="22" width="30" height="6" fill="#f8fafc" opacity="0.85" />
            <rect x="560" y="38" width="66" height="11" fill="#f8fafc" opacity="0.8" />
            <rect x="576" y="31" width="34" height="7" fill="#f8fafc" opacity="0.8" />

            <path
              d="M0 132 Q110 92 230 128 T470 124 T700 128 L800 122 L800 148 L0 148 Z"
              fill="#60a5fa"
              opacity="0.72"
            />

            <rect x="0" y="142" width="800" height="188" fill="#22c55e" />
            <rect x="0" y="168" width="800" height="162" fill="#16a34a" />

            <polygon points="368,144 432,144 740,330 60,330" fill="url(#roadGrad)" />

            <polygon points="362,144 369,144 68,330 46,330" fill="#f8fafc" />
            <polygon points="431,144 438,144 754,330 732,330" fill="#f8fafc" />

            <line
              x1="384"
              y1="146"
              x2="235"
              y2="330"
              stroke="#e2e8f0"
              strokeWidth="3"
              strokeDasharray="14 18"
              strokeDashoffset={isDriving && !isPaused ? dashOffset : 0}
            />
            <line
              x1="400"
              y1="146"
              x2="400"
              y2="330"
              stroke="#facc15"
              strokeWidth="4"
              strokeDasharray="16 18"
              strokeDashoffset={isDriving && !isPaused ? dashOffset : 0}
            />
            <line
              x1="416"
              y1="146"
              x2="565"
              y2="330"
              stroke="#e2e8f0"
              strokeWidth="3"
              strokeDasharray="14 18"
              strokeDashoffset={isDriving && !isPaused ? dashOffset : 0}
            />

            <polygon points="444,144 449,144 786,330 774,330" fill="#cbd5e1" />
          </svg>

          {/* Arbres & sapins fixes en perspective sur les bas-côtés */}
          {isDriving && (
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
              <PixelPineTree
                scale={0.65}
                style={{ position: 'absolute', top: '126px', left: '26%' }}
              />
              <PixelRoundTree
                scale={0.85}
                style={{ position: 'absolute', top: '144px', left: '16%' }}
              />
              <PixelPineTree
                scale={1.15}
                style={{ position: 'absolute', top: '176px', left: '6%' }}
              />

              <PixelRoundTree
                scale={0.65}
                style={{ position: 'absolute', top: '128px', right: '26%' }}
              />
              <PixelPineTree
                scale={0.9}
                style={{ position: 'absolute', top: '148px', right: '15%' }}
              />
              <PixelRoundTree
                scale={1.2}
                style={{ position: 'absolute', top: '182px', right: '5%' }}
              />
            </div>
          )}

          {/* Dépôt à quai quand le camion est arrêté */}
          {!isDriving && (
            <div
              style={{
                position: 'absolute',
                top: '48px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '74%',
                maxWidth: '560px',
                height: '82px',
                background: '#172554',
                border: '3px solid #0f172a',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '14px',
                padding: '20px 18px 0 18px',
                pointerEvents: 'none',
                zIndex: 2,
              }}
            >
              {[0, 1, 2].map((quai) => (
                <div
                  key={quai}
                  style={{
                    background: '#334155',
                    borderTop: '5px solid #f59e0b',
                    height: '100%',
                  }}
                />
              ))}
            </div>
          )}

          {/* Véhicules 2D vus de dos sur l'autoroute */}
          {isDriving && (
            <>
              <PixelCarBack
                style={{
                  position: 'absolute',
                  top: '182px',
                  left: '34%',
                  zIndex: 4,
                }}
              />
              <PixelTruckBack
                style={{
                  position: 'absolute',
                  top: '204px',
                  left: '54%',
                  zIndex: 4,
                }}
              />
            </>
          )}

          {/* Fenêtre d'étape obligatoire avant départ */}
          {!isDriving && (
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 10,
                width: '94%',
                maxWidth: '720px',
                background: 'rgba(7, 22, 38, 0.96)',
                border: '3px solid #22d3ee',
                boxShadow: '0 0 20px rgba(34, 211, 238, 0.28)',
                padding: '14px 20px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  display: 'inline-block',
                  padding: '5px 12px',
                  border: '2px solid #f59e0b',
                  background: 'rgba(120, 53, 15, 0.45)',
                  color: '#fbbf24',
                  fontFamily: 'var(--font-pixel)',
                  fontSize: '9px',
                  marginBottom: '8px',
                }}
              >
                ⚠ ÉTAPE 1 OBLIGATOIRE : TOUR DU VÉHICULE AVANT DÉPART
              </div>

              <div
                style={{
                  fontSize: '22px',
                  color: '#f1f5f9',
                  marginBottom: '12px',
                  lineHeight: 1.25,
                }}
              >
                {inspectionCompleted ? (
                  <>
                    Tous les points de contrôle sont validés. Cliquez sur{' '}
                    <strong style={{ color: '#4ade80' }}>DÉMARRER LA COURSE</strong>.
                  </>
                ) : (
                  <>
                    Effectuez d&apos;abord le{' '}
                    <strong style={{ color: '#38bdf8' }}>Tour du camion</strong> (5 points) pour
                    débloquer le départ.
                  </>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: '12px',
                }}
              >
                <button
                  type="button"
                  className="retro-btn"
                  style={{
                    borderColor: '#22d3ee',
                    color: '#67e8f9',
                    background: '#082f49',
                    fontSize: '10px',
                    padding: '9px 14px',
                  }}
                  onClick={() => onOpenModal('inspection')}
                >
                  🔍 FAIRE LE TOUR DU CAMION {inspectionCompleted ? '(5/5 ✓)' : '(0/5)'}
                </button>

                {onStartDriving && (
                  <button
                    type="button"
                    className="retro-btn"
                    disabled={!inspectionCompleted}
                    style={{
                      borderColor: inspectionCompleted ? '#22c55e' : '#475569',
                      color: inspectionCompleted ? '#dcfce7' : '#94a3b8',
                      background: inspectionCompleted ? '#14532d' : '#0f172a',
                      fontSize: '10px',
                      padding: '9px 14px',
                    }}
                    onClick={onStartDriving}
                  >
                    {inspectionCompleted ? '🚦 DÉMARRER LA COURSE' : '🔒 DÉMARRER LA COURSE'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Rétroviseur droit */}
        <div
          style={{
            background: '#0b1320',
            borderLeft: '3px solid #1e293b',
            padding: '12px 10px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              height: '210px',
              border: '3px solid #04070d',
              background: isDriving
                ? 'linear-gradient(180deg, #38bdf8 0%, #bae6fd 52%, #22c55e 53%, #475569 78%, #1e293b 100%)'
                : 'linear-gradient(180deg, #38bdf8 0%, #64748b 55%, #1e293b 100%)',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              paddingLeft: '4px',
            }}
          >
            <span
              style={{
                width: '7px',
                height: '64px',
                background: vigilance < 40 ? '#ef4444' : '#991b1b',
                border: '1px solid #450a0a',
                display: 'inline-block',
              }}
            />
          </div>
        </div>
      </div>

      {/* Tableau de bord inférieur : Volant, Écran chronotachygraphe vert & Feuille cabine */}
      <div
        style={{
          background: '#132238',
          borderTop: '4px solid #070d18',
          padding: '10px 24px',
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          gap: '16px',
          minHeight: '86px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              width: '126px',
              height: '62px',
              borderTop: '9px solid #070d18',
              borderLeft: '9px solid #070d18',
              borderRight: '9px solid #070d18',
              borderRadius: '70px 70px 0 0',
              position: 'relative',
            }}
          >
            <div
              style={{
                position: 'absolute',
                bottom: '6px',
                left: '8px',
                right: '8px',
                height: '5px',
                background: '#070d18',
              }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenModal('rest')}
          title="Ouvrir le suivi RSE & pause"
          style={{
            background: '#05080f',
            border: '2px solid #020408',
            padding: '8px 14px',
            minWidth: '140px',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <div
            style={{
              background: '#062814',
              border: '1px solid #14532d',
              padding: '6px 10px',
              fontFamily: 'var(--font-pixel)',
              fontSize: '12px',
              color: '#4ade80',
            }}
          >
            {formatChrono(cycleDriveMinutes)}
          </div>
        </button>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => onOpenModal('papers')}
            title="Ouvrir les papiers & documents cabine"
            style={{
              background: '#091423',
              border: '1px solid #1e293b',
              padding: '8px 12px',
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                width: '62px',
                height: '44px',
                background: '#cbd5e1',
                border: '2px solid #64748b',
                padding: '5px',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              <div style={{ width: '75%', height: '3px', background: '#2563eb' }} />
              <div style={{ width: '100%', height: '2px', background: '#64748b' }} />
              <div style={{ width: '90%', height: '2px', background: '#64748b' }} />
              <div style={{ width: '80%', height: '2px', background: '#64748b' }} />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};