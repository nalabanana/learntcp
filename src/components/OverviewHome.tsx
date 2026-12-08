import { ArrowRight, CheckCircle2, Globe, Layers, ListChecks } from 'lucide-react';
import { useState } from 'react';
import { OSI_LAYERS, SIMULATION_MILESTONES } from '../data/protocolsData';
import { QUIZ_MODULES } from '../data/quizData';
import { AppView, StudentProgressState } from '../types/learning';
import { computeOverallMastery } from '../utils/storage';

interface OverviewHomeProps {
  progress: StudentProgressState;
  onNavigate: (view: AppView) => void;
  onToggleLayerReviewed: (osiNumber: number) => void;
}

export default function OverviewHome({
  progress,
  onNavigate,
  onToggleLayerReviewed,
}: OverviewHomeProps) {
  const [selectedLayerNum, setSelectedLayerNum] = useState<number>(4);

  const selectedLayer =
    OSI_LAYERS.find((layer) => layer.osiNumber === selectedLayerNum) ?? OSI_LAYERS[0];

  const overallMastery = computeOverallMastery(progress);
  const completedModulesCount = QUIZ_MODULES.filter((mod) =>
    progress.attempts.some((a) => a.moduleId === mod.id)
  ).length;
  const isLayerReviewed = progress.reviewedLayerNumbers.includes(selectedLayer.osiNumber);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Hero Split: Left Editorial Intro + Right Interactive OSI/TCP-IP Stack Explorer */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="space-y-5">
            <p className="text-xs font-medium text-slate-500">
              OCR A-Level Computer Science · H446 Topic 1.3.2
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-[1.15]">
              Master TCP/IP, DNS &amp; Protocol Layers Through Live Packet Traces
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Step through data encapsulation from Application to Physical bits, inspect how
              routers rewrite MAC frames while preserving IP addresses, trace recursive DNS
              queries, and test your knowledge against OCR mark-scheme questions.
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

        {/* Right Interactive Focal Card: OSI 7-Layer vs TCP/IP 4-Layer Reference */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Interactive OSI &amp; TCP/IP Stack Map
              </h2>
              <p className="text-sm text-slate-500">
                Select any layer to inspect protocols, PDUs, and exam notes.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap shrink-0">
              {progress.reviewedLayerNumbers.length}/7 reviewed
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            {/* Clickable 7-Layer Stack */}
            <div className="sm:col-span-6 space-y-1.5" role="listbox" aria-label="OSI Layers">
              {OSI_LAYERS.map((layer) => {
                const selected = layer.osiNumber === selectedLayer.osiNumber;
                const reviewed = progress.reviewedLayerNumbers.includes(layer.osiNumber);
                return (
                  <button
                    key={layer.osiNumber}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => setSelectedLayerNum(layer.osiNumber)}
                    className={`w-full text-left px-3 py-2 rounded-lg border transition-colors flex items-center justify-between gap-2 min-h-[40px] ${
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
                        L{layer.osiNumber}
                      </span>
                      <span className="text-sm font-medium truncate">{layer.osiName}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-slate-500">{layer.tcpIpName}</span>
                      {reviewed && (
                        <CheckCircle2
                          aria-label="Reviewed"
                          className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Layer Detail Readout */}
            <div className="sm:col-span-6 bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Layer {selectedLayer.osiNumber}: {selectedLayer.osiName}
                  </h3>
                  <span className="font-mono text-xs text-sky-700 font-medium">
                    PDU: {selectedLayer.pdu}
                  </span>
                </div>

                <p className="text-xs text-slate-500">
                  TCP/IP Layer: <strong className="text-slate-800">{selectedLayer.tcpIpName}</strong>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  Hardware: <strong className="text-slate-800">{selectedLayer.hardware}</strong>
                </p>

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
                  <p className="text-xs font-medium text-slate-500 mb-1">OCR Exam Tip</p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {selectedLayer.examNote}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleLayerReviewed(selectedLayer.osiNumber)}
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
          <p className="mt-1 text-xs text-slate-500">Combined quizzes &amp; labs</p>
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
            {progress.reviewedLayerNumbers.length} / 7
          </p>
          <p className="mt-1 text-xs text-slate-500">OSI reference layers</p>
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
              Follow the simulations first, then test your recall under exam-style questions.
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
                Watch HTTP, HTTPS, SMTP, or FTP payloads get encapsulated across OSI and TCP/IP
                layers, cross a router hop, and decapsulate at the destination.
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
                Compare recursive vs iterative queries and cache hits vs misses across the Local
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
                03. OCR Exam Quiz Modules
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Practice 28 targeted questions across 4 modules covering protocol stacks, ports,
                three-way handshakes, DNS records, and Paper 1 scenarios.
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
