import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Download,
  RotateCcw,
} from 'lucide-react';
import { useState } from 'react';
import { SIMULATION_MILESTONES } from '../data/protocolsData';
import { QUIZ_MODULES } from '../data/quizData';
import { AppView, QuizModuleId, StudentProgressState } from '../types/learning';
import { computeOverallMastery, getModuleBestScore } from '../utils/storage';

interface DashboardProps {
  progress: StudentProgressState;
  onLaunchQuizModule: (moduleId: QuizModuleId) => void;
  onNavigate: (view: AppView) => void;
  onResetProgress: () => void;
}

export default function Dashboard({
  progress,
  onLaunchQuizModule,
  onNavigate,
  onResetProgress,
}: DashboardProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const overallMastery = computeOverallMastery(progress);
  const totalAttempts = progress.attempts.length;
  const averageScore =
    totalAttempts > 0
      ? Math.round(
          progress.attempts.reduce((sum, a) => sum + a.percentage, 0) / totalAttempts
        )
      : 0;

  // Identify weakest or unattempted module for targeted study recommendation
  const moduleStats = QUIZ_MODULES.map((mod) => {
    const best = getModuleBestScore(progress.attempts, mod.id);
    const moduleAttempts = progress.attempts.filter((a) => a.moduleId === mod.id);
    const latest = moduleAttempts[0] ?? null;
    return {
      meta: mod,
      bestScore: best ? best.percentage : null,
      latestScore: latest ? latest.percentage : null,
      attemptsCount: moduleAttempts.length,
    };
  });

  const recommendedModule =
    moduleStats.find((m) => m.bestScore === null) ??
    moduleStats.reduce((lowest, item) =>
      (item.bestScore ?? 100) < (lowest.bestScore ?? 100) ? item : lowest
    );

  const handleExportReport = () => {
    const lines = [
      'NetStack OCR — Student Revision Progress Summary',
      `Exported: ${new Date().toLocaleString()}`,
      `Overall Mastery: ${overallMastery}%`,
      `Average Quiz Score: ${totalAttempts > 0 ? `${averageScore}%` : 'No attempts yet'}`,
      `Simulation Milestones: ${progress.completedMilestones.length}/${SIMULATION_MILESTONES.length}`,
      `OSI Layers Reviewed: ${progress.reviewedLayerNumbers.length}/7`,
      '',
      'Quiz Module Scores:',
      ...moduleStats.map(
        (m) =>
          `- ${m.meta.title}: ${
            m.bestScore !== null ? `Best ${m.bestScore}% (${m.attemptsCount} attempts)` : 'Not attempted'
          }`
      ),
      '',
      'Completed Lab Milestones:',
      ...(progress.completedMilestones.length > 0
        ? progress.completedMilestones.map((id) => {
            const found = SIMULATION_MILESTONES.find((s) => s.id === id);
            return `- ${found ? found.title : id}`;
          })
        : ['- None completed yet']),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'netstack-ocr-progress.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getModuleStatusLabel = (best: number | null) => {
    if (best === null) return 'Not Started';
    if (best >= 80) return 'Mastered';
    if (best >= 50) return 'Developing';
    return 'Needs Review';
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header + Export / Reset Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Student Revision Tracker · Saved Locally in Browser
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Progress Summary Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg min-h-[40px]"
          >
            <Download className="w-4 h-4" />
            <span>Export Summary</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg min-h-[40px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-lg px-3 py-1.5">
              <span className="text-xs font-medium text-rose-900">Clear all scores?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 text-xs font-medium text-slate-700 hover:text-slate-900"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <section aria-label="Key Performance Metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Overall Mastery</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {overallMastery}%
          </p>
          <p className="mt-1 text-xs text-slate-500">70% quizzes · 30% labs</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Average Quiz Score</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {totalAttempts > 0 ? `${averageScore}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Across {totalAttempts} {totalAttempts === 1 ? 'attempt' : 'attempts'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Lab Milestones</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {progress.completedMilestones.length} / {SIMULATION_MILESTONES.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Simulations completed</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">OSI Layers Reviewed</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {progress.reviewedLayerNumbers.length} / 7
          </p>
          <p className="mt-1 text-xs text-slate-500">Reference checklist</p>
        </div>
      </section>

      {/* Recommended Next Study Step */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-sky-700">Recommended Next Step</p>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Focus on: {recommendedModule.meta.title}
          </h2>
          <p className="text-sm text-slate-600">
            {recommendedModule.bestScore === null
              ? 'You have not attempted this module yet. Take a 5-minute diagnostic run.'
              : `Your current best score is ${recommendedModule.bestScore}%. Review the simulation and retake to reach 80%+ mastery.`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onLaunchQuizModule(recommendedModule.meta.id)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg min-h-[44px] whitespace-nowrap shrink-0"
        >
          <span>Practice Module</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Main Two-Column Grid: Quiz Mastery Breakdown + Simulation Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Quiz Module Breakdown */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Quiz Module Scores
            </h2>
            <span className="text-xs text-slate-500">Target: 80% for OCR readiness</span>
          </div>

          <div className="divide-y divide-slate-200">
            {moduleStats.map(({ meta, bestScore, latestScore, attemptsCount }) => {
              const statusLabel = getModuleStatusLabel(bestScore);
              return (
                <div
                  key={meta.id}
                  className="py-4 first:pt-0 last:pb-0 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{meta.title}</h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {meta.specRef}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {statusLabel}
                        {attemptsCount > 0 && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            Latest: {latestScore}%
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 self-start sm:self-center">
                      <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        {bestScore !== null ? `${bestScore}%` : '—'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onLaunchQuizModule(meta.id)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg min-h-[36px] whitespace-nowrap"
                      >
                        {bestScore !== null ? 'Retake' : 'Start'}
                      </button>
                    </div>
                  </div>

                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        (bestScore ?? 0) >= 80
                          ? 'bg-emerald-600'
                          : (bestScore ?? 0) >= 50
                          ? 'bg-sky-600'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${bestScore ?? 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Practical Simulation Checkpoints */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Simulation Milestones
            </h2>
            <p className="text-xs text-slate-500">
              Automatically unlocked as you complete visual traces in the labs.
            </p>
          </div>

          <div className="space-y-3">
            {SIMULATION_MILESTONES.map((milestone) => {
              const done = progress.completedMilestones.includes(milestone.id);
              const targetView: AppView = milestone.id.startsWith('dns')
                ? 'dns-tracer'
                : 'packet-lab';

              return (
                <div
                  key={milestone.id}
                  className={`p-3.5 rounded-lg border flex items-start justify-between gap-3 ${
                    done
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {done ? (
                      <CheckCircle2
                        aria-label="Completed"
                        className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                      />
                    ) : (
                      <Circle
                        aria-label="Incomplete"
                        className="w-4 h-4 text-slate-400 shrink-0 mt-0.5"
                      />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{milestone.title}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{milestone.description}</p>
                    </div>
                  </div>

                  {!done && (
                    <button
                      type="button"
                      onClick={() => onNavigate(targetView)}
                      className="text-xs font-medium text-sky-700 hover:text-sky-800 whitespace-nowrap shrink-0 mt-0.5"
                    >
                      Open Lab
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent Quiz History Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Recent Quiz Attempts
        </h2>

        {progress.attempts.length === 0 ? (
          <div className="py-8 text-center space-y-3 border border-dashed border-slate-200 rounded-lg">
            <p className="text-sm text-slate-600">
              No quiz attempts recorded yet. Complete any module to track your revision scores here.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('quizzes')}
              className="px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg min-h-[42px]"
            >
              Browse Quiz Modules
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4">Module</th>
                  <th className="py-2.5 px-4">Score</th>
                  <th className="py-2.5 px-4">Accuracy</th>
                  <th className="py-2.5 px-4">Time</th>
                  <th className="py-2.5 pl-4 text-right">Completed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {progress.attempts.slice(0, 10).map((attempt) => {
                  const mod = QUIZ_MODULES.find((m) => m.id === attempt.moduleId);
                  return (
                    <tr key={attempt.id} className="text-slate-700">
                      <td className="py-3 pr-4 font-medium text-slate-900">
                        {mod ? mod.title : attempt.moduleId}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums">
                        {attempt.score} / {attempt.total}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-semibold tabular-nums">
                        {attempt.percentage}%
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-500">
                        {attempt.durationSeconds}s
                      </td>
                      <td className="py-3 pl-4 text-right text-xs text-slate-500 tabular-nums">
                        {new Date(attempt.completedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
