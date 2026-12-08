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
  address: string;
}

const DNS_NODES: DnsNodeMeta[] = [
  { id: 'client', label: 'Student Browser', role: 'Initiates FQDN lookup', address: '192.168.1.24' },
  { id: 'local-cache', label: 'Local OS Cache', role: 'Checks TTL cache first', address: '127.0.0.1' },
  { id: 'resolver', label: 'ISP Recursive Resolver', role: 'Walks hierarchy on behalf of client', address: '8.8.8.8' },
  { id: 'root', label: 'Root Name Server (.)', role: 'Directs to TLD server', address: '198.41.0.4' },
  { id: 'tld', label: 'TLD Name Server', role: 'Manages .uk / .org zones', address: '156.154.100.3' },
  { id: 'authoritative', label: 'Authoritative Server', role: 'Holds official A / MX records', address: 'Zone Master' },
];

type RecordTab = 'A' | 'AAAA' | 'MX' | 'NS';

export default function DnsSimulation({ onCompleteMilestone }: DnsSimulationProps) {
  const [selectedDomain, setSelectedDomain] = useState<string>(DNS_DOMAIN_PRESETS[0].domain);
  const [lookupMode, setLookupMode] = useState<'iterative' | 'recursive'>('iterative');
  const [cacheHit, setCacheHit] = useState<boolean>(false);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeRecordTab, setActiveRecordTab] = useState<RecordTab>('A');

  const preset = useMemo(
    () => DNS_DOMAIN_PRESETS.find((d) => d.domain === selectedDomain) ?? DNS_DOMAIN_PRESETS[0],
    [selectedDomain]
  );

  const traceSteps = useMemo(
    () => buildDnsTrace(preset, lookupMode, cacheHit),
    [preset, lookupMode, cacheHit]
  );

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
      if (cacheHit) {
        onCompleteMilestone('dns-cache-hit');
      } else {
        onCompleteMilestone('dns-recursive-trace');
      }
    }
  }, [stepIndex, traceSteps.length, cacheHit, onCompleteMilestone]);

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
            Interactive Simulation · Domain Name System Hierarchy &amp; Caching
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            DNS Resolution Tracer
          </h1>
        </div>
        <p className="text-xs text-slate-500">
          Resolves human-readable FQDNs to IPv4/IPv6 addresses over UDP/TCP port 53
        </p>
      </div>

      {/* Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* Domain Selector */}
          <div className="md:col-span-5 space-y-1.5">
            <label htmlFor="dns-domain" className="block text-xs font-medium text-slate-600">
              Target Domain Name (FQDN)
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

          {/* Query Type Switcher */}
          <div className="md:col-span-4 space-y-1.5">
            <span className="block text-xs font-medium text-slate-600">Resolution Mode</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setLookupMode('iterative');
                  resetTrace();
                }}
                className={`px-3 py-2 rounded-lg text-xs font-medium border min-h-[42px] transition-colors ${
                  lookupMode === 'iterative'
                    ? 'bg-sky-50 border-sky-600 text-sky-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Iterative Referrals
              </button>
              <button
                type="button"
                onClick={() => {
                  setLookupMode('recursive');
                  resetTrace();
                }}
                className={`px-3 py-2 rounded-lg text-xs font-medium border min-h-[42px] transition-colors ${
                  lookupMode === 'recursive'
                    ? 'bg-sky-50 border-sky-600 text-sky-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Chained Recursive
              </button>
            </div>
          </div>

          {/* Cache Hit vs Miss */}
          <div className="md:col-span-3 space-y-1.5">
            <span className="block text-xs font-medium text-slate-600">Local Cache State</span>
            <div className="grid grid-cols-2 gap-1.5">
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
                Cache Miss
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
                Cache Hit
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
            Hop {stepIndex + 1} of {traceSteps.length}
          </div>
        </div>
      </div>

      {/* Two-Zone Stage + Concept Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Hierarchy Network Diagram + Hop Sequence Log */}
        <div className="lg:col-span-7 xl:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900">
              DNS Hierarchy Topology
            </h2>
            <span
              className={`px-2.5 py-1 rounded-md border text-xs font-medium ${getMessageBadgeStyle(
                currentStep.messageType
              )}`}
            >
              {currentStep.messageType} · {currentStep.protocolPort}
            </span>
          </div>

          {/* 6-Node Responsive Topology Grid */}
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
                  <div className="flex items-center justify-between gap-2">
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
                  </div>

                  <p className="text-xs text-slate-600">{node.role}</p>

                  <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-500">{node.address}</span>
                    {isSender && (
                      <span className="text-indigo-700 font-semibold">Sending</span>
                    )}
                    {isReceiver && (
                      <span className="text-sky-700 font-semibold">Receiving</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Transfer Banner */}
          <div className="rounded-lg bg-slate-900 text-slate-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Active Message Exchange</p>
              <p className="font-mono text-xs sm:text-sm text-sky-300">
                {DNS_NODES.find((n) => n.id === currentStep.from)?.label} -&gt;{' '}
                {DNS_NODES.find((n) => n.id === currentStep.to)?.label}
              </p>
            </div>
            <div className="font-mono text-xs bg-slate-800 px-3 py-2 rounded border border-slate-700 text-slate-100">
              {currentStep.packetDetail}
            </div>
          </div>

          {/* Step Log Selector */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-500">Resolution Sequence Log</h3>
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

        {/* Right: Step Concept Inspector & Live DNS Records */}
        <aside className="lg:col-span-5 xl:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-sky-700">
                Step {currentStep.stepNumber} of {traceSteps.length} · {currentStep.messageType}
              </p>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {currentStep.title}
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">{currentStep.explanation}</p>
            </div>

            {currentStep.resolvedIp && (
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1">
                <p className="text-xs font-semibold text-emerald-900">
                  IP Address Resolved &amp; Cached
                </p>
                <p className="font-mono text-sm font-semibold text-emerald-800 tabular-nums">
                  {preset.domain} -&gt; {currentStep.resolvedIp}
                </p>
                <p className="text-xs text-emerald-700 tabular-nums">
                  Time To Live (TTL): {currentStep.ttlSeconds ?? preset.ttlSeconds} seconds
                </p>
              </div>
            )}
          </div>

          {/* DNS Record Types Reference for Selected Domain */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                DNS Resource Records
              </h3>
              <p className="text-xs text-slate-500">
                Inspect the authoritative zone records for {preset.domain}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
              {(['A', 'AAAA', 'MX', 'NS'] as RecordTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveRecordTab(tab)}
                  className={`py-1.5 text-xs font-mono font-semibold rounded-md transition-colors min-h-[36px] ${
                    activeRecordTab === tab
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs">
              {activeRecordTab === 'A' && (
                <>
                  <p className="font-semibold text-slate-900">A Record (IPv4 Address)</p>
                  <p className="font-mono text-slate-800">{preset.ipV4}</p>
                  <p className="text-slate-600">
                    Maps a domain name directly to a 32-bit IPv4 address.
                  </p>
                </>
              )}
              {activeRecordTab === 'AAAA' && (
                <>
                  <p className="font-semibold text-slate-900">AAAA Record (IPv6 Address)</p>
                  <p className="font-mono text-slate-800 break-all">{preset.ipV6}</p>
                  <p className="text-slate-600">
                    Maps a domain name to a 128-bit IPv6 address to prevent IPv4 exhaustion.
                  </p>
                </>
              )}
              {activeRecordTab === 'MX' && (
                <>
                  <p className="font-semibold text-slate-900">MX Record (Mail Exchanger)</p>
                  <p className="font-mono text-slate-800">{preset.mxRecord}</p>
                  <p className="text-slate-600">
                    Directs SMTP email servers where to deliver mail for this domain.
                  </p>
                </>
              )}
              {activeRecordTab === 'NS' && (
                <>
                  <p className="font-semibold text-slate-900">NS Record (Name Server)</p>
                  <p className="font-mono text-slate-800">{preset.authoritativeNs}</p>
                  <p className="text-slate-600">
                    Identifies the authoritative DNS servers responsible for this domain’s zone.
                  </p>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
