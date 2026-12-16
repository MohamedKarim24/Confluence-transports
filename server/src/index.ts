import express from 'express';
import cors from 'cors';

const PrismaClient = require('@prisma/client').PrismaClient as new () => any;

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// 1. Démarrer une nouvelle tournée (score à 80 + création des 18 colis)
app.post('/api/runs', async (req, res) => {
  try {
    const { gameMode = 'standard' } = req.body;
    const driver = await prisma.driver.findUniqueOrThrow({ where: { matricule: '047' } });
    const vehicle = await prisma.vehicle.findUniqueOrThrow({ where: { plateNumber: 'CT-047-LY' } });
    const points = await prisma.deliveryPoint.findMany({ orderBy: { id: 'asc' } });

    const run = await prisma.run.create({
      data: {
        driverId: driver.id,
        vehicleId: vehicle.id,
        gameMode,
        securityScore: 80,
        deliveries: {
          create: points.map((pt: { id: number }, idx: number) => ({
            deliveryPointId: pt.id,
            stopOrder: idx + 1,
            requiredColis: Math.floor(Math.random() * 5) + 1, // 1 à 5 colis max
          })),
        },
      },
      include: { deliveries: { include: { deliveryPoint: true } } },
    });

    // Créer les 18 colis associés à la tournée
    const colisData = Array.from({ length: 18 }, (_, i) => ({
      runId: run.id,
      referenceCode: `RUN${run.id}-COLIS-${String(i + 1).padStart(2, '0')}`,
      weightTons: 0.35,
      isRefrigerated: true,
    }));
    await prisma.colis.createMany({ data: colisData });

    res.status(201).json(run);
  } catch (error) {
    res.status(500).json({ error: 'Erreur création tournée', details: String(error) });
  }
});

// 2. Valider une livraison de 1 à 5 colis sur un point
app.post('/api/runs/:runId/deliver', async (req, res) => {
  try {
    const runId = Number(req.params.runId);
    const { runDeliveryId, deliveredCount, simMinute } = req.body;

    const delivery = await prisma.runDelivery.update({
      where: { id: Number(runDeliveryId) },
      data: {
        deliveredColis: Number(deliveredCount),
        protocolValidated: true,
        completedAtMinute: Number(simMinute),
      },
    });

    const onBoardColis = await prisma.colis.findMany({
      where: { runId, status: 'on_board' },
      take: Number(deliveredCount),
    });

    await prisma.colis.updateMany({
      where: { id: { in: onBoardColis.map((c: { id: number }) => c.id) } },
      data: { status: 'delivered', runDeliveryId: delivery.id },
    });

    res.json({ delivery, delivered: onBoardColis.length });
  } catch (error) {
    res.status(500).json({ error: 'Erreur livraison colis', details: String(error) });
  }
});

// 3. Enregistrer une variation de score + mettre à jour la tournée
app.post('/api/runs/:runId/score', async (req, res) => {
  try {
    const runId = Number(req.params.runId);
    const { delta, scoreAfter, reason, timestampMinutes } = req.body;

    const [event, updatedRun] = await prisma.$transaction([
      prisma.scoreEvent.create({
        data: { runId, delta, scoreAfter, reason, timestampMinutes },
      }),
      prisma.run.update({
        where: { id: runId },
        data: { securityScore: scoreAfter, totalDriveMinutes: timestampMinutes },
      }),
    ]);

    res.json({ event, updatedRun });
  } catch (error) {
    res.status(500).json({ error: 'Erreur enregistrement score', details: String(error) });
  }
});

// 4. Enregistrer un relevé télémétrique (poids, froid ATP, fatigue)
app.post('/api/runs/:runId/telemetry', async (req, res) => {
  try {
    const runId = Number(req.params.runId);
    const { simMinute, totalWeightTons, fridgeTempC, fridgeAlarm, fatiguePct, cycleDriveMinutes } =
      req.body;

    const log = await prisma.telemetryLog.create({
      data: { runId, simMinute, totalWeightTons, fridgeTempC, fridgeAlarm, fatiguePct, cycleDriveMinutes },
    });

    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ error: 'Erreur télémétrie', details: String(error) });
  }
});

// 5. Enregistrer le passage d'une alerte / crise
app.post('/api/runs/:runId/crises', async (req, res) => {
  try {
    const runId = Number(req.params.runId);
    const { crisisCode, triggeredAtMinute, outcome, scoreDelta } = req.body;

    const crisis = await prisma.crisisEvent.findUniqueOrThrow({ where: { code: crisisCode } });
    const log = await prisma.runCrisisLog.create({
      data: {
        runId,
        crisisEventId: crisis.id,
        triggeredAtMinute,
        outcome,
        scoreDelta,
      },
    });

    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ error: 'Erreur log crise', details: String(error) });
  }
});

// 6. Clôturer une tournée (débriefing)
app.patch('/api/runs/:runId/finish', async (req, res) => {
  try {
    const runId = Number(req.params.runId);
    const { status, failReason, securityScore, fatiguePct, totalDriveMinutes } = req.body;

    const run = await prisma.run.update({
      where: { id: runId },
      data: { status, failReason, securityScore, fatiguePct, totalDriveMinutes },
    });

    res.json(run);
  } catch (error) {
    res.status(500).json({ error: 'Erreur clôture tournée', details: String(error) });
  }
});

app.listen(3001, () => {
  console.log('API Confluence Transports active sur http://localhost:3001');
});