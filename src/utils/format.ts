import type { TFunction } from 'i18next';
import type { PlannedExercise } from '../types';

/** «4 × 8-12», «3 × до відмови», «1 × 20-30 хв» */
export function formatSetsReps(pe: Pick<PlannedExercise, 'sets' | 'reps' | 'unit'>, t: TFunction): string {
  return `${pe.sets} × ${formatReps(pe, t)}`;
}

export function formatReps(pe: Pick<PlannedExercise, 'reps' | 'unit'>, t: TFunction): string {
  if (pe.reps === 'max') return t('common.toFailure');
  return pe.unit === 'min' ? `${pe.reps} ${t('common.min')}` : pe.reps;
}
