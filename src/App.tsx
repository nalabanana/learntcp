/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import Dashboard from './components/Dashboard';
import DnsSimulation from './components/DnsSimulation';
import Header from './components/Header';
import OverviewHome from './components/OverviewHome';
import PacketSimulation from './components/PacketSimulation';
import QuizModule from './components/QuizModule';
import {
  AppView,
  QuizAttempt,
  QuizModuleId,
  SimulationMilestoneId,
  StudentProgressState,
} from './types/learning';
import {
  clearAllProgress,
  loadProgress,
  markSimulationMilestone,
  recordQuizAttempt,
  toggleReviewedLayer,
} from './utils/storage';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [progress, setProgress] = useState<StudentProgressState>(() => loadProgress());
  const [queuedQuizModule, setQueuedQuizModule] = useState<QuizModuleId | null>(null);

  const handleNavigate = useCallback((view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCompleteMilestone = useCallback((milestoneId: SimulationMilestoneId) => {
    setProgress((prev) => markSimulationMilestone(prev, milestoneId));
  }, []);

  const handleToggleLayerReviewed = useCallback((osiNumber: number) => {
    setProgress((prev) => toggleReviewedLayer(prev, osiNumber));
  }, []);

  const handleRecordAttempt = useCallback((attempt: QuizAttempt) => {
    setProgress((prev) => recordQuizAttempt(prev, attempt));
  }, []);

  const handleLaunchQuizModule = useCallback(
    (moduleId: QuizModuleId) => {
      setQueuedQuizModule(moduleId);
      handleNavigate('quizzes');
    },
    [handleNavigate]
  );

  const handleClearParentModule = useCallback(() => {
    setQueuedQuizModule(null);
  }, []);

  const handleResetProgress = useCallback(() => {
    setProgress(clearAllProgress());
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeView === 'overview' && (
          <OverviewHome
            progress={progress}
            onNavigate={handleNavigate}
            onToggleLayerReviewed={handleToggleLayerReviewed}
          />
        )}

        {activeView === 'packet-lab' && (
          <PacketSimulation
            completedMilestones={progress.completedMilestones}
            onCompleteMilestone={handleCompleteMilestone}
          />
        )}

        {activeView === 'dns-tracer' && (
          <DnsSimulation onCompleteMilestone={handleCompleteMilestone} />
        )}

        {activeView === 'quizzes' && (
          <QuizModule
            progress={progress}
            selectedModuleFromParent={queuedQuizModule}
            onClearParentModule={handleClearParentModule}
            onRecordAttempt={handleRecordAttempt}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'dashboard' && (
          <Dashboard
            progress={progress}
            onLaunchQuizModule={handleLaunchQuizModule}
            onNavigate={handleNavigate}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            NetStack OCR · Interactive Revision for OCR A-Level Computer Science (H446)
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('packet-lab')}
              className="hover:text-slate-900 transition-colors"
            >
              Packet Lab
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('dns-tracer')}
              className="hover:text-slate-900 transition-colors"
            >
              DNS Tracer
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('quizzes')}
              className="hover:text-slate-900 transition-colors"
            >
              Quizzes
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('dashboard')}
              className="hover:text-slate-900 transition-colors"
            >
              Dashboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
