const { PrismaClient } = require('@prisma/client') as {
  PrismaClient: new () => any;
};

const prisma = new PrismaClient();

async function main() {
  await prisma.driver.upsert({
    where: { matricule: '047' },
    update: {},
    create: {
      matricule: '047',
      fullName: 'Alex',
      licenseCategory: 'C / CE',
      fcoValidUntil: new Date('2028-12-31'),
    },
  });

  await prisma.vehicle.upsert({
    where: { plateNumber: 'CT-047-LY' },
    update: {},
    create: {
      plateNumber: 'CT-047-LY',
      tareTons: 11.5,
      maxPtacTons: 26.0,
      maxAxleTons: 12.0,
      atpCertified: true,
      coldMinC: 0.0,
      coldMaxC: 4.0,
    },
  });

  const points = [
    { name: 'Entrepôt Sud Confluence', zoneLabel: 'Lyon 2e' },
    { name: 'Plateforme Logistique Gerland', zoneLabel: 'Lyon 7e' },
    { name: 'Zone Commerciale Vaise', zoneLabel: 'Lyon 9e' },
    { name: 'Relais Froid Saint-Priest', zoneLabel: 'Est Lyonnais' },
  ];

  for (const pt of points) {
    await prisma.deliveryPoint.upsert({
      where: { name: pt.name },
      update: {},
      create: { ...pt, requiresProtocol: true },
    });
  }

  const crises = [
    {
      code: 'GENDARMERIE_PAPIERS',
      title: 'CONTRÔLE GENDARMERIE',
      legalReference: 'Règl. (UE) 165/2014 & Code de la route',
      durationSec: 20,
      rewardPoints: 3,
      penaltyPoints: -10,
    },
    {
      code: 'BOUCHON_FATIGUE',
      title: 'BOUCHON & TRAVAUX AUTOROUTE',
      legalReference: 'Code de la route art. R. 412-2 (50 m PL)',
      durationSec: 15,
      rewardPoints: 0,
      penaltyPoints: 0,
    },
    {
      code: 'DISTANCE_50M',
      title: 'DISTANCE DE SÉCURITÉ PL (50 M)',
      legalReference: 'Code de la route art. R. 412-2',
      durationSec: 12,
      rewardPoints: 2,
      penaltyPoints: -5,
    },
    {
      code: 'FROID_ATP',
      title: 'CONTRÔLE CHAÎNE DU FROID ATP',
      legalReference: 'Accord ATP & Code rural art. R. 231-59-1 à 7',
      durationSec: 18,
      rewardPoints: 2,
      penaltyPoints: -5,
    },
    {
      code: 'PROTOCOLE_SITE_3T',
      title: 'PROTOCOLE SITE & RÉPARTITION MASSES',
      legalReference: 'Code du travail R. 4515-1+ & Code des transports D. 3222-1',
      durationSec: 18,
      rewardPoints: 2,
      penaltyPoints: -5,
    },
  ];

  for (const c of crises) {
    await prisma.crisisEvent.upsert({
      where: { code: c.code },
      update: {},
      create: c,
    });
  }
}

main()
  .then(() => console.log('Données initiales insérées dans SQL Server.'))
  .finally(() => prisma.$disconnect());