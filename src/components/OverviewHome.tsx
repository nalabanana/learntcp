import { ArrowRight, CheckCircle2, Globe, Layers, ListChecks } from 'lucide-react';
import { useState } from 'react';
import { SIMULATION_MILESTONES, TCPIP_LAYERS } from '../data/protocolsData';
import { QUIZ_MODULES } from '../data/quizData';
import { AppView, StudentProgressState } from '../types/learning';
import { computeOverallMastery } from '../utils/storage';

interface OverviewHomeProps {
  progress: StudentProgressState;
  onNavigate: (view: AppView) => void;
  onToggleLayerReviewed: (layerNumber: number) => void;
}

export default function OverviewHome({
  progress,
  onNavigate,
  onToggleLayerReviewed,
}: OverviewHomeProps) {
  const [selectedLayerNum, setSelectedLayerNum] = useState<number>(4);

  const selectedLayer =
    TCPIP_LAYERS.find((layer) => layer.layerNumber === selectedLayerNum) ?? TCPIP_LAYERS[0];

  const overallMastery = computeOverallMastery(progress);
  const completedModulesCount = QUIZ_MODULES.filter((mod) =>
    progress.attempts.some((a) => a.moduleId === mod.id)
  ).length;
  const isLayerReviewed = progress.reviewedLayerNumbers.includes(selectedLayer.layerNumber);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Hero Split: Left Intro + Right Interactive 4-Layer TCP/IP Stack Explorer */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="space-y-5">
            <p className="text-xs font-medium text-slate-500">
              OCR A-Level Computer Science · 1.3.2 Networks
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-[1.15]">
              Learn the TCP/IP Stack, Packet Switching &amp; DNS
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Focused strictly on what you need for OCR 1.3.2: step through the 4-layer TCP/IP
              stack, compare packet switching with circuit switching, trace how DNS resolves domain
              names into IP addresses, and test yourself with exam-style questions.
            </p>
          </div>

          <div className="pt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('packet-lab')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors min-h-[44px] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
            >
              <span>Launch Packet Lab</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dns-tracer')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors min-h-[44px] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
            >
              <span>Open DNS Tracer</span>
            </button>
          </div>
        </div>

        {/* Right Interactive Focal Card: 4-Layer TCP/IP Stack */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                The 4-Layer TCP/IP Stack
              </h2>
              <p className="text-sm text-slate-500">
                Click any layer to review its role, protocols, and exam tips.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap shrink-0">
              {progress.reviewedLayerNumbers.length}/4 reviewed
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            {/* Clickable 4-Layer Stack */}
            <div className="sm:col-span-5 space-y-2" role="listbox" aria-label="TCP/IP Layers">
              {TCPIP_LAYERS.map((layer) => {
                const selected = layer.layerNumber === selectedLayer.layerNumber;
                const reviewed = progress.reviewedLayerNumbers.includes(layer.layerNumber);
                return (
                  <button
                    key={layer.layerNumber}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => setSelectedLayerNum(layer.layerNumber)}
                    className={`w-full text-left px-3.5 py-3 rounded-lg border transition-colors flex items-center justify-between gap-2 min-h-[48px] ${
                      selected
                        ? 'bg-sky-50 border-sky-600 text-slate-900'
                        : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`font-mono text-xs font-semibold w-5 text-center shrink-0 ${
                          selected ? 'text-sky-700' : 'text-slate-500'
                        }`}
                      >
                        L{layer.layerNumber}
                      </span>
                      <span className="text-sm font-semibold truncate">{layer.name}</span>
                    </div>
                    {reviewed && (
                      <CheckCircle2
                        aria-label="Reviewed"
                        className="w-4 h-4 text-emerald-600 shrink-0"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected Layer Detail Readout */}
            <div className="sm:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Layer {selectedLayer.layerNumber}: {selectedLayer.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Hardware: <strong className="text-slate-800">{selectedLayer.hardware}</strong>
                  </p>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {selectedLayer.keyFunction}
                </p>

                <div className="pt-2 border-t border-slate-200">
                  <p className="text-xs font-medium text-slate-500 mb-1">Key Protocols</p>
                  <p className="font-mono text-xs text-slate-800 leading-relaxed">
                    {selectedLayer.protocols.join(' · ')}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <p className="text-xs font-medium text-slate-500 mb-1">OCR Exam Note</p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {selectedLayer.examNote}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleLayerReviewed(selectedLayer.layerNumber)}
                className={`w-full py-2 px-3 rounded-lg text-xs font-medium border transition-colors min-h-[40px] ${
                  isLayerReviewed
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {isLayerReviewed ? 'Marked as Reviewed' : 'Mark Layer Reviewed'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Readiness Strip */}
      <section aria-label="Study Progress Summary" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Overall Mastery</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {overallMastery}%
          </p>
          <p className="mt-1 text-xs text-slate-500">Quizzes &amp; simulations</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Quiz Modules</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {completedModulesCount} / {QUIZ_MODULES.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Modules attempted</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Lab Milestones</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {progress.completedMilestones.length} / {SIMULATION_MILESTONES.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Simulation checkpoints</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Layers Reviewed</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {progress.reviewedLayerNumbers.length} / 4
          </p>
          <p className="mt-1 text-xs text-slate-500">TCP/IP stack layers</p>
        </div>
      </section>

      {/* Three Core Study Modes */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Interactive Revision Modules
            </h2>
            <p className="text-sm text-slate-600">
              Built directly around OCR 1.3.2 Networks revision notes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-sm font-medium text-sky-700 hover:text-sky-800 self-start sm:self-auto"
          >
            View full progress dashboard
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                01. Packet Transmission Lab
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                See how encapsulation adds headers down the 4 TCP/IP layers, how routers swap MAC
                addresses, and how packet switching reassembles data.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('packet-lab')}
              className="w-full py-2.5 px-4 text-sm font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors min-h-[44px] flex items-center justify-between"
            >
              <span>Open Packet Lab</span>
              <ArrowRight className="w-4 h-4 text-slate-600" />
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                02. DNS Resolution Tracer
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Trace how a browser translates a domain name into an IP address using the Local
                Cache, ISP Resolver, Root, TLD, and Authoritative servers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dns-tracer')}
              className="w-full py-2.5 px-4 text-sm font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors min-h-[44px] flex items-center justify-between"
            >
              <span>Open DNS Tracer</span>
              <ArrowRight className="w-4 h-4 text-slate-600" />
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <ListChecks className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                03. OCR 1.3.2 Quizzes
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Practice 20 focused questions on the TCP/IP stack, protocols, DNS, packet
                switching, routers, gateways, firewalls, and proxies.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quizzes')}
              className="w-full py-2.5 px-4 text-sm font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors min-h-[44px] flex items-center justify-between"
            >
              <span>Start Quizzes</span>
              <ArrowRight className="w-4 h-4 text-slate-600" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
