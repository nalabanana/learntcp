import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Laptop,
  Lock,
  MinusCircle,
  Pause,
  Play,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Router as RouterIcon,
  Server,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import {
  buildPacketJourney,
  NETWORK_IDENTITIES,
  PROTOCOL_PRESETS,
  TCPIP_LAYERS,
} from '../data/protocolsData';
import {
  AppProtocolPresetId,
  HeaderChangeType,
  SimulationMilestoneId,
} from '../types/learning';

interface PacketSimulationProps {
  completedMilestones: SimulationMilestoneId[];
  onCompleteMilestone: (milestoneId: SimulationMilestoneId) => void;
}

type LabMode = 'encapsulation' | 'switching';
type SwitchingMode = 'packet' | 'circuit';

interface SwitchingStep {
  id: number;
  title: string;
  summary: string;
  packets: {
    id: number;
    label: string;
    xPct: number;
    yPct: number;
    routeLabel: string;
  }[];
  bufferOrder: number[];
  examTip: string;
}

const PACKET_SWITCHING_STEPS: SwitchingStep[] = [
  {
    id: 0,
    title: '1. Message Split Into Numbered Packets',
    summary:
      'The Transport layer splits the file into 3 smaller packets. Each packet carries a header (IP addresses + packet number) and a payload.',
    packets: [
      { id: 1, label: 'Pkt 1/3', xPct: 12, yPct: 35, routeLabel: 'Ready at Sender' },
      { id: 2, label: 'Pkt 2/3', xPct: 12, yPct: 50, routeLabel: 'Ready at Sender' },
      { id: 3, label: 'Pkt 3/3', xPct: 12, yPct: 65, routeLabel: 'Ready at Sender' },
    ],
    bufferOrder: [],
    examTip:
      'Packet switching does not tie up a dedicated cable—many users share the same network links.',
  },
  {
    id: 1,
    title: '2. Packets Travel Independent Routes',
    summary:
      'Routers forward packets independently. Because the middle router is congested, Packet 2 takes the slower bottom detour while Packets 1 and 3 take the fast top path.',
    packets: [
      { id: 1, label: 'Pkt 1/3', xPct: 56, yPct: 22, routeLabel: 'Top Route (Fast)' },
      { id: 2, label: 'Pkt 2/3', xPct: 44, yPct: 78, routeLabel: 'Bottom Detour (Busy)' },
      { id: 3, label: 'Pkt 3/3', xPct: 48, yPct: 22, routeLabel: 'Top Route (Fast)' },
    ],
    bufferOrder: [],
    examTip:
      'If a router or cable fails mid-transfer, packets can dynamically reroute along another path.',
  },
  {
    id: 2,
    title: '3. Packets Arrive Out of Order at Receiver',
    summary:
      'Because the top route was faster, Packet 1 and Packet 3 arrive at the Receiver before Packet 2 finishes its detour.',
    packets: [
      { id: 1, label: 'Pkt 1/3', xPct: 88, yPct: 35, routeLabel: 'Arrived 1st' },
      { id: 2, label: 'Pkt 2/3', xPct: 68, yPct: 78, routeLabel: 'Still in transit...' },
      { id: 3, label: 'Pkt 3/3', xPct: 88, yPct: 60, routeLabel: 'Arrived 2nd' },
    ],
    bufferOrder: [1, 3],
    examTip:
      'Notice the Receiver Buffer holds [Pkt 1] and [Pkt 3] while waiting for [Pkt 2].',
  },
  {
    id: 3,
    title: '4. Sequence Numbers Reassemble the Message',
    summary:
      'Packet 2 arrives last. Using the packet sequence numbers in each header, the Receiver reorders them into 1 -> 2 -> 3 to rebuild the original data.',
    packets: [
      { id: 1, label: 'Pkt 1/3', xPct: 88, yPct: 35, routeLabel: 'Reassembled' },
      { id: 2, label: 'Pkt 2/3', xPct: 88, yPct: 50, routeLabel: 'Arrived 3rd' },
      { id: 3, label: 'Pkt 3/3', xPct: 88, yPct: 65, routeLabel: 'Reassembled' },
    ],
    bufferOrder: [1, 2, 3],
    examTip:
      'Packet switching uses bandwidth efficiently, though time is spent splitting and reassembling packets.',
  },
];

export default function PacketSimulation({
  completedMilestones,
  onCompleteMilestone,
}: PacketSimulationProps) {
  const [labMode, setLabMode] = useState<LabMode>('encapsulation');
  const [presetId, setPresetId] = useState<AppProtocolPresetId>('https');
  const [customPayload, setCustomPayload] = useState<string>(PROTOCOL_PRESETS[0].defaultPayload);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Packet Switching tab state
  const [switchingMode, setSwitchingMode] = useState<SwitchingMode>('packet');
  const [switchingStep, setSwitchingStep] = useState<number>(0);
  const [isSwitchingPlaying, setIsSwitchingPlaying] = useState<boolean>(false);

  const selectedPreset = useMemo(
    () => PROTOCOL_PRESETS.find((p) => p.id === presetId) ?? PROTOCOL_PRESETS[0],
    [presetId]
  );

  const steps = useMemo(
    () =>
      buildPacketJourney({
        ...selectedPreset,
        defaultPayload: customPayload.trim() || selectedPreset.defaultPayload,
      }),
    [selectedPreset, customPayload]
  );

  const currentStep = steps[stepIndex] ?? steps[0];

  // Auto-playback for Encapsulation
  useEffect(() => {
    if (!isPlaying || labMode !== 'encapsulation') {
      return;
    }
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2000);

    return () => window.clearInterval(timer);
  }, [isPlaying, labMode, steps.length]);

  // Auto-playback for Packet Switching
  useEffect(() => {
    if (!isSwitchingPlaying || labMode !== 'switching') {
      return;
    }
    const timer = window.setInterval(() => {
      setSwitchingStep((prev) => {
        if (prev >= PACKET_SWITCHING_STEPS.length - 1) {
          setIsSwitchingPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1900);
    return () => window.clearInterval(timer);
  }, [isSwitchingPlaying, labMode]);

  // Unlock milestones when students reach key steps
  useEffect(() => {
    if (labMode === 'encapsulation') {
      if (stepIndex === 4) {
        onCompleteMilestone('router-mac-swap');
      }
      if (stepIndex === steps.length - 1) {
        onCompleteMilestone('encapsulation-complete');
      }
    } else if (
      labMode === 'switching' &&
      switchingStep === PACKET_SWITCHING_STEPS.length - 1
    ) {
      onCompleteMilestone('packet-switching-trace');
    }
  }, [labMode, stepIndex, switchingStep, steps.length, onCompleteMilestone]);

  const handlePresetChange = (id: AppProtocolPresetId) => {
    const next = PROTOCOL_PRESETS.find((p) => p.id === id) ?? PROTOCOL_PRESETS[0];
    setPresetId(id);
    setCustomPayload(next.defaultPayload);
    setStepIndex(0);
    setIsPlaying(false);
  };

  const displayPayload = customPayload.trim() || selectedPreset.defaultPayload;

  const getChangeBannerStyle = (type: HeaderChangeType) => {
    switch (type) {
      case 'added':
        return 'bg-emerald-50 border-emerald-200 text-emerald-950';
      case 'swapped':
        return 'bg-amber-50 border-amber-300 text-amber-950';
      case 'removed':
        return 'bg-sky-50 border-sky-200 text-sky-950';
      default:
        return 'bg-slate-50 border-slate-200 text-slate-900';
    }
  };

  const getChangeIcon = (type: HeaderChangeType) => {
    switch (type) {
      case 'added':
        return <PlusCircle className="w-4 h-4 text-emerald-700 shrink-0" />;
      case 'swapped':
        return <RefreshCw className="w-4 h-4 text-amber-700 shrink-0" />;
      case 'removed':
        return <MinusCircle className="w-4 h-4 text-sky-700 shrink-0" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-slate-700 shrink-0" />;
    }
  };

  // Determine active position on top journey bar (0 = Sender, 1 = Router, 2 = Receiver)
  const activeStageIndex =
    currentStep.location === 'sender' || currentStep.location === 'link-1'
      ? currentStep.location === 'link-1'
        ? 0.5
        : 0
      : currentStep.location === 'router'
      ? 1
      : currentStep.location === 'link-2'
      ? 1.5
      : 2;

  return (
    <MotionConfig reducedMotion="user">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Lab Header & Workspace Mode Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Interactive Visual Simulation · OCR 1.3.2 TCP/IP &amp; Packet Switching
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Packet Transmission Lab
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Simulation mode"
            className="inline-flex items-center p-1 bg-slate-200/75 rounded-lg self-start md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={labMode === 'encapsulation'}
              onClick={() => {
                setLabMode('encapsulation');
                setIsPlaying(false);
                setIsSwitchingPlaying(false);
              }}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap min-h-[40px] ${
                labMode === 'encapsulation'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Encapsulation &amp; Router Hop
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={labMode === 'switching'}
              onClick={() => {
                setLabMode('switching');
                setIsPlaying(false);
                setIsSwitchingPlaying(false);
              }}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap min-h-[40px] ${
                labMode === 'switching'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Packet vs Circuit Switching
            </button>
          </div>
        </div>

        {labMode === 'encapsulation' ? (
          <>
            {/* Controls Toolbar */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
                <div className="lg:col-span-6 space-y-1.5">
                  <span className="block text-xs font-medium text-slate-600">
                    Application Layer Protocol
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {PROTOCOL_PRESETS.map((preset) => {
                      const active = preset.id === presetId;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handlePresetChange(preset.id)}
                          className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors min-h-[40px] whitespace-nowrap ${
                            active
                              ? 'bg-sky-50 border-sky-600 text-sky-800'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {preset.id.toUpperCase()} :{preset.port}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-1.5">
                  <label
                    htmlFor="payload-input"
                    className="block text-xs font-medium text-slate-600"
                  >
                    Message Payload
                  </label>
                  <input
                    id="payload-input"
                    type="text"
                    maxLength={48}
                    value={customPayload}
                    onChange={(e) => setCustomPayload(e.target.value)}
                    placeholder={selectedPreset.defaultPayload}
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600 min-h-[40px]"
                  />
                </div>
              </div>

              {/* Playback Action Row */}
              <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (stepIndex >= steps.length - 1) {
                        setStepIndex(0);
                      }
                      setIsPlaying((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors min-h-[42px] whitespace-nowrap"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>
                      {isPlaying ? 'Pause' : stepIndex >= steps.length - 1 ? 'Replay' : 'Play'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIndex((prev) => Math.max(prev - 1, 0));
                    }}
                    disabled={stepIndex === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed min-h-[42px]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
                    }}
                    disabled={stepIndex >= steps.length - 1}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed min-h-[42px]"
                  >
                    <span>Step Forward</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIndex(0);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg min-h-[42px]"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="text-xs font-mono tabular-nums text-slate-600">
                  Step {stepIndex + 1} of {steps.length} ·{' '}
                  <span className="font-semibold text-slate-900">{currentStep.phase}</span>
                </div>
              </div>
            </div>

            {/* Two-Zone Visual Stage + Concept Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Animated Stage */}
              <div className="lg:col-span-7 xl:col-span-8 space-y-6">
                {/* 1. Live Packet Journey Track */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-sm font-semibold text-slate-900">
                      Network Path &amp; Packet Position
                    </h2>
                    <span className="text-xs text-slate-500">
                      Watch the packet travel from Sender -&gt; Router -&gt; Receiver
                    </span>
                  </div>

                  {/* Animated Journey Track */}
                  <div className="relative pt-2 pb-1">
                    {/* Track Line */}
                    <div className="hidden sm:block absolute top-11 left-[14%] right-[14%] h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-sky-600 rounded-full"
                        animate={{ width: `${(activeStageIndex / 2) * 100}%` }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>

                    {/* 3 Main Nodes */}
                    <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
                      {/* Sender Node */}
                      <div
                        className={`rounded-lg border p-3.5 transition-colors flex flex-col justify-between gap-2 ${
                          currentStep.location === 'sender' || currentStep.location === 'link-1'
                            ? 'border-sky-600 bg-sky-50/70'
                            : 'border-slate-200 bg-slate-50/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`p-2 rounded-lg ${
                              currentStep.location === 'sender' ||
                              currentStep.location === 'link-1'
                                ? 'bg-sky-600 text-white'
                                : 'bg-white border border-slate-200 text-slate-600'
                            }`}
                          >
                            <Laptop className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900">Sender Host</p>
                            <p className="font-mono text-[11px] text-slate-500">
                              {NETWORK_IDENTITIES.clientIp}
                            </p>
                          </div>
                        </div>
                        <p className="font-mono text-[11px] text-slate-600 truncate">
                          NIC MAC: {NETWORK_IDENTITIES.clientMac}
                        </p>
                      </div>

                      {/* Router Node */}
                      <div
                        className={`rounded-lg border p-3.5 transition-colors flex flex-col justify-between gap-2 ${
                          currentStep.location === 'router'
                            ? 'border-amber-600 bg-amber-50/80'
                            : 'border-slate-200 bg-slate-50/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`p-2 rounded-lg ${
                              currentStep.location === 'router'
                                ? 'bg-amber-600 text-white'
                                : 'bg-white border border-slate-200 text-slate-600'
                            }`}
                          >
                            <RouterIcon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900">Gateway Router</p>
                            <p className="text-[11px] text-slate-500">Reads IP · Swaps MACs</p>
                          </div>
                        </div>
                        <p className="font-mono text-[11px] text-slate-600 truncate">
                          {currentStep.location === 'router'
                            ? 'Swapping Link MACs now'
                            : `LAN ${NETWORK_IDENTITIES.routerLanMac.slice(-5)} / WAN ${NETWORK_IDENTITIES.routerWanMac.slice(-5)}`}
                        </p>
                      </div>

                      {/* Receiver Node */}
                      <div
                        className={`rounded-lg border p-3.5 transition-colors flex flex-col justify-between gap-2 ${
                          currentStep.location === 'receiver' ||
                          currentStep.location === 'link-2'
                            ? 'border-emerald-600 bg-emerald-50/70'
                            : 'border-slate-200 bg-slate-50/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`p-2 rounded-lg ${
                              currentStep.location === 'receiver' ||
                              currentStep.location === 'link-2'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white border border-slate-200 text-slate-600'
                            }`}
                          >
                            <Server className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900">Receiver Server</p>
                            <p className="font-mono text-[11px] text-slate-500">
                              {selectedPreset.serverIp}
                            </p>
                          </div>
                        </div>
                        <p className="font-mono text-[11px] text-slate-600 truncate">
                          NIC MAC: {NETWORK_IDENTITIES.serverMac}
                        </p>
                      </div>
                    </div>

                    {/* Traveling Packet Indicator Strip */}
                    <div className="mt-4 bg-slate-100 border border-slate-200 rounded-lg px-3 py-2.5 space-y-2">
                      <div className="w-full flex items-center justify-between text-[11px] text-slate-600 font-medium">
                        <span>Sender Stack</span>
                        <span>Link 1</span>
                        <span>Router Hop</span>
                        <span>Link 2</span>
                        <span>Receiver Stack</span>
                      </div>

                      <div className="relative h-7 bg-white border border-slate-200 rounded-md overflow-hidden">
                        <div className="relative h-full mx-8">
                          <motion.div
                            className={`absolute top-0.5 bottom-0.5 px-3 rounded flex items-center gap-1.5 text-xs font-mono font-semibold text-white shadow-sm whitespace-nowrap ${
                              currentStep.location === 'router'
                                ? 'bg-amber-600'
                                : currentStep.phase === 'Decapsulation'
                                ? 'bg-emerald-600'
                                : 'bg-sky-600'
                            }`}
                            style={{ transform: 'translateX(-50%)' }}
                            animate={{ left: `${currentStep.progressPercent}%` }}
                            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                          >
                            <span>Packet</span>
                          </motion.div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Animated Nested Packet Wrappers + Stack Sync */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
                  {/* Explicit Step Action Banner (What was added, swapped, or removed) */}
                  <motion.div
                    key={`change-${currentStep.index}`}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`p-3.5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${getChangeBannerStyle(
                      currentStep.change.type
                    )}`}
                  >
                    <div className="flex items-center gap-2">
                      {getChangeIcon(currentStep.change.type)}
                      <span className="text-xs sm:text-sm font-semibold">
                        {currentStep.change.label}
                      </span>
                    </div>
                    <span className="font-mono text-xs">{currentStep.change.detail}</span>
                  </motion.div>

                  {/* Router MAC Swap Visual Callout when at Router Step */}
                  <AnimatePresence>
                    {currentStep.location === 'router' && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.25 }}
                        className="rounded-lg border border-amber-300 bg-amber-50/70 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-amber-950">
                            Router Hop: Why MAC Addresses Change While IP Stays Fixed
                          </p>
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded">
                            <Lock className="w-3 h-3" />
                            <span>IP Locked End-to-End</span>
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                          <div className="p-3 rounded bg-white/80 border border-amber-200 space-y-1">
                            <p className="font-sans text-[11px] font-semibold text-slate-500">
                              Incoming Link Frame (Stripped)
                            </p>
                            <p className="line-through text-slate-400">
                              Src MAC: {NETWORK_IDENTITIES.clientMac}
                            </p>
                            <p className="line-through text-slate-400">
                              Dst MAC: {NETWORK_IDENTITIES.routerLanMac}
                            </p>
                          </div>

                          <div className="p-3 rounded bg-white border border-amber-400 space-y-1">
                            <p className="font-sans text-[11px] font-semibold text-amber-800">
                              Outgoing Link Frame (New Next-Hop MACs)
                            </p>
                            <p className="text-amber-950 font-semibold">
                              Src MAC: {NETWORK_IDENTITIES.routerWanMac}
                            </p>
                            <p className="text-amber-950 font-semibold">
                              Dst MAC: {NETWORK_IDENTITIES.serverMac}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Nested Concentric Packet Wrappers + Layer Direction Indicator */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                    {/* Left: Compact Active Stack Direction */}
                    <div className="md:col-span-4 rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 flex flex-col justify-between gap-3">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                        <span>
                          {currentStep.phase === 'Decapsulation'
                            ? 'Receiver Stack'
                            : currentStep.phase === 'Router Hop'
                            ? 'Router Inspection'
                            : 'Sender Stack'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-sky-700">
                          {currentStep.phase === 'Decapsulation' ? (
                            <>
                              <ArrowUp className="w-3.5 h-3.5" />
                              <span>Up</span>
                            </>
                          ) : currentStep.phase === 'Encapsulation' ? (
                            <>
                              <ArrowDown className="w-3.5 h-3.5" />
                              <span>Down</span>
                            </>
                          ) : (
                            <span>L2 -&gt; L1</span>
                          )}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {TCPIP_LAYERS.map((layer) => {
                          const isCurrent = currentStep.tcpIpLayerNumber === layer.layerNumber;
                          const isWrapped =
                            (layer.layerNumber === 4 && currentStep.activeHeaders.appData) ||
                            (layer.layerNumber === 3 &&
                              currentStep.activeHeaders.transportHeader) ||
                            (layer.layerNumber === 2 &&
                              currentStep.activeHeaders.networkHeader) ||
                            (layer.layerNumber === 1 && currentStep.activeHeaders.linkHeader);

                          return (
                            <div
                              key={layer.layerNumber}
                              className={`px-3 py-2 rounded-md text-xs border flex items-center justify-between gap-2 transition-colors ${
                                isCurrent
                                  ? currentStep.phase === 'Decapsulation'
                                    ? 'bg-emerald-600 border-emerald-700 text-white font-semibold'
                                    : currentStep.location === 'router'
                                    ? 'bg-amber-600 border-amber-700 text-white font-semibold'
                                    : 'bg-sky-600 border-sky-700 text-white font-semibold'
                                  : isWrapped
                                  ? 'bg-white border-slate-300 text-slate-800 font-medium'
                                  : 'bg-slate-100/70 border-slate-200 text-slate-400'
                              }`}
                            >
                              <span>
                                {layer.layerNumber}. {layer.name}
                              </span>
                              <span className="text-[10px] opacity-85">
                                {isCurrent ? 'Active' : isWrapped ? 'Wrapped' : '—'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Right: Animated Nested Packet Envelopes */}
                    <div className="md:col-span-8 flex flex-col justify-center">
                      <p className="text-xs font-medium text-slate-500 mb-2">
                        Live Packet Structure (Nested Protocol Layers)
                      </p>

                      {/* Outer Link Layer Wrapper */}
                      <div className="rounded-xl bg-slate-50 border border-dashed border-slate-300 p-3 min-h-[210px] flex items-center justify-center">
                        <div className="w-full space-y-2">
                          <AnimatePresence mode="popLayout">
                            {currentStep.activeHeaders.linkHeader && (
                              <motion.div
                                key={`link-wrap-${currentStep.dstMac}`}
                                initial={{ opacity: 0, scale: 0.96, y: -6 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 1.03, y: -6 }}
                                transition={{ duration: 0.25 }}
                                className={`rounded-lg border-2 p-2.5 ${
                                  currentStep.location === 'router'
                                    ? 'bg-amber-100 border-amber-500'
                                    : 'bg-amber-50 border-amber-300'
                                }`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono text-amber-950 mb-2">
                                  <span className="font-sans font-semibold text-amber-900">
                                    1. Link Header (MAC)
                                  </span>
                                  <span>
                                    {currentStep.srcMac.slice(-8)} -&gt;{' '}
                                    {currentStep.dstMac.slice(-8)}
                                  </span>
                                </div>

                                {/* Inside Link: Network Header */}
                                <NetworkWrapper
                                  activeHeaders={currentStep.activeHeaders}
                                  srcIp={currentStep.srcIp}
                                  dstIp={currentStep.dstIp}
                                  packetInfo={currentStep.packetInfo}
                                  payload={displayPayload}
                                  isRouterStep={currentStep.location === 'router'}
                                />
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {!currentStep.activeHeaders.linkHeader && (
                            <NetworkWrapper
                              activeHeaders={currentStep.activeHeaders}
                              srcIp={currentStep.srcIp}
                              dstIp={currentStep.dstIp}
                              packetInfo={currentStep.packetInfo}
                              payload={displayPayload}
                              isRouterStep={false}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Step Scrubber 1..8 */}
                  <div className="pt-2 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Jump to any step</span>
                      <span>1–4 Encapsulate · 5 Router Swap · 6–8 Decapsulate</span>
                    </div>
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                      {steps.map((step) => {
                        const active = step.index === stepIndex;
                        const visited = step.index < stepIndex;
                        return (
                          <button
                            key={step.index}
                            type="button"
                            onClick={() => {
                              setIsPlaying(false);
                              setStepIndex(step.index);
                            }}
                            title={step.title}
                            className={`py-2 rounded-md font-mono text-xs font-medium border transition-colors min-h-[38px] ${
                              active
                                ? step.phase === 'Router Hop'
                                  ? 'bg-amber-600 border-amber-700 text-white'
                                  : step.phase === 'Decapsulation'
                                  ? 'bg-emerald-600 border-emerald-700 text-white'
                                  : 'bg-sky-600 border-sky-700 text-white'
                                : visited
                                ? 'bg-sky-50 border-sky-200 text-sky-800 hover:bg-sky-100'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {step.index + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Concept & Header Inspector */}
              <aside className="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-sky-700">
                    {currentStep.phase} · {currentStep.tcpIpLayerName} Layer
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {currentStep.title}
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {currentStep.actionSummary}
                  </p>
                </div>

                <div className="border-t border-slate-200 pt-4 space-y-2.5">
                  <h3 className="text-xs font-semibold text-slate-500">
                    Current Packet Header Values
                  </h3>
                  <dl className="divide-y divide-slate-100 text-xs">
                    <div className="py-2 flex items-center justify-between gap-4">
                      <dt className="text-slate-500">Source MAC</dt>
                      <dd className="font-mono text-slate-900 tabular-nums">
                        {currentStep.srcMac}
                      </dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-4">
                      <dt className="text-slate-500">Destination MAC</dt>
                      <dd
                        className={`font-mono tabular-nums ${
                          currentStep.location === 'router'
                            ? 'text-amber-700 font-semibold'
                            : 'text-slate-900'
                        }`}
                      >
                        {currentStep.dstMac}
                      </dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-4">
                      <dt className="text-slate-500">Source IP</dt>
                      <dd className="font-mono text-slate-900 tabular-nums">
                        {currentStep.srcIp}
                      </dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-4">
                      <dt className="text-slate-500">Destination IP</dt>
                      <dd className="font-mono text-slate-900 tabular-nums">
                        {currentStep.dstIp}
                      </dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-4">
                      <dt className="text-slate-500">Application Port</dt>
                      <dd className="font-mono text-slate-900 tabular-nums">
                        {currentStep.activeHeaders.transportHeader
                          ? `Port ${currentStep.dstPort} (${selectedPreset.id.toUpperCase()})`
                          : '—'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-900">OCR Exam Key Point</p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {currentStep.examTakeaway}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                  <span>Lab checkpoints completed</span>
                  <span className="font-mono tabular-nums font-medium text-slate-800">
                    {[
                      'encapsulation-complete',
                      'router-mac-swap',
                      'packet-switching-trace',
                    ].filter((id) =>
                      completedMilestones.includes(id as SimulationMilestoneId)
                    ).length}
                    /3
                  </span>
                </div>
              </aside>
            </div>
          </>
        ) : (
          /* Mode 2: Visual Packet Switching vs Circuit Switching */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 xl:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Packet Switching vs Circuit Switching
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Watch packets route independently, arrive out of order, and reassemble.
                  </p>
                </div>

                <div className="inline-flex p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setSwitchingMode('packet')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      switchingMode === 'packet'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Packet Switching
                  </button>
                  <button
                    type="button"
                    onClick={() => setSwitchingMode('circuit')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      switchingMode === 'circuit'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Circuit Switching
                  </button>
                </div>
              </div>

              {switchingMode === 'packet' ? (
                <>
                  {/* Animated Multi-Router Visual Topology */}
                  <div className="relative h-64 sm:h-72 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden">
                    {/* Static SVG Routes */}
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full"
                      aria-hidden="true"
                    >
                      {/* Top Fast Route */}
                      <path
                        d="M 12 50 L 38 22 L 62 22 L 88 50"
                        fill="none"
                        stroke="#CBD5E1"
                        strokeWidth="1.2"
                        strokeDasharray="2 2"
                      />
                      {/* Bottom Congested Detour */}
                      <path
                        d="M 12 50 L 42 78 L 68 78 L 88 50"
                        fill="none"
                        stroke="#CBD5E1"
                        strokeWidth="1.2"
                        strokeDasharray="2 2"
                      />
                    </svg>

                    {/* Static Node Labels */}
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-center shadow-xs">
                      <Laptop className="w-4 h-4 mx-auto text-slate-700" />
                      <span className="block text-[10px] font-semibold text-slate-800 mt-0.5">
                        Sender
                      </span>
                    </div>

                    <div className="absolute left-[38%] top-[14%] -translate-x-1/2 bg-white border border-slate-300 rounded-md px-2 py-1 text-[10px] font-medium text-slate-700">
                      Router A
                    </div>
                    <div className="absolute left-[62%] top-[14%] -translate-x-1/2 bg-white border border-slate-300 rounded-md px-2 py-1 text-[10px] font-medium text-slate-700">
                      Router B
                    </div>
                    <div className="absolute left-[50%] bottom-[10%] -translate-x-1/2 bg-amber-50 border border-amber-300 rounded-md px-2.5 py-1 text-[10px] font-medium text-amber-900">
                      Router C (Detour)
                    </div>

                    <div className="absolute right-3 top-1/2 -translate-y-1/2 bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-center shadow-xs">
                      <Server className="w-4 h-4 mx-auto text-slate-700" />
                      <span className="block text-[10px] font-semibold text-slate-800 mt-0.5">
                        Receiver
                      </span>
                    </div>

                    {/* Animated Moving Packets */}
                    {PACKET_SWITCHING_STEPS[switchingStep].packets.map((pkt) => (
                      <motion.div
                        key={pkt.id}
                        animate={{ left: `${pkt.xPct}%`, top: `${pkt.yPct}%` }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                        style={{ transform: 'translate(-50%, -50%)' }}
                        className={`absolute px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold text-white shadow-sm whitespace-nowrap ${
                          pkt.id === 1
                            ? 'bg-sky-600'
                            : pkt.id === 2
                            ? 'bg-amber-600'
                            : 'bg-indigo-600'
                        }`}
                      >
                        {pkt.label}
                      </motion.div>
                    ))}
                  </div>

                  {/* Animated Receiver Reassembly Buffer */}
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        Receiver Reassembly Buffer
                      </span>
                      <span className="text-slate-500">
                        {switchingStep === 2
                          ? 'Out of order: waiting for Packet 2'
                          : switchingStep === 3
                          ? 'Sorted in sequence: 1 -> 2 -> 3'
                          : 'Receiving packets...'}
                      </span>
                    </div>

                    <div className="min-h-[44px] flex flex-wrap items-center gap-2">
                      {PACKET_SWITCHING_STEPS[switchingStep].bufferOrder.length === 0 ? (
                        <span className="text-xs text-slate-500">
                          No packets arrived yet...
                        </span>
                      ) : (
                        PACKET_SWITCHING_STEPS[switchingStep].bufferOrder.map((pktNum) => (
                          <motion.div
                            key={pktNum}
                            layout
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3 }}
                            className={`px-3 py-1.5 rounded-md font-mono text-xs font-semibold text-white ${
                              pktNum === 1
                                ? 'bg-sky-600'
                                : pktNum === 2
                                ? 'bg-amber-600'
                                : 'bg-indigo-600'
                            }`}
                          >
                            Packet {pktNum}/3
                          </motion.div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Playback Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (switchingStep >= PACKET_SWITCHING_STEPS.length - 1) {
                            setSwitchingStep(0);
                          }
                          setIsSwitchingPlaying((prev) => !prev);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg min-h-[42px]"
                      >
                        {isSwitchingPlaying ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                        <span>
                          {isSwitchingPlaying
                            ? 'Pause'
                            : switchingStep >= PACKET_SWITCHING_STEPS.length - 1
                            ? 'Replay'
                            : 'Play'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSwitchingPlaying(false);
                          setSwitchingStep((prev) => Math.max(prev - 1, 0));
                        }}
                        disabled={switchingStep === 0}
                        className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 min-h-[42px]"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSwitchingPlaying(false);
                          setSwitchingStep((prev) =>
                            Math.min(prev + 1, PACKET_SWITCHING_STEPS.length - 1)
                          );
                        }}
                        disabled={switchingStep >= PACKET_SWITCHING_STEPS.length - 1}
                        className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 min-h-[42px]"
                      >
                        Next Step
                      </button>
                    </div>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      Step {switchingStep + 1} of {PACKET_SWITCHING_STEPS.length}
                    </span>
                  </div>
                </>
              ) : (
                /* Circuit Switching Visual Contrast */
                <div className="space-y-4">
                  <div className="relative h-56 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between px-6 sm:px-10">
                    <div className="z-10 bg-white border border-slate-300 rounded-lg px-3 py-2 text-center">
                      <Laptop className="w-5 h-5 mx-auto text-slate-700" />
                      <span className="block text-xs font-semibold mt-1">Sender</span>
                    </div>

                    <div className="flex-1 mx-4 relative h-3 bg-emerald-100 border border-emerald-400 rounded-full flex items-center justify-center">
                      <span className="text-[11px] font-semibold text-emerald-900 bg-white px-2.5 py-0.5 rounded border border-emerald-300">
                        Dedicated Locked Circuit (No Other Users Allowed)
                      </span>
                    </div>

                    <div className="z-10 bg-white border border-slate-300 rounded-lg px-3 py-2 text-center">
                      <Server className="w-5 h-5 mx-auto text-slate-700" />
                      <span className="block text-xs font-semibold mt-1">Receiver</span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    In <strong>Circuit Switching</strong>, one continuous physical path is
                    reserved before any data is sent. Packets never arrive out of order, but
                    bandwidth is wasted whenever the line is silent and other users cannot share
                    it.
                  </p>
                </div>
              )}
            </div>

            <aside className="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-medium text-sky-700">
                  {switchingMode === 'packet'
                    ? `Step ${switchingStep + 1} of ${PACKET_SWITCHING_STEPS.length}`
                    : 'Comparison Mode'}
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {switchingMode === 'packet'
                    ? PACKET_SWITCHING_STEPS[switchingStep].title
                    : 'Circuit Switching Overview'}
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {switchingMode === 'packet'
                    ? PACKET_SWITCHING_STEPS[switchingStep].summary
                    : 'A dedicated link is established for the entire duration of the communication session (like a traditional telephone call).'}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="text-xs font-semibold text-slate-900">OCR Exam Key Point</p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {switchingMode === 'packet'
                    ? PACKET_SWITCHING_STEPS[switchingStep].examTip
                    : 'Packet switching is generally preferred on the Internet because links are shared efficiently and traffic can route around broken nodes.'}
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}

interface NetworkWrapperProps {
  activeHeaders: {
    appData: boolean;
    transportHeader: boolean;
    networkHeader: boolean;
    linkHeader: boolean;
  };
  srcIp: string;
  dstIp: string;
  packetInfo: string;
  payload: string;
  isRouterStep: boolean;
}

function NetworkWrapper({
  activeHeaders,
  srcIp,
  dstIp,
  packetInfo,
  payload,
  isRouterStep,
}: NetworkWrapperProps) {
  return (
    <AnimatePresence mode="popLayout">
      {activeHeaders.networkHeader ? (
        <motion.div
          key="network-wrap"
          initial={{ opacity: 0, scale: 0.96, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 1.03, y: -4 }}
          transition={{ duration: 0.25 }}
          className={`rounded-lg border-2 p-2.5 ${
            isRouterStep
              ? 'bg-indigo-50 border-indigo-500'
              : 'bg-indigo-50/80 border-indigo-300'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono text-indigo-950 mb-2">
            <span className="font-sans font-semibold text-indigo-900">
              2. Network Header (IP)
            </span>
            <span>
              {srcIp} -&gt; {dstIp}
            </span>
          </div>

          <TransportWrapper
            activeHeaders={activeHeaders}
            packetInfo={packetInfo}
            payload={payload}
          />
        </motion.div>
      ) : (
        <TransportWrapper
          activeHeaders={activeHeaders}
          packetInfo={packetInfo}
          payload={payload}
        />
      )}
    </AnimatePresence>
  );
}

interface TransportWrapperProps {
  activeHeaders: {
    appData: boolean;
    transportHeader: boolean;
  };
  packetInfo: string;
  payload: string;
}

function TransportWrapper({
  activeHeaders,
  packetInfo,
  payload,
}: TransportWrapperProps) {
  return (
    <AnimatePresence mode="popLayout">
      {activeHeaders.transportHeader ? (
        <motion.div
          key="transport-wrap"
          initial={{ opacity: 0, scale: 0.96, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 1.03, y: -4 }}
          transition={{ duration: 0.25 }}
          className="rounded-lg border-2 border-sky-300 bg-sky-50 p-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono text-sky-950 mb-2">
            <span className="font-sans font-semibold text-sky-900">
              3. Transport Header (TCP)
            </span>
            <span>{packetInfo}</span>
          </div>

          <div className="rounded-md bg-white border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900">
            <span className="block font-sans text-[10px] font-semibold text-slate-500">
              4. Application Data
            </span>
            <span className="truncate block">{payload}</span>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="app-core"
          initial={{ opacity: 0.7, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="rounded-md bg-white border-2 border-slate-300 px-3 py-2.5 text-xs font-mono text-slate-900"
        >
          <span className="block font-sans text-[10px] font-semibold text-slate-500">
            4. Application Data
          </span>
          <span className="truncate block">{payload}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
