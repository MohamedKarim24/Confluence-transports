import React from 'react';
import { useSimulation } from './moteur/useConduiteMoteur';
import { EcranAccueil } from './vue/EcranAccueil';
import { BandeauSuperieur } from './vue/BandeauSuperieur';
import { RoadScene } from './vue/RoadScene';
import { ActionBar } from './vue/ActionBar';
import { ToastStack } from './vue/ToastStack';
import { InspectionModal } from './vue/modals/InspectionModal';
import { FatigueModal } from './vue/modals/FatigueModal';
import { RestAreaModal } from './vue/modals/RestAreaModal';
import { CargoModal } from './vue/modals/CargoModal';
import { PapersModal } from './vue/modals/PapersModal';
import { CrisisModal } from './vue/modals/CrisisModal';
import { DebriefModal } from './vue/modals/DebriefModal';

export default function App() {
  const sim = useSimulation();

  if (!sim.hasStartedApp) {
    return (
      <>
        <EcranAccueil
          hasSavedGame={sim.hasSavedGame}
          onStartMode={sim.startNewRun}
          onContinue={sim.continueSavedRun}
          muted={sim.muted}
          onToggleMute={sim.toggleMute}
        />
        <ToastStack toasts={sim.toasts} />
      </>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        padding: '14px',
        maxWidth: '1280px',
        margin: '0 auto',
      }}
    >
      <BandeauSuperieur
        modeConfig={sim.modeConfig}
        cycleDriveMinutes={sim.cycleDriveMinutes}
        totalDriveMinutes={sim.totalDriveMinutes}
        vigilance={sim.vigilance}
        securityScore={sim.securityScore}
        lastScoreDelta={sim.lastScoreDelta}
        isPaused={sim.isPaused}
        timeMultiplier={sim.timeMultiplier}
        muted={sim.muted}
        isDriving={sim.isDriving}
        onTogglePause={() => sim.setIsPaused((p) => !p)}
        onToggleSpeed={() => sim.setTimeMultiplier((m) => (m === 1 ? 3 : 1))}
        onAdvance30Min={() => sim.advanceDemoMinutes(30)}
        onToggleMute={sim.toggleMute}
        onOpenDebrief={sim.finishRunToDebrief}
      />

      {/* Barre rapide ceinture de sécurité & point de livraison */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          padding: '8px 12px',
          background: '#09111e',
          border: '2px solid #1e293b',
        }}
      >
        <button
          type="button"
          className="retro-btn"
          style={{
            fontSize: '10px',
            padding: '7px 12px',
            borderColor: sim.seatbeltFastened ? '#22c55e' : '#f59e0b',
            color: sim.seatbeltFastened ? '#dcfce7' : '#fef08a',
            background: sim.seatbeltFastened ? '#06331b' : '#271705',
          }}
          onClick={() => sim.setSeatbeltFastened((s) => !s)}
        >
          {sim.seatbeltFastened
            ? '✓ CEINTURE BOUCLÉE'
            : '⚠ PORTER LA CEINTURE (CLIQUER)'}
        </button>

        <div style={{ fontSize: '19px', color: '#cbd5e1' }}>
          Colis restants : <strong style={{ color: '#38bdf8' }}>{sim.colisRemaining}</strong> •
          Température :{' '}
          <strong style={{ color: sim.coldChainCompliant ? '#4ade80' : '#fca5a5' }}>
            {sim.fridgeTempC}°C
          </strong>
          {sim.atDeliveryPoint && (
            <span style={{ color: '#4ade80', marginLeft: '10px' }}>
              • 📍 {sim.deliveryPointName} : déposer <strong>{sim.requiredDeliveryAmount} colis</strong>{' '}
              (ouvrir Colis)
            </span>
          )}
        </div>
      </div>

      <RoadScene
        isDriving={sim.isDriving}
        isPaused={sim.isPaused}
        timeMultiplier={sim.timeMultiplier}
        inspectionCompleted={sim.inspectionCompleted}
        cycleDriveMinutes={sim.cycleDriveMinutes}
        vigilance={sim.vigilance}
        activeCrisis={sim.activeCrisis}
        crisisSecondsLeft={sim.crisisSecondsLeft}
        onOpenModal={sim.openModal}
        onResolveCrisis={sim.openCrisisPopup}
        onStartDriving={() => sim.setIsDriving(true)}
      />

      <ActionBar
        inspectionCompleted={sim.inspectionCompleted}
        cycleDriveMinutes={sim.cycleDriveMinutes}
        onOpenModal={sim.openModal}
        onBackToTitle={() => {
          sim.setIsDriving(false);
          sim.setHasStartedApp(false);
        }}
      />

      {sim.activeModal === 'inspection' && (
        <InspectionModal
          mode={sim.mode}
          checkedPoints={sim.checkedPoints}
          fixedAnomalies={sim.fixedAnomalies}
          onInspectPoint={sim.inspectPoint}
          onFixAnomaly={sim.fixPointAnomaly}
          onValidate={sim.validateInspection}
          onClose={sim.closeModal}
        />
      )}

      {sim.activeModal === 'fatigue' && (
        <FatigueModal
          cycleDriveMinutes={sim.cycleDriveMinutes}
          vigilance={sim.vigilance}
          onTakeRest={sim.takeRestBreak}
          onContinueDespiteFatigue={sim.continueDespiteFatigue}
        />
      )}

      {sim.activeModal === 'rest' && (
        <RestAreaModal
          cycleDriveMinutes={sim.cycleDriveMinutes}
          vigilance={sim.vigilance}
          onTakeRest={sim.takeRestBreak}
          onClose={sim.closeModal}
        />
      )}

      {sim.activeModal === 'cargo' && (
        <CargoModal
          colisRemaining={sim.colisRemaining}
          colisDeliveredCount={sim.colisDeliveredCount}
          lastDeliveryAmount={sim.lastDeliveryAmount}
          atDeliveryPoint={sim.atDeliveryPoint}
          deliveryPointName={sim.deliveryPointName}
          requiredDeliveryAmount={sim.requiredDeliveryAmount}
          cargoTons={sim.cargoTons}
          totalWeightTons={sim.totalWeightTons}
          estimatedMaxAxleTons={sim.estimatedMaxAxleTons}
          weightCompliant={sim.weightCompliant}
          fridgeTempC={sim.fridgeTempC}
          fridgeAlarm={sim.fridgeAlarm}
          onConfirmDelivery={sim.confirmRequiredDelivery}
          onSetFridgeTemp={sim.setFridgeTemperature}
          onClose={sim.closeModal}
        />
      )}

      {sim.activeModal === 'papers' && (
        <PapersModal
          papersVerified={sim.papersVerified}
          onTogglePapers={() => sim.setPapersVerified((p) => !p)}
          onClose={sim.closeModal}
        />
      )}

      {sim.activeModal === 'crisis' && sim.activeCrisis && (
        <CrisisModal
          crisis={sim.activeCrisis}
          secondsLeft={sim.crisisSecondsLeft}
          vigilance={sim.vigilance}
          fridgeTempC={sim.fridgeTempC}
          totalWeightTons={sim.totalWeightTons}
          papersVerified={sim.papersVerified}
          onVerifyPapers={() => sim.setPapersVerified(true)}
          onResolve={sim.resolveActiveCrisis}
          onClose={sim.closeModal}
        />
      )}

      {sim.activeModal === 'debrief' && (
        <DebriefModal
          modeConfig={sim.modeConfig}
          securityScore={sim.securityScore}
          violationsCount={sim.violationsCount}
          totalDriveMinutes={sim.totalDriveMinutes}
          failReason={sim.failReason}
          scoreLogs={sim.scoreLogs}
          onRestart={() => sim.startNewRun(sim.mode)}
          onBackToTitle={() => {
            sim.setIsDriving(false);
            sim.setHasStartedApp(false);
          }}
        />
      )}

      <ToastStack toasts={sim.toasts} />
    </div>
  );
}