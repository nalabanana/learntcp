import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { QUIZ_MODULES, QUIZ_QUESTIONS } from '../data/quizData';
import {
  AppView,
  QuizAttempt,
  QuizModuleId,
  StudentProgressState,
} from '../types/learning';
import { getModuleBestScore } from '../utils/storage';

interface QuizModuleProps {
  progress: StudentProgressState;
  selectedModuleFromParent: QuizModuleId | null;
  onClearParentModule: () => void;
  onRecordAttempt: (attempt: QuizAttempt) => void;
  onNavigate: (view: AppView) => void;
}

export default function QuizModule({
  progress,
  selectedModuleFromParent,
  onClearParentModule,
  onRecordAttempt,
  onNavigate,
}: QuizModuleProps) {
  const [activeModuleId, setActiveModuleId] = useState<QuizModuleId | null>(
    selectedModuleFromParent
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasSubmittedCurrent, setHasSubmittedCurrent] = useState<boolean>(false);
  const [answersMap, setAnswersMap] = useState<Record<string, number>>({});
  const [startedAtMs, setStartedAtMs] = useState<number>(Date.now());
  const [finishedAttempt, setFinishedAttempt] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    if (selectedModuleFromParent) {
      startModule(selectedModuleFromParent);
      onClearParentModule();
    }
  }, [selectedModuleFromParent, onClearParentModule]);

  const moduleMeta = useMemo(
    () => QUIZ_MODULES.find((m) => m.id === activeModuleId) ?? null,
    [activeModuleId]
  );

  const moduleQuestions = useMemo(() => {
    if (!activeModuleId) return [];
    return QUIZ_QUESTIONS.filter((q) => q.moduleId === activeModuleId);
  }, [activeModuleId]);

  const startModule = (moduleId: QuizModuleId) => {
    setActiveModuleId(moduleId);
    setCurrentIndex(0);
    setSelectedOption(null);
    setHasSubmittedCurrent(false);
    setAnswersMap({});
    setStartedAtMs(Date.now());
    setFinishedAttempt(null);
  };

  const exitToModules = () => {
    setActiveModuleId(null);
    setFinishedAttempt(null);
    setSelectedOption(null);
    setHasSubmittedCurrent(false);
  };

  const currentQuestion = moduleQuestions[currentIndex];

  const handleSubmitAnswer = () => {
    if (selectedOption === null || !currentQuestion) return;
    setAnswersMap((prev) => ({ ...prev, [currentQuestion.id]: selectedOption }));
    setHasSubmittedCurrent(true);
  };

  const handleNextQuestion = () => {
    if (!currentQuestion || !activeModuleId) return;

    if (currentIndex < moduleQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setHasSubmittedCurrent(false);
      return;
    }

    // Complete quiz & save attempt
    let correctCount = 0;
    const missedIds: string[] = [];
    for (const q of moduleQuestions) {
      const chosen = answersMap[q.id];
      if (chosen === q.correctIndex) {
        correctCount += 1;
      } else {
        missedIds.push(q.id);
      }
    }
    const percentage = Math.round((correctCount / moduleQuestions.length) * 100);
    const durationSeconds = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));

    const attempt: QuizAttempt = {
      id: `${activeModuleId}-${Date.now()}`,
      moduleId: activeModuleId,
      score: correctCount,
      total: moduleQuestions.length,
      percentage,
      completedAt: new Date().toISOString(),
      durationSeconds,
      missedQuestionIds: missedIds,
    };

    onRecordAttempt(attempt);
    setFinishedAttempt(attempt);
  };

  // View 1: Module Selection Grid
  if (!activeModuleId || !moduleMeta) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              OCR A-Level Computer Science · Assessment Modules
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Topic Quiz Modules
            </h1>
          </div>
          <p className="text-sm text-slate-600">
            Immediate mark-scheme explanations after every question.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {QUIZ_MODULES.map((mod) => {
            const count = QUIZ_QUESTIONS.filter((q) => q.moduleId === mod.id).length;
            const best = getModuleBestScore(progress.attempts, mod.id);
            const attemptCount = progress.attempts.filter((a) => a.moduleId === mod.id).length;

            return (
              <div
                key={mod.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">
                    {mod.specRef}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="tabular-nums">{count} questions</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="tabular-nums">~{mod.estimatedMinutes} min</span>
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900">{mod.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{mod.subtitle}</p>
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                  <div className="text-xs text-slate-600 tabular-nums">
                    {best ? (
                      <span>
                        Best score:{' '}
                        <strong className="text-slate-900 font-semibold">{best.percentage}%</strong>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {attemptCount} {attemptCount === 1 ? 'attempt' : 'attempts'}
                      </span>
                    ) : (
                      <span>Not attempted yet</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => startModule(mod.id)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors min-h-[42px] whitespace-nowrap"
                  >
                    <span>{best ? 'Retake Quiz' : 'Start Quiz'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // View 2: Finished Summary Screen
  if (finishedAttempt) {
    const missedQuestions = moduleQuestions.filter((q) =>
      finishedAttempt.missedQuestionIds.includes(q.id)
    );

    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <button
          type="button"
          onClick={exitToModules}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all modules</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <p className="text-xs font-medium text-slate-500">Module Completed · {moduleMeta.specRef}</p>
              <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
                {moduleMeta.title}
              </h1>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
                {finishedAttempt.score} / {finishedAttempt.total} ({finishedAttempt.percentage}%)
              </p>
              <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                Completed in {finishedAttempt.durationSeconds}s
              </p>
            </div>
          </div>

          {missedQuestions.length === 0 ? (
            <div className="p-5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-emerald-950">
                  Full Marks Achieved (100%)
                </p>
                <p className="text-sm text-emerald-800">
                  You answered every question in this module accurately. Check your Progress
                  Dashboard or move on to the next topic.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Review Missed Questions ({missedQuestions.length})
              </h2>
              <div className="space-y-3">
                {missedQuestions.map((q) => {
                  const yourAnswerIdx = answersMap[q.id];
                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                      <p className="text-xs text-rose-700">
                        Your answer:{' '}
                        <span className="font-medium">
                          {yourAnswerIdx !== undefined ? q.options[yourAnswerIdx] : '—'}
                        </span>
                      </p>
                      <p className="text-xs text-emerald-800">
                        Correct answer:{' '}
                        <span className="font-semibold">{q.options[q.correctIndex]}</span>
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-slate-200">
                        {q.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => startModule(moduleMeta.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Module</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg min-h-[44px]"
            >
              <span>View Progress Dashboard</span>
            </button>
            <button
              type="button"
              onClick={exitToModules}
              className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 min-h-[44px]"
            >
              All Modules
            </button>
          </div>
        </div>
      </div>
    );
  }

  // View 3: Active Question Runner
  if (!currentQuestion) {
    return null;
  }

  const isCorrect =
    hasSubmittedCurrent && selectedOption === currentQuestion.correctIndex;
  const progressPct = Math.round(((currentIndex + 1) / moduleQuestions.length) * 100);

  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={exitToModules}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Quiz</span>
        </button>

        <p className="text-xs font-mono tabular-nums text-slate-600">
          Question {currentIndex + 1} of {moduleQuestions.length}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-sky-600 transition-all duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <p className="text-xs text-slate-500">
            {moduleMeta.title}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {currentQuestion.difficulty}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {currentQuestion.specRef}
          </p>
          <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">
            {currentQuestion.question}
          </h1>
        </div>

        {/* Answer Options */}
        <div className="space-y-2.5" role="radiogroup" aria-label="Answer options">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isRightAnswer = idx === currentQuestion.correctIndex;

            let optionClasses =
              'bg-white border-slate-200 text-slate-800 hover:bg-slate-50';
            if (hasSubmittedCurrent) {
              if (isRightAnswer) {
                optionClasses = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
              } else if (isSelected && !isRightAnswer) {
                optionClasses = 'bg-rose-50 border-rose-400 text-rose-950';
              } else {
                optionClasses = 'bg-slate-50/50 border-slate-200 text-slate-500';
              }
            } else if (isSelected) {
              optionClasses = 'bg-sky-50 border-sky-600 text-slate-900 font-medium';
            }

            return (
              <button
                key={idx}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={hasSubmittedCurrent}
                onClick={() => setSelectedOption(idx)}
                className={`w-full text-left p-4 rounded-lg border transition-colors flex items-start justify-between gap-3 min-h-[52px] ${optionClasses}`}
              >
                <div className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold mt-0.5 text-slate-500 shrink-0">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span className="text-sm leading-relaxed">{opt}</span>
                </div>

                {hasSubmittedCurrent && isRightAnswer && (
                  <CheckCircle2
                    aria-label="Correct option"
                    className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
                  />
                )}
                {hasSubmittedCurrent && isSelected && !isRightAnswer && (
                  <XCircle
                    aria-label="Incorrect selection"
                    className="w-5 h-5 text-rose-600 shrink-0 mt-0.5"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate Mark-Scheme Feedback */}
        {hasSubmittedCurrent && (
          <div
            className={`p-4 rounded-lg border space-y-1.5 ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-200'
                : 'bg-amber-50 border-amber-200'
            }`}
          >
            <p
              className={`text-xs font-semibold flex items-center gap-1.5 ${
                isCorrect ? 'text-emerald-900' : 'text-amber-900'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              ) : (
                <XCircle className="w-4 h-4 text-amber-700" />
              )}
              <span>{isCorrect ? 'Correct Answer' : 'Review Needed'}</span>
            </p>
            <p className="text-sm text-slate-800 leading-relaxed">
              {currentQuestion.explanation}
            </p>
          </div>
        )}

        {/* Action Button */}
        <div className="pt-2 flex items-center justify-end gap-3">
          {!hasSubmittedCurrent ? (
            <button
              type="button"
              disabled={selectedOption === null}
              onClick={handleSubmitAnswer}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg min-h-[44px]"
            >
              Check Answer
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg min-h-[44px]"
            >
              <span>
                {currentIndex < moduleQuestions.length - 1 ? 'Next Question' : 'Finish Quiz'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
