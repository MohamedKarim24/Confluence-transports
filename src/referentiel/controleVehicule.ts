import { InspectionPoint } from '../modeles/conduiteTypes';

export const INSPECTION_POINTS: InspectionPoint[] = [
  {
    id: 'tires',
    label: 'Pneumatiques & Pression',
    description: 'Contrôle visuel des flancs et pression (8.5 bars nominal).',
    hasAnomalyInChallenge: true,
    anomalyLabel: 'ANOMALIE : Pneu avant droit à 6.2 bars !',
    fixActionLabel: 'REGONFLER À 8.5 BARS',
  },
  {
    id: 'lights',
    label: 'Éclairage & Clignotants',
    description: 'Feux de croisement, gabarit, feux stop et détresse.',
  },
  {
    id: 'mirrors',
    label: 'Rétroviseurs & Angles morts',
    description: 'Réglage grand angle et antéviseur propre.',
  },
  {
    id: 'extinguisher',
    label: 'Extincteur & Trousse secours',
    description: 'Plomb intact et date de validité conforme.',
  },
  {
    id: 'vest',
    label: 'Gilet haute visibilité & Triangle',
    description: 'Équipement accessible immédiatement en cabine.',
  },
];