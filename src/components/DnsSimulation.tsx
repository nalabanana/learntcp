import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Database,
  Globe,
  HardDrive,
  Laptop,
  Pause,
  Play,
  RotateCcw,
  Server,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { buildDnsTrace, DNS_DOMAIN_PRESETS } from '../data/protocolsData';
import { DnsNodeId, SimulationMilestoneId } from '../types/learning';

interface DnsSimulationProps {
  onCompleteMilestone: (milestoneId: SimulationMilestoneId) => void;
}

interface DnsNodeMeta {
  id: DnsNodeId;
  label: string;
  role: string;
}

const DNS_NODES: DnsNodeMeta[] = [
  { id: 'client', label: 'Web Browser', role: 'User enters domain name' },
  { id: 'local-cache', label: 'Local DNS Cache', role: 'Checks saved IP addresses first' },
  { id: 'resolver', label: 'ISP DNS Resolver', role: 'Queries the DNS hierarchy' },
  { id: 'root', label: 'Root Server', role: 'Directs to the TLD server' },
  { id: 'tld', label: 'TLD Server', role: 'Handles .uk or .com domains' },
  { id: 'authoritative', label: 'Authoritative Server', role: 'Holds the exact domain IP' },
];

export default function DnsSimulation({ onCompleteMilestone }: DnsSimulationProps) {
  const [selectedDomain, setSelectedDomain] = useState<string>(DNS_DOMAIN_PRESETS[0].domain);
  const [cacheHit, setCacheHit] = useState<boolean>(false);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const preset = useMemo(
    () => DNS_DOMAIN_PRESETS.find((d) => d.domain === selectedDomain) ?? DNS_DOMAIN_PRESETS[0],
    [selectedDomain]
  );

  const traceSteps = useMemo(() => buildDnsTrace(preset, cacheHit), [preset, cacheHit]);
  const currentStep = traceSteps[stepIndex] ?? traceSteps[0];

  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= traceSteps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1700);
    return () => window.clearInterval(timer);
  }, [isPlaying, traceSteps.length]);

  useEffect(() => {
    if (stepIndex === traceSteps.length - 1) {
      onCompleteMilestone('dns-lookup-trace');
    }
  }, [stepIndex, traceSteps.length, onCompleteMilestone]);

  const resetTrace = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  const getNodeIcon = (id: DnsNodeId) => {
    switch (id) {
      case 'client':
        return <Laptop className="w-4 h-4" />;
      case 'local-cache':
        return <HardDrive className="w-4 h-4" />;
      case 'resolver':
        return <Server className="w-4 h-4" />;
      case 'root':
        return <Globe className="w-4 h-4" />;
      case 'tld':
        return <Database className="w-4 h-4" />;
      case 'authoritative':
        return <CheckCircle2 className="w-4 h-4" />;
    }
  };

  const getMessageBadgeStyle = (type: string) => {
    switch (type) {
      case 'Answer':
      case 'Cache Hit':
        return 'bg-emerald-50 border-emerald-200 text-emerald-800';
      case 'Referral':
        return 'bg-amber-50 border-amber-200 text-amber-800';
      default:
        return 'bg-sky-50 border-sky-200 text-sky-800';
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Interactive Simulation · OCR 1.3.2 Domain Name System
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            DNS Resolution Tracer
          </h1>
        </div>
        <p className="text-xs text-slate-500">
          The “phonebook of the Internet” mapping domain names to IP addresses
        </p>
      </div>

      {/* Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-7 space-y-1.5">
            <label htmlFor="dns-domain" className="block text-xs font-medium text-slate-600">
              Website Domain Name
            </label>
            <select
              id="dns-domain"
              value={selectedDomain}
              onChange={(e) => {
                setSelectedDomain(e.target.value);
                resetTrace();
              }}
              className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-900 min-h-[42px] focus:outline-none focus:ring-2 focus:ring-sky-600"
            >
              {DNS_DOMAIN_PRESETS.map((item) => (
                <option key={item.domain} value={item.domain}>
                  {item.domain}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-5 space-y-1.5">
            <span className="block text-xs font-medium text-slate-600">Local Cache State</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setCacheHit(false);
                  resetTrace();
                }}
                className={`px-3 py-2 rounded-lg text-xs font-medium border min-h-[42px] transition-colors ${
                  !cacheHit
                    ? 'bg-indigo-50 border-indigo-600 text-indigo-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Cache Miss (Full Lookup)
              </button>
              <button
                type="button"
                onClick={() => {
                  setCacheHit(true);
                  resetTrace();
                }}
                className={`px-3 py-2 rounded-lg text-xs font-medium border min-h-[42px] transition-colors ${
                  cacheHit
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Cache Hit (Saved Locally)
              </button>
            </div>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (stepIndex >= traceSteps.length - 1) {
                  setStepIndex(0);
                }
                setIsPlaying((prev) => !prev);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg min-h-[42px]"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>
                {isPlaying ? 'Pause' : stepIndex >= traceSteps.length - 1 ? 'Replay' : 'Run Lookup'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIndex((prev) => Math.max(prev - 1, 0));
              }}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 min-h-[42px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIndex((prev) => Math.min(prev + 1, traceSteps.length - 1));
              }}
              disabled={stepIndex >= traceSteps.length - 1}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 min-h-[42px]"
            >
              <span>Step Forward</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={resetTrace}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg min-h-[42px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>

          <div className="text-xs font-mono tabular-nums text-slate-600">
            Step {stepIndex + 1} of {traceSteps.length}
          </div>
        </div>
      </div>

      {/* Two-Zone Stage + Concept Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 xl:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900">
              DNS Lookup Path
            </h2>
            <span
              className={`px-2.5 py-1 rounded-md border text-xs font-medium ${getMessageBadgeStyle(
                currentStep.messageType
              )}`}
            >
              {currentStep.messageType}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {DNS_NODES.map((node) => {
              const isSender = currentStep.from === node.id;
              const isReceiver = currentStep.to === node.id;
              const isBypassedInCacheHit =
                cacheHit && node.id !== 'client' && node.id !== 'local-cache';

              return (
                <div
                  key={node.id}
                  className={`rounded-lg border p-4 transition-colors space-y-2 ${
                    isReceiver
                      ? 'border-sky-600 bg-sky-50/70'
                      : isSender
                      ? 'border-indigo-500 bg-indigo-50/50'
                      : isBypassedInCacheHit
                      ? 'border-slate-200 bg-slate-50/50 opacity-45'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`p-1.5 rounded-md ${
                        isReceiver
                          ? 'bg-sky-600 text-white'
                          : isSender
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {getNodeIcon(node.id)}
                    </span>
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {node.label}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">{node.role}</p>

                  {(isSender || isReceiver) && (
                    <p className="text-[11px] font-mono font-semibold pt-1 text-sky-800">
                      {isSender ? 'Sending query' : 'Active step'}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Active Transfer Banner */}
          <div className="rounded-lg bg-slate-900 text-slate-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Current Lookup Message</p>
              <p className="font-mono text-xs sm:text-sm text-sky-300">
                {DNS_NODES.find((n) => n.id === currentStep.from)?.label} -&gt;{' '}
                {DNS_NODES.find((n) => n.id === currentStep.to)?.label}
              </p>
            </div>
            <div className="font-mono text-xs bg-slate-800 px-3 py-2 rounded border border-slate-700 text-slate-100">
              {currentStep.packetDetail}
            </div>
          </div>

          {/* Step Log */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-500">Lookup Steps</h3>
            <div className="space-y-1.5">
              {traceSteps.map((step, idx) => {
                const active = idx === stepIndex;
                return (
                  <button
                    key={step.stepNumber}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIndex(idx);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-3 transition-colors min-h-[40px] ${
                      active
                        ? 'bg-sky-50 border-sky-600 text-slate-900 font-semibold'
                        : idx < stepIndex
                        ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{step.title}</span>
                    <span className="font-mono text-[11px] shrink-0 text-slate-500">
                      {step.messageType}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Concise OCR Exam Explanation */}
        <aside className="lg:col-span-5 xl:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-sky-700">
                Step {currentStep.stepNumber} of {traceSteps.length}
              </p>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {currentStep.title}
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">{currentStep.explanation}</p>
            </div>

            {currentStep.resolvedIp && (
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1">
                <p className="text-xs font-semibold text-emerald-900">
                  IP Address Found &amp; Cached
                </p>
                <p className="font-mono text-sm font-semibold text-emerald-800 tabular-nums">
                  {preset.domain} -&gt; {currentStep.resolvedIp}
                </p>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3 text-xs text-slate-700 leading-relaxed">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Key OCR Exam Points for DNS
            </h3>
            <p>
              1. <strong>Purpose:</strong> Translates human-readable domain names into numeric IP
              addresses so the Network layer can route packets.
            </p>
            <p>
              2. <strong>Hierarchy:</strong> If not cached locally, a DNS resolver checks the{' '}
              <strong>Root server</strong> -&gt; <strong>TLD server</strong> -&gt;{' '}
              <strong>Authoritative DNS server</strong>.
            </p>
            <p>
              3. <strong>Caching:</strong> Saving resolved IPs locally speeds up repeat visits and
              reduces traffic on DNS servers.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
