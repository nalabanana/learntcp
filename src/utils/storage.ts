import { QUIZ_MODULES } from '../data/quizData';
import {
  QuizAttempt,
  QuizModuleId,
  SimulationMilestoneId,
  StudentProgressState,
} from '../types/learning';

const STORAGE_KEY = 'netstack_ocr_student_progress_v2';

const DEFAULT_PROGRESS: StudentProgressState = {
  attempts: [],
  completedMilestones: [],
  reviewedLayerNumbers: [],
};

export function loadProgress(): StudentProgressState {
  if (typeof window === 'undefined') {
    return DEFAULT_PROGRESS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_PROGRESS;
    }
    const parsed = JSON.parse(raw) as Partial<StudentProgressState>;
    return {
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      completedMilestones: Array.isArray(parsed.completedMilestones) ? parsed.completedMilestones : [],
      reviewedLayerNumbers: Array.isArray(parsed.reviewedLayerNumbers) ? parsed.reviewedLayerNumbers : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(state: StudentProgressState): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function recordQuizAttempt(
  current: StudentProgressState,
  attempt: QuizAttempt
): StudentProgressState {
  const next: StudentProgressState = {
    ...current,
    attempts: [attempt, ...current.attempts].slice(0, 50),
  };
  saveProgress(next);
  return next;
}

export function markSimulationMilestone(
  current: StudentProgressState,
  milestoneId: SimulationMilestoneId
): StudentProgressState {
  if (current.completedMilestones.includes(milestoneId)) {
    return current;
  }
  const next: StudentProgressState = {
    ...current,
    completedMilestones: [...current.completedMilestones, milestoneId],
  };
  saveProgress(next);
  return next;
}

export function toggleReviewedLayer(
  current: StudentProgressState,
  layerNumber: number
): StudentProgressState {
  const exists = current.reviewedLayerNumbers.includes(layerNumber);
  const nextLayers = exists
    ? current.reviewedLayerNumbers.filter((n) => n !== layerNumber)
    : [...current.reviewedLayerNumbers, layerNumber].sort((a, b) => b - a);
  const next: StudentProgressState = {
    ...current,
    reviewedLayerNumbers: nextLayers,
  };
  saveProgress(next);
  return next;
}

export function clearAllProgress(): StudentProgressState {
  saveProgress(DEFAULT_PROGRESS);
  return DEFAULT_PROGRESS;
}

export function getModuleBestScore(
  attempts: QuizAttempt[],
  moduleId: QuizModuleId
): QuizAttempt | null {
  const matching = attempts.filter((a) => a.moduleId === moduleId);
  if (matching.length === 0) {
    return null;
  }
  return matching.reduce((best, item) => (item.percentage > best.percentage ? item : best), matching[0]);
}

export function computeOverallMastery(state: StudentProgressState): number {
  const moduleBestTotal = QUIZ_MODULES.reduce((sum, mod) => {
    const best = getModuleBestScore(state.attempts, mod.id);
    return sum + (best ? best.percentage : 0);
  }, 0);
  const quizPart = (moduleBestTotal / (QUIZ_MODULES.length * 100)) * 70;
  const simPart = (Math.min(state.completedMilestones.length, 4) / 4) * 30;
  return Math.round(quizPart + simPart);
}
