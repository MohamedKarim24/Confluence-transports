import { useCallback, useEffect, useRef, useState } from 'react';
import { CRISIS_EVENTS, INSPECTION_POINTS, MODE_CONFIGS } from '../referentiel';
import {
  ActiveModal,
  CrisisEvent,
  GameMode,
  InspectionPoint,
  ScoreLogEntry,
} from '../modeles/conduiteTypes';
import { retroSound } from '../audio/bruitages8bit';

export interface ToastMessage {
  id: string;
  title: string;
  body: string;
  tone: 'info' | 'warn' | 'danger' | 'success';
}

const STORAGE_KEY = 'confluence_transports_save_v4';

export const MAX_PTAC_TONS = 26;
export const MAX_AXLE_LOAD_TONS = 12;
export const TARE_TONS = 11.5;
export const COLIS_WEIGHT_TONS = 0.35; // 1 colis = 350 kg
export const INITIAL_COLIS_STOCK = 18;
export const COLD_MIN_C = 0;
export const COLD_MAX_C = 4;

const DELIVERY_CHECKPOINTS = [
  'Entrepôt Sud Confluence',
  'Plateforme Logistique Gerland',
  'Zone Commerciale Vaise',
  'Relais Froid Saint-Priest',
];

function pickRequiredDeliveryAmount(remaining: number): number {
  if (remaining <= 0) return 0;
  const roll = Math.floor(Math.random() * 5) + 1; // 1 à 5 colis max
  return Math.min(remaining, roll);
}

function resolveInspectionPoint(input: InspectionPoint | string): InspectionPoint | undefined {
  if (typeof input === 'object' && input !== null && 'id' in input) {
    return INSPECTION_POINTS.find((p) => p.id === input.id) ?? input;
  }
  return INSPECTION_POINTS.find((p) => p.id === input);
}

export function useSimulation() {
  const [hasStartedApp, setHasStartedApp] = useState(false);
  const [mode, setMode] = useState<GameMode>('standard');
  const [isDriving, setIsDriving] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timeMultiplier, setTimeMultiplier] = useState<1 | 3>(1);
  const [muted, setMuted] = useState(false);

  // 1. RSE & Fatigue
  const [cycleDriveMinutes, setCycleDriveMinutes] = useState(0);
  const [totalDriveMinutes, setTotalDriveMinutes] = useState(0);
  const [vigilance, setVigilance] = useState(100);
  const [securityScore, setSecurityScore] = useState(80);
  const [violationsCount, setViolationsCount] = useState(0);
  const [scoreLogs, setScoreLogs] = useState<ScoreLogEntry[]>([]);
  const [lastScoreDelta, setLastScoreDelta] = useState<{ value: number; key: number } | null>(null);

  const [warn415Triggered, setWarn415Triggered] = useState(false);
  const [limit430Triggered, setLimit430Triggered] = useState(false);
  const [drowsinessPenaltyApplied, setDrowsinessPenaltyApplied] = useState(false);

  // Inspection & anomalie (Mode Défi)
  const [checkedPoints, setCheckedPoints] = useState<string[]>([]);
  const [fixedAnomalies, setFixedAnomalies] = useState<string[]>([]);
  const [inspectionCompleted, setInspectionCompleted] = useState(false);

  // Ceinture de sécurité & papiers
  const [seatbeltFastened, setSeatbeltFastened] = useState(false);
  const [lastSeatbeltPenaltyAtMinute, setLastSeatbeltPenaltyAtMinute] = useState(-999);
  const [papersVerified, setPapersVerified] = useState(false);

  // Stock de colis & points de livraison (quantité imposée entre 1 et 5 colis max par point)
  const [colisRemaining, setColisRemaining] = useState(INITIAL_COLIS_STOCK);
  const [colisDeliveredCount, setColisDeliveredCount] = useState(0);
  const [lastDeliveryAmount, setLastDeliveryAmount] = useState<number | null>(null);
  const [atDeliveryPoint, setAtDeliveryPoint] = useState(false);
  const [deliveryPointName, setDeliveryPointName] = useState<string | null>(null);
  const [requiredDeliveryAmount, setRequiredDeliveryAmount] = useState<number>(0);
  const [lastDeliveryCheckpointMinute, setLastDeliveryCheckpointMinute] = useState(0);

  // Poids, essieux & distances de sécurité
  const [safeDistanceOk, setSafeDistanceOk] = useState(true);

  // Chaîne du froid ATP (0 °C à 4 °C)
  const [fridgeTempC, setFridgeTempC] = useState(2.0);
  const [fridgeAlarm, setFridgeAlarm] = useState(false);
  const [lastColdPenaltyAtMinute, setLastColdPenaltyAtMinute] = useState(-999);

  // Modales & Événements de crise
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [activeCrisis, setActiveCrisis] = useState<CrisisEvent | null>(null);
  const [crisisSecondsLeft, setCrisisSecondsLeft] = useState(0);
  const [failReason, setFailReason] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const modeConfig = MODE_CONFIGS[mode];

  const cargoTons = Number((colisRemaining * COLIS_WEIGHT_TONS).toFixed(2));
  const totalWeightTons = Number((TARE_TONS + cargoTons).toFixed(2));
  const estimatedMaxAxleTons = Number((totalWeightTons / 2.2).toFixed(1));
  const weightCompliant =
    totalWeightTons <= MAX_PTAC_TONS && estimatedMaxAxleTons <= MAX_AXLE_LOAD_TONS;
  const coldChainCompliant =
    fridgeTempC >= COLD_MIN_C && fridgeTempC <= COLD_MAX_C && !fridgeAlarm;

  const pushToast = useCallback(
    (title: string, body: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, body, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const applyScoreDelta = useCallback(
    (rawDelta: number, label: string, currentMinute: number) => {
      if (rawDelta < 0 && !modeConfig.allowScorePenalties) {
        pushToast(
          'MODE ENTRAÎNEMENT',
          `Pénalité évitée (${label}) : aucune perte de point en entraînement.`,
          'info'
        );
        return;
      }

      setSecurityScore((prev) => Math.max(0, Math.min(100, prev + rawDelta)));
      setLastScoreDelta({ value: rawDelta, key: Date.now() + Math.random() });
      setScoreLogs((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          delta: rawDelta,
          label,
          timestampMinutes: Math.floor(currentMinute),
        },
        ...prev,
      ]);

      if (rawDelta < 0) {
        retroSound.penalty();
      } else if (rawDelta > 0) {
        retroSound.success();
      }
    },
    [modeConfig.allowScorePenalties, pushToast]
  );

  const triggerFailureIfChallenge = useCallback(
    (reason: string) => {
      if (modeConfig.failOnRseViolation) {
        setFailReason(reason);
        setIsDriving(false);
        setActiveCrisis(null);
        setActiveModal('debrief');
        retroSound.penalty();
      }
    },
    [modeConfig.failOnRseViolation]
  );

  const runIdRef = useRef<number | null>(null);
const startingRunRef = useRef(false);

const startNewRun = useCallback(
  async (selectedMode: GameMode) => {
    if (startingRunRef.current) return;
    startingRunRef.current = true;

    try {
      const response = await fetch('http://localhost:3001/api/runs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          gameMode: selectedMode,
        }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const run = await response.json();
      runIdRef.current = run.id;

      console.log('Tournée enregistrée dans SQL Server :', run.id);
    } catch (error) {
      console.error(error);
      pushToast(
        'ERREUR BDD',
        'Impossible de créer la tournée.',
        'danger'
      );
      return;
    } finally {
      startingRunRef.current = false;
    }
      retroSound.click();
      setMode(selectedMode);
      setHasStartedApp(true);
      setIsDriving(false);
      setIsPaused(false);
      setTimeMultiplier(1);
      setCycleDriveMinutes(0);
      setTotalDriveMinutes(0);
      setVigilance(100);
      setSecurityScore(80);;
      setViolationsCount(0);
      setScoreLogs([]);
      setLastScoreDelta(null);
      setWarn415Triggered(false);
      setLimit430Triggered(false);
      setDrowsinessPenaltyApplied(false);
      setCheckedPoints([]);
      setFixedAnomalies([]);
      setInspectionCompleted(false);
      setSeatbeltFastened(false);
      setLastSeatbeltPenaltyAtMinute(-999);
      setPapersVerified(false);
      setColisRemaining(INITIAL_COLIS_STOCK);
      setColisDeliveredCount(0);
      setLastDeliveryAmount(null);
      setAtDeliveryPoint(false);
      setDeliveryPointName(null);
      setRequiredDeliveryAmount(0);
      setLastDeliveryCheckpointMinute(0);
      setSafeDistanceOk(true);
      setFridgeTempC(2.0);
      setFridgeAlarm(false);
      setLastColdPenaltyAtMinute(-999);
      setActiveCrisis(null);
      setCrisisSecondsLeft(0);
      setFailReason(null);
      setActiveModal(null);

      pushToast(
        'PRÉ-DÉPART AU DÉPÔT',
        `Stock initial : ${INITIAL_COLIS_STOCK} colis. Bouclez votre ceinture et effectuez le tour du camion.`,
        'info'
      );
    },
    [pushToast]
  );

  const continueSavedRun = useCallback(() => {
    retroSound.click();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        startNewRun('standard');
        return;
      }
      const saved = JSON.parse(raw);
      setMode(saved.mode ?? 'standard');
      setCycleDriveMinutes(saved.cycleDriveMinutes ?? 0);
      setTotalDriveMinutes(saved.totalDriveMinutes ?? 0);
      setVigilance(saved.vigilance ?? 100);
      setSecurityScore(saved.securityScore ?? 100);
      setViolationsCount(saved.violationsCount ?? 0);
      setScoreLogs(saved.scoreLogs ?? []);
      setCheckedPoints(saved.checkedPoints ?? []);
      setFixedAnomalies(saved.fixedAnomalies ?? []);
      setInspectionCompleted(saved.inspectionCompleted ?? false);
      setSeatbeltFastened(saved.seatbeltFastened ?? false);
      setPapersVerified(saved.papersVerified ?? false);
      setColisRemaining(saved.colisRemaining ?? INITIAL_COLIS_STOCK);
      setColisDeliveredCount(saved.colisDeliveredCount ?? 0);
      setAtDeliveryPoint(saved.atDeliveryPoint ?? false);
      setDeliveryPointName(saved.deliveryPointName ?? null);
      setRequiredDeliveryAmount(saved.requiredDeliveryAmount ?? 0);
      setSafeDistanceOk(saved.safeDistanceOk ?? true);
      setFridgeTempC(saved.fridgeTempC ?? 2.0);
      setFridgeAlarm(saved.fridgeAlarm ?? false);
      setWarn415Triggered(saved.warn415Triggered ?? false);
      setLimit430Triggered(saved.limit430Triggered ?? false);
      setHasStartedApp(true);
      setIsDriving(Boolean(saved.inspectionCompleted));
      setActiveModal(null);
      pushToast('PARTIE REPRISE', 'Sauvegarde chargée.', 'success');
    } catch {
      startNewRun('standard');
    }
  }, [pushToast, startNewRun]);

  useEffect(() => {
    if (!hasStartedApp) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          mode,
          cycleDriveMinutes,
          totalDriveMinutes,
          vigilance,
          securityScore,
          violationsCount,
          scoreLogs,
          checkedPoints,
          fixedAnomalies,
          inspectionCompleted,
          seatbeltFastened,
          papersVerified,
          colisRemaining,
          colisDeliveredCount,
          atDeliveryPoint,
          deliveryPointName,
          requiredDeliveryAmount,
          safeDistanceOk,
          fridgeTempC,
          fridgeAlarm,
          warn415Triggered,
          limit430Triggered,
        })
      );
    } catch {
      // Ignorer erreurs quota
    }
  }, [
    hasStartedApp,
    mode,
    cycleDriveMinutes,
    totalDriveMinutes,
    vigilance,
    securityScore,
    violationsCount,
    scoreLogs,
    checkedPoints,
    fixedAnomalies,
    inspectionCompleted,
    seatbeltFastened,
    papersVerified,
    colisRemaining,
    colisDeliveredCount,
    atDeliveryPoint,
    deliveryPointName,
    requiredDeliveryAmount,
    safeDistanceOk,
    fridgeTempC,
    fridgeAlarm,
    warn415Triggered,
    limit430Triggered,
  ]);

  // Boucle principale de conduite
  useEffect(() => {
    if (!hasStartedApp || !isDriving || isPaused || activeModal !== null) {
      return;
    }

    const timer = setInterval(() => {
      const stepMinutes = timeMultiplier;
      const isTrafficJam = Boolean(
        activeCrisis &&
          (`${activeCrisis.id ?? ''} ${activeCrisis.title}`.toLowerCase().includes('bouchon') ||
            `${activeCrisis.id ?? ''} ${activeCrisis.title}`.toLowerCase().includes('travaux'))
      );

      // Dans un bouchon, la barre baisse plus vite (3.5x plus rapide)
      setVigilance((prevVig) => {
        const drainRate = isTrafficJam
          ? modeConfig.fatigueDrainPerSimMinute * 3.5
          : modeConfig.fatigueDrainPerSimMinute;
        const nextVig = Math.max(0, Number((prevVig - drainRate * stepMinutes).toFixed(1)));
        if (nextVig <= 15 && !drowsinessPenaltyApplied && nextVig > 0) {
          setDrowsinessPenaltyApplied(true);
          applyScoreDelta(-10, 'Fatigue critique (< 15%)', totalDriveMinutes);
          pushToast('FATIGUE CRITIQUE', 'Barre de fatigue sous 15% : pause conseillée.', 'danger');
        }
        return nextVig;
      });

      if (activeCrisis) return;

      // 1. RSE : 4h15 alerte, 4h30 limite continue
      setCycleDriveMinutes((prevCycle) => {
        const nextCycle = prevCycle + stepMinutes;

        if (nextCycle >= 255 && !warn415Triggered) {
          setWarn415Triggered(true);
          retroSound.alert();
          setActiveModal('fatigue');
          pushToast('ALERTE RSE • 04H15', 'Pause 45 min recommandée avant 04h30.', 'warn');
        }

        if (nextCycle >= 270 && !limit430Triggered) {
          setLimit430Triggered(true);
          if (mode === 'training') {
            retroSound.alert();
            setIsDriving(false);
            setActiveModal('rest');
            pushToast(
              'ARRÊT PÉDAGOGIQUE RSE',
              '04h30 atteintes : mise sur aire de repos sans pénalité.',
              'info'
            );
          } else {
            setViolationsCount((v) => v + 1);
            applyScoreDelta(-15, 'Infraction RSE : conduite > 04h30', nextCycle);
            setActiveModal('fatigue');
            triggerFailureIfChallenge('Infraction RSE : dépassement de 04h30 de conduite continue.');
          }
        }

        return nextCycle;
      });

      setTotalDriveMinutes((prevTotal) => {
        const nextTotal = prevTotal + stepMinutes;

        // Ceinture de sécurité non bouclée : -5 pts max toutes les 30 min simulées
        if (!seatbeltFastened && nextTotal - lastSeatbeltPenaltyAtMinute >= 30) {
          setLastSeatbeltPenaltyAtMinute(nextTotal);
          setViolationsCount((v) => v + 1);
          applyScoreDelta(-5, 'Ceinture de sécurité non bouclée', nextTotal);
          pushToast(
            'CEINTURE NON BOUCLÉE',
            'Pensez à boucler votre ceinture de sécurité (-5 pts).',
            'danger'
          );
        }

        // Points de livraison périodiques : le point impose un nombre de colis (1 à 5 max)
        if (
          !atDeliveryPoint &&
          colisRemaining > 0 &&
          nextTotal - lastDeliveryCheckpointMinute >= 45
        ) {
          const chosenPoint =
            DELIVERY_CHECKPOINTS[Math.floor(nextTotal / 45) % DELIVERY_CHECKPOINTS.length];
          const imposedQty = pickRequiredDeliveryAmount(colisRemaining);
          setLastDeliveryCheckpointMinute(nextTotal);
          setAtDeliveryPoint(true);
          setDeliveryPointName(chosenPoint);
          setRequiredDeliveryAmount(imposedQty);
          retroSound.alert();
          pushToast(
            'POINT DE LIVRAISON ATTEINT',
            `${chosenPoint} : déposez ${imposedQty} colis (entre 1 et 5 max). Ouvrez Colis & Température.`,
            'success'
          );
        }

        // Chaîne du froid ATP : montée lente proportionnelle au poids total du camion
        const weightFactor = Math.max(0.25, totalWeightTons / 10);
        setFridgeTempC((prevTemp) => {
          const deltaTemp = 0.012 * weightFactor * stepMinutes;
          const nextTemp = Number(Math.min(7.5, prevTemp + deltaTemp).toFixed(2));
          const outOfRange = nextTemp < COLD_MIN_C || nextTemp > COLD_MAX_C;
          setFridgeAlarm(outOfRange);

          if (outOfRange && nextTotal - lastColdPenaltyAtMinute >= 30) {
            setLastColdPenaltyAtMinute(nextTotal);
            setViolationsCount((v) => v + 1);
            applyScoreDelta(
              -5,
              `Chaîne du froid hors plage (${nextTemp}°C / 0–4°C)`,
              nextTotal
            );
            pushToast(
              'ALERTE CHAÎNE DU FROID',
              `Température à ${nextTemp}°C (hors 0–4°C) : -5 pts. Régulez la température.`,
              'danger'
            );
          }

          return nextTemp;
        });

        if (nextTotal >= modeConfig.targetTotalMinutes) {
          setIsDriving(false);
          setActiveModal('debrief');
          retroSound.success();
        }
        return nextTotal;
      });

      // Déclenchement d'une crise / bouchon
      if (
        modeConfig.crisisChancePerSimMinute > 0 &&
        Math.random() < modeConfig.crisisChancePerSimMinute
      ) {
        const randomCrisis = CRISIS_EVENTS[Math.floor(Math.random() * CRISIS_EVENTS.length)];
        retroSound.alert();
        setSafeDistanceOk(false);
        setActiveCrisis(randomCrisis);
        setCrisisSecondsLeft(randomCrisis.durationSeconds);
        pushToast(
          randomCrisis.title,
          'Cliquez sur RÉSOUDRE pour ouvrir la fenêtre et gérer la situation.',
          'danger'
        );
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [
    hasStartedApp,
    isDriving,
    isPaused,
    activeModal,
    activeCrisis,
    timeMultiplier,
    modeConfig,
    drowsinessPenaltyApplied,
    totalDriveMinutes,
    warn415Triggered,
    limit430Triggered,
    mode,
    seatbeltFastened,
    lastSeatbeltPenaltyAtMinute,
    atDeliveryPoint,
    colisRemaining,
    lastDeliveryCheckpointMinute,
    totalWeightTons,
    lastColdPenaltyAtMinute,
    applyScoreDelta,
    pushToast,
    triggerFailureIfChallenge,
  ]);

  useEffect(() => {
    if (!activeCrisis || isPaused) return;

    const countdown = setInterval(() => {
      setCrisisSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(countdown);
          setViolationsCount((v) => v + 1);
          applyScoreDelta(
            activeCrisis.penaltyPoints,
            `Situation non maîtrisée : ${activeCrisis.title}`,
            totalDriveMinutes
          );
          const missedTitle = activeCrisis.title;
          setActiveCrisis(null);
          setSafeDistanceOk(true);
          pushToast('TEMPS ÉCOULÉ', `${missedTitle} : pénalité appliquée.`, 'danger');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdown);
  }, [activeCrisis, isPaused, applyScoreDelta, pushToast, totalDriveMinutes]);

  // Dépose exactement la quantité demandée par le point de livraison (1 à 5 colis max)
  const confirmRequiredDelivery = useCallback(() => {
    if (!atDeliveryPoint || requiredDeliveryAmount <= 0) {
      pushToast(
        'AUCUN POINT DE LIVRAISON',
        'Attendez d’atteindre un point de livraison pour déposer des colis.',
        'warn'
      );
      return;
    }
    if (colisRemaining <= 0) {
      setAtDeliveryPoint(false);
      setDeliveryPointName(null);
      setRequiredDeliveryAmount(0);
      pushToast('STOCK VIDE', 'Tous les colis ont déjà été livrés.', 'info');
      return;
    }

    const toDeliver = Math.min(colisRemaining, Math.max(1, Math.min(5, requiredDeliveryAmount)));
    const nextRemaining = colisRemaining - toDeliver;

    setColisRemaining(nextRemaining);
    setColisDeliveredCount((c) => c + toDeliver);
    setLastDeliveryAmount(toDeliver);
    setAtDeliveryPoint(false);
    setDeliveryPointName(null);
    setRequiredDeliveryAmount(0);

    applyScoreDelta(
      2,
      `${toDeliver} colis déposé(s) au point de livraison (${nextRemaining} restant(s))`,
      totalDriveMinutes
    );
    pushToast(
      'LIVRAISON VALIDÉE',
      `${toDeliver} colis déposé(s) • Reste ${nextRemaining} colis à bord.`,
      'success'
    );
  }, [
    atDeliveryPoint,
    requiredDeliveryAmount,
    colisRemaining,
    applyScoreDelta,
    pushToast,
    totalDriveMinutes,
  ]);

  const openModal = useCallback(
    (modal: ActiveModal) => {
      retroSound.click();
      if (!inspectionCompleted && modal !== 'inspection' && modal !== 'debrief') {
        applyScoreDelta(-2, 'Action avant inspection préalable', totalDriveMinutes);
        pushToast(
          'INSPECTION OBLIGATOIRE',
          'Terminez d’abord le Tour du Camion avant de prendre la route.',
          'warn'
        );
        setActiveModal('inspection');
        return;
      }
      setActiveModal(modal);
    },
    [inspectionCompleted, applyScoreDelta, pushToast, totalDriveMinutes]
  );

  const closeModal = useCallback(() => {
    retroSound.click();
    setActiveModal(null);
  }, []);

  const inspectPoint = useCallback((point: InspectionPoint | string) => {
    retroSound.click();
    const resolved = resolveInspectionPoint(point);
    const pointId = resolved?.id ?? (typeof point === 'string' ? point : '');
    if (!pointId) return;
    setCheckedPoints((prev) => (prev.includes(pointId) ? prev : [...prev, pointId]));
  }, []);

  const fixPointAnomaly = useCallback(
    (point: InspectionPoint | string) => {
      const resolved = resolveInspectionPoint(point);
      const pointId = resolved?.id ?? (typeof point === 'string' ? point : '');
      if (!pointId) return;
      const pointLabel = resolved?.label ?? pointId;
      const anomalyText = resolved?.anomalyLabel ?? pointLabel;

      setFixedAnomalies((prev) => (prev.includes(pointId) ? prev : [...prev, pointId]));
      applyScoreDelta(3, `Anomalie corrigée (${pointLabel})`, totalDriveMinutes);
      pushToast('ANOMALIE RÉPARÉE', `${anomalyText} résolu.`, 'success');
    },
    [applyScoreDelta, pushToast, totalDriveMinutes]
  );

  const validateInspection = useCallback(() => {
    const allChecked = INSPECTION_POINTS.every((p) => checkedPoints.includes(p.id));
    if (!allChecked) {
      pushToast('CONTRÔLE INCOMPLET', 'Vérifiez les 5 points du véhicule avant de valider.', 'warn');
      retroSound.alert();
      return;
    }

    if (mode === 'challenge') {
      const anomalyPoints = INSPECTION_POINTS.filter((p) => p.hasAnomalyInChallenge);
      const pendingAnomaly = anomalyPoints.find((p) => !fixedAnomalies.includes(p.id));
      if (pendingAnomaly) {
        pushToast(
          'ANOMALIE DÉTECTÉE',
          `Corrigez d’abord : ${pendingAnomaly.anomalyLabel}`,
          'danger'
        );
        retroSound.alert();
        return;
      }
    }

    setInspectionCompleted(true);
    setIsDriving(true);
    setActiveModal(null);
    applyScoreDelta(2, 'Tour du camion validé avant départ', totalDriveMinutes);
    pushToast(
      'ROUTE LANCÉE',
      seatbeltFastened
        ? `Ceinture bouclée • ${colisRemaining} colis à bord.`
        : `Pensez à boucler la ceinture • ${colisRemaining} colis à bord.`,
      seatbeltFastened ? 'success' : 'warn'
    );
  }, [
    checkedPoints,
    fixedAnomalies,
    mode,
    seatbeltFastened,
    colisRemaining,
    applyScoreDelta,
    pushToast,
    totalDriveMinutes,
  ]);

  const setFridgeTemperature = useCallback(
    (targetTemp: number) => {
      retroSound.click();
      const clamped = Number(Math.max(-1, Math.min(7, targetTemp)).toFixed(1));
      setFridgeTempC(clamped);
      const ok = clamped >= COLD_MIN_C && clamped <= COLD_MAX_C;
      setFridgeAlarm(!ok);
      if (ok) {
        applyScoreDelta(2, `Température régulée à ${clamped}°C (0–4°C)`, totalDriveMinutes);
        pushToast('TEMPÉRATURE RÉGULÉE', `Groupe froid réglé à ${clamped}°C (conforme 0–4°C).`, 'success');
      } else {
        pushToast('TEMPÉRATURE HORS PLAGE', `Attention : ${clamped}°C est hors de la plage 0–4°C.`, 'warn');
      }
    },
    [applyScoreDelta, pushToast, totalDriveMinutes]
  );

  const takeRestBreak = useCallback(() => {
    setCycleDriveMinutes(0);
    setVigilance(100);
    setWarn415Triggered(false);
    setLimit430Triggered(false);
    setDrowsinessPenaltyApplied(false);
    setIsDriving(true);
    setActiveModal(null);
    applyScoreDelta(4, 'Pause légale de 45 min respectée (RSE)', totalDriveMinutes);
    pushToast('PAUSE TERMINÉE (45 MIN)', 'Barre de fatigue remise à 100%, chrono RSE remis à 00h00.', 'success');
  }, [applyScoreDelta, pushToast, totalDriveMinutes]);

  const continueDespiteFatigue = useCallback(() => {
    setActiveModal(null);
    setIsDriving(true);
    if (cycleDriveMinutes >= 270) {
      setViolationsCount((v) => v + 1);
      applyScoreDelta(-15, 'Refus de pause au-delà de 04h30', cycleDriveMinutes);
      triggerFailureIfChallenge('Refus de pause après 04h30 en Mode Défi Jury.');
    } else {
      applyScoreDelta(-5, 'Alerte 04h15 ignorée', cycleDriveMinutes);
      pushToast('ALERTE IGNORÉE', 'Attention : limite légale de 04h30 imminente.', 'warn');
    }
  }, [cycleDriveMinutes, applyScoreDelta, pushToast, triggerFailureIfChallenge]);

  const openCrisisPopup = useCallback(() => {
    if (!activeCrisis) return;
    retroSound.click();
    setActiveModal('crisis');
  }, [activeCrisis]);

  const resolveActiveCrisis = useCallback(() => {
  if (!activeCrisis) return;
  const isTrafficJam =
    `${activeCrisis.id ?? ''} ${activeCrisis.title}`.toLowerCase().includes('bouchon') ||
    `${activeCrisis.id ?? ''} ${activeCrisis.title}`.toLowerCase().includes('travaux');
  const reward = isTrafficJam ? 0 : activeCrisis.rewardPoints;
  const title = activeCrisis.title;
  setActiveCrisis(null);
  setCrisisSecondsLeft(0);
  setSafeDistanceOk(true);
  setIsDriving(true);
  setActiveModal(null);
  if (reward > 0) {
    applyScoreDelta(reward, `Crise maîtrisée (${title})`, totalDriveMinutes);
  }
  pushToast(
    isTrafficJam ? 'COMPRIS' : 'SITUATION MAÎTRISÉE',
    isTrafficJam
      ? 'Information prise en compte : la fatigue baisse plus vite dans le bouchon.'
      : `${title} : vous pouvez continuer à rouler.`,
    isTrafficJam ? 'info' : 'success'
  );
}, [activeCrisis, applyScoreDelta, pushToast, totalDriveMinutes]);

  const advanceDemoMinutes = useCallback(
    (deltaMin: number) => {
      retroSound.click();
      setCycleDriveMinutes((prev) => {
        const next = prev + deltaMin;
        if (next >= 255 && !warn415Triggered) {
          setWarn415Triggered(true);
          retroSound.alert();
          setActiveModal('fatigue');
        }
        if (next >= 270 && !limit430Triggered) {
          setLimit430Triggered(true);
          if (mode === 'training') {
            setIsDriving(false);
            setActiveModal('rest');
          } else {
            setViolationsCount((v) => v + 1);
            applyScoreDelta(-15, 'Dépassement 04h30 (démo)', next);
            setActiveModal('fatigue');
            triggerFailureIfChallenge('Dépassement de 04h30 en Mode Défi Jury.');
          }
        }
        return next;
      });
      setTotalDriveMinutes((prev) => prev + deltaMin);
      setVigilance((prev) => Math.max(0, Number((prev - deltaMin * 0.25).toFixed(1))));
    },
    [warn415Triggered, limit430Triggered, mode, applyScoreDelta, triggerFailureIfChallenge]
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      retroSound.muted = next;
      return next;
    });
  }, []);

  
  const hasSavedGame = typeof window !== 'undefined' && Boolean(localStorage.getItem(STORAGE_KEY));
  const lastTelemetryRef = useRef('');

useEffect(() => {
  const runId = runIdRef.current;

  if (!hasStartedApp || !runId) return;

  if (totalDriveMinutes % 5 !== 0) return;

  const key = `${runId}-${totalDriveMinutes}`;

  if (lastTelemetryRef.current === key) return;

  lastTelemetryRef.current = key;

  fetch(`http://localhost:3001/api/runs/${runId}/telemetry`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      simMinute: totalDriveMinutes,
      totalWeightTons,
      fridgeTempC,
      fridgeAlarm,
      fatiguePct: vigilance,
      cycleDriveMinutes,
    }),
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error('Erreur télémétrie');
      }
    })
    .catch((error) => console.error(error));
}, [
  hasStartedApp,
  totalDriveMinutes,
  totalWeightTons,
  fridgeTempC,
  fridgeAlarm,
  vigilance,
  cycleDriveMinutes,
]);
  const gameRef = useRef({ modeConfig });
  gameRef.current = { modeConfig };

  return {
    hasStartedApp,
    setHasStartedApp,
    hasSavedGame,
    mode,
    modeConfig,
    isDriving,
    setIsDriving,
    isPaused,
    setIsPaused,
    timeMultiplier,
    setTimeMultiplier,
    muted,
    toggleMute,
    cycleDriveMinutes,
    totalDriveMinutes,
    vigilance,
    securityScore,
    violationsCount,
    scoreLogs,
    lastScoreDelta,
    inspectionCompleted,
    checkedPoints,
    fixedAnomalies,
    seatbeltFastened,
    setSeatbeltFastened,
    colisRemaining,
    colisDeliveredCount,
    lastDeliveryAmount,
    atDeliveryPoint,
    deliveryPointName,
    requiredDeliveryAmount,
    confirmRequiredDelivery,
    papersVerified,
    setPapersVerified,
    cargoTons,
    totalWeightTons,
    estimatedMaxAxleTons,
    weightCompliant,
    safeDistanceOk,
    fridgeTempC,
    fridgeAlarm,
    coldChainCompliant,
    setFridgeTemperature,
    activeModal,
    openModal,
    closeModal,
    activeCrisis,
    crisisSecondsLeft,
    failReason,
    toasts,
    pushToast,
    startNewRun,
    continueSavedRun,
    inspectPoint,
    fixPointAnomaly,
    validateInspection,
    takeRestBreak,
    continueDespiteFatigue,
    openCrisisPopup,
    resolveActiveCrisis,
    advanceDemoMinutes,
    finishRunToDebrief: () => {
      retroSound.click();
      setIsDriving(false);
      setActiveCrisis(null);
      setActiveModal('debrief');
    },
  };
}