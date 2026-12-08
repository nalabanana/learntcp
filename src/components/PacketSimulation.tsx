import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Router as RouterIcon,
  Server,
  Laptop,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  buildPacketJourney,
  PROTOCOL_PRESETS,
} from '../data/protocolsData';
import { AppProtocolPresetId, SimulationMilestoneId } from '../types/learning';

interface PacketSimulationProps {
  completedMilestones: SimulationMilestoneId[];
  onCompleteMilestone: (milestoneId: SimulationMilestoneId) => void;
}

type LabMode = 'encapsulation' | 'handshake';

interface HandshakeStep {
  id: number;
  direction: 'right' | 'left';
  flag: string;
  title: string;
  tcpDetail: string;
  udpComparison: string;
}

const HANDSHAKE_STEPS: HandshakeStep[] = [
  {
    id: 0,
    direction: 'right',
    flag: 'SYN (Seq = 100)',
    title: '1. Client Sends SYN',
    tcpDetail: 'Client opens a socket and sends a SYN segment requesting synchronisation with initial Sequence Number 100.',
    udpComparison: 'UDP sends no handshake at all—it transmits the first datagram immediately.',
  },
  {
    id: 1,
    direction: 'left',
    flag: 'SYN-ACK (Seq = 500, Ack = 101)',
    title: '2. Server Replies SYN-ACK',
    tcpDetail: 'Server acknowledges the client’s sequence (100 + 1 = 101) and proposes its own starting sequence (500).',
    udpComparison: 'UDP does not track sequence numbers or confirm whether the server port is listening.',
  },
  {
    id: 2,
    direction: 'right',
    flag: 'ACK (Seq = 101, Ack = 501)',
    title: '3. Client Confirms ACK',
    tcpDetail: 'Client acknowledges the server’s sequence (500 + 1 = 501). Both sides now have an established reliable connection.',
    udpComparison: 'UDP avoids this round-trip delay, making it ideal for real-time voice or live gaming.',
  },
  {
    id: 3,
    direction: 'right',
    flag: 'PSH-ACK (Data Segment #1 & #2)',
    title: '4. Ordered Data Transfer & Loss Recovery',
    tcpDetail: 'Data flows in numbered segments. If Segment #2 is lost on a congested router, the receiver withholds ACK #2 and TCP retransmits it.',
    udpComparison: 'If a UDP datagram is dropped, it is never retransmitted—preventing lag spikes in video/VoIP streams.',
  },
];

const STACK_BANDS = [
  { osi: 7, name: 'Application', tcpIp: 'Application' },
  { osi: 6, name: 'Presentation / Session', tcpIp: 'Application' },
  { osi: 4, name: 'Transport', tcpIp: 'Transport' },
  { osi: 3, name: 'Network', tcpIp: 'Internet' },
  { osi: 2, name: 'Data Link', tcpIp: 'Link' },
  { osi: 1, name: 'Physical', tcpIp: 'Link' },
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
  const [speedMs, setSpeedMs] = useState<number>(1700);

  // Handshake sub-lab state
  const [handshakeStep, setHandshakeStep] = useState<number>(0);
  const [simulateDrop, setSimulateDrop] = useState<boolean>(true);

  const selectedPreset = useMemo(
    () => PROTOCOL_PRESETS.find((p) => p.id === presetId) ?? PROTOCOL_PRESETS[0],
    [presetId]
  );

  const steps = useMemo(() => {
    const built = buildPacketJourney({
      ...selectedPreset,
      defaultPayload: customPayload.trim() || selectedPreset.defaultPayload,
    });
    return built;
  }, [selectedPreset, customPayload]);

  const currentStep = steps[stepIndex] ?? steps[0];

  // Auto-playback timer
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
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, labMode, speedMs, steps.length]);

  // Track OCR learning milestones automatically when student reaches key steps
  useEffect(() => {
    if (labMode === 'encapsulation') {
      if (stepIndex === 6) {
        onCompleteMilestone('router-mac-swap');
      }
      if (stepIndex === steps.length - 1) {
        onCompleteMilestone('encapsulation-complete');
      }
    } else if (labMode === 'handshake' && handshakeStep === HANDSHAKE_STEPS.length - 1) {
      onCompleteMilestone('tcp-handshake-trace');
    }
  }, [labMode, stepIndex, handshakeStep, steps.length, onCompleteMilestone]);

  const handlePresetChange = (id: AppProtocolPresetId) => {
    const next = PROTOCOL_PRESETS.find((p) => p.id === id) ?? PROTOCOL_PRESETS[0];
    setPresetId(id);
    setCustomPayload(next.defaultPayload);
    setStepIndex(0);
    setIsPlaying(false);
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const handleStepBack = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  const displayPayload = customPayload.trim() || selectedPreset.defaultPayload;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Lab Header & Workspace Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Interactive Simulation · OSI 7-Layer &amp; TCP/IP 4-Layer Stack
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
            }}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap min-h-[40px] ${
              labMode === 'encapsulation'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Encapsulation &amp; Routing
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={labMode === 'handshake'}
            onClick={() => {
              setLabMode('handshake');
              setIsPlaying(false);
            }}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap min-h-[40px] ${
              labMode === 'handshake'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            TCP Handshake vs UDP
          </button>
        </div>
      </div>

      {labMode === 'encapsulation' ? (
        <>
          {/* Controls Toolbar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              {/* Protocol Selector */}
              <div className="lg:col-span-5 space-y-1.5">
                <label className="block text-xs font-medium text-slate-600">
                  Application Protocol
                </label>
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

              {/* Custom Message Input */}
              <div className="lg:col-span-4 space-y-1.5">
                <label
                  htmlFor="payload-input"
                  className="block text-xs font-medium text-slate-600"
                >
                  Application Payload Data
                </label>
                <input
                  id="payload-input"
                  type="text"
                  maxLength={48}
                  value={customPayload}
                  onChange={(e) => setCustomPayload(e.target.value)}
                  placeholder={selectedPreset.defaultPayload}
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600 min-h-[40px]"
                />
              </div>

              {/* Playback Speed */}
              <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-2">
                <label htmlFor="sim-speed" className="text-xs font-medium text-slate-600 whitespace-nowrap">
                  Speed
                </label>
                <select
                  id="sim-speed"
                  value={speedMs}
                  onChange={(e) => setSpeedMs(Number(e.target.value))}
                  className="px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg text-slate-800 min-h-[40px] focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  <option value={2400}>Slow (2.4s)</option>
                  <option value={1700}>Normal (1.7s)</option>
                  <option value={950}>Fast (0.95s)</option>
                </select>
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
                  <span>{isPlaying ? 'Pause' : stepIndex >= steps.length - 1 ? 'Replay' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleStepBack}
                  disabled={stepIndex === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed min-h-[42px]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={handleStepForward}
                  disabled={stepIndex >= steps.length - 1}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed min-h-[42px]"
                >
                  <span>Step Forward</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg min-h-[42px]"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="text-xs font-mono tabular-nums text-slate-600">
                Step {stepIndex + 1} of {steps.length} · Phase: <span className="font-semibold text-slate-900">{currentStep.phase}</span>
              </div>
            </div>
          </div>

          {/* Two-Zone Sandbox: 65% Visual Stage + 35% Concept & Header Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Stage */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-6">
              {/* Visual 3-Node Topology Stage */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-stretch">
                  {/* Sender Stack */}
                  <div
                    className={`md:col-span-4 rounded-lg border p-4 transition-colors ${
                      currentStep.location === 'sender'
                        ? 'border-sky-600 bg-sky-50/30'
                        : 'border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
                      <div className="flex items-center gap-2 min-w-0">
                        <Laptop className="w-4 h-4 text-slate-700 shrink-0" />
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          Sender Host
                        </span>
                      </div>
                      <span className="font-mono text-xs text-slate-500">192.168.1.24</span>
                    </div>

                    <div className="mt-3 space-y-1.5">
                      {STACK_BANDS.map((band) => {
                        const isActiveLayer =
                          currentStep.location === 'sender' &&
                          (currentStep.osiLayerNumber === band.osi ||
                            (currentStep.osiLayerNumber === 5 && band.osi === 6));
                        return (
                          <div
                            key={`sender-${band.osi}`}
                            className={`px-2.5 py-1.5 rounded text-xs flex items-center justify-between gap-2 border transition-colors ${
                              isActiveLayer
                                ? 'bg-sky-600 border-sky-700 text-white font-semibold'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            <span className="truncate">
                              L{band.osi} {band.name}
                            </span>
                            <span
                              className={`text-[11px] shrink-0 ${
                                isActiveLayer ? 'text-sky-100' : 'text-slate-400'
                              }`}
                            >
                              {band.tcpIp}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Link 1 + Router Hop + Link 2 */}
                  <div className="md:col-span-3 flex flex-col justify-between gap-3">
                    {/* LAN Cable Indicator */}
                    <div
                      className={`rounded-lg border p-3 text-center transition-colors ${
                        currentStep.location === 'link-1'
                          ? 'border-sky-600 bg-sky-50 text-sky-900'
                          : 'border-slate-200 bg-slate-50 text-slate-500'
                      }`}
                    >
                      <p className="text-xs font-medium">Local LAN Link</p>
                      <p className="font-mono text-[11px] mt-0.5">
                        {currentStep.location === 'link-1' ? '10110010 0100...' : 'Ethernet / Wi-Fi'}
                      </p>
                    </div>

                    {/* Intermediate Router */}
                    <div
                      className={`rounded-lg border p-4 flex-1 flex flex-col justify-center items-center text-center gap-2 transition-colors ${
                        currentStep.location === 'router'
                          ? 'border-amber-600 bg-amber-50/70 text-slate-900'
                          : 'border-slate-200 bg-slate-50/60 text-slate-600'
                      }`}
                    >
                      <RouterIcon
                        className={`w-6 h-6 ${
                          currentStep.location === 'router' ? 'text-amber-700' : 'text-slate-500'
                        }`}
                      />
                      <div>
                        <p className="text-sm font-semibold">Gateway Router</p>
                        <p className="text-xs text-slate-500">Operates at Layer 3 (IP)</p>
                      </div>
                      <div className="w-full pt-2 border-t border-slate-200/80 text-[11px] font-mono space-y-1">
                        <p>
                          IP: {currentStep.location === 'router' ? 'Unchanged' : 'End-to-End'}
                        </p>
                        <p>
                          MAC:{' '}
                          <span
                            className={
                              currentStep.location === 'router'
                                ? 'text-amber-800 font-semibold'
                                : ''
                            }
                          >
                            {currentStep.location === 'router' ? 'Rewritten!' : 'Hop-by-Hop'}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* WAN Cable Indicator */}
                    <div
                      className={`rounded-lg border p-3 text-center transition-colors ${
                        currentStep.location === 'link-2'
                          ? 'border-sky-600 bg-sky-50 text-sky-900'
                          : 'border-slate-200 bg-slate-50 text-slate-500'
                      }`}
                    >
                      <p className="text-xs font-medium">ISP WAN Fibre</p>
                      <p className="font-mono text-[11px] mt-0.5">
                        {currentStep.location === 'link-2' ? '01101101 1100...' : 'Fibre Trunk'}
                      </p>
                    </div>
                  </div>

                  {/* Receiver Stack */}
                  <div
                    className={`md:col-span-4 rounded-lg border p-4 transition-colors ${
                      currentStep.location === 'receiver'
                        ? 'border-emerald-600 bg-emerald-50/30'
                        : 'border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
                      <div className="flex items-center gap-2 min-w-0">
                        <Server className="w-4 h-4 text-slate-700 shrink-0" />
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          Receiver Server
                        </span>
                      </div>
                      <span className="font-mono text-xs text-slate-500">
                        {selectedPreset.serverIp}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5">
                      {STACK_BANDS.map((band) => {
                        const isActiveLayer =
                          currentStep.location === 'receiver' &&
                          currentStep.osiLayerNumber === band.osi;
                        return (
                          <div
                            key={`receiver-${band.osi}`}
                            className={`px-2.5 py-1.5 rounded text-xs flex items-center justify-between gap-2 border transition-colors ${
                              isActiveLayer
                                ? 'bg-emerald-600 border-emerald-700 text-white font-semibold'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            <span className="truncate">
                              L{band.osi} {band.name}
                            </span>
                            <span
                              className={`text-[11px] shrink-0 ${
                                isActiveLayer ? 'text-emerald-100' : 'text-slate-400'
                              }`}
                            >
                              {band.tcpIp}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Live Packet Frame Encapsulation Dissector */}
                <div className="pt-5 border-t border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-sm font-semibold text-slate-900">
                      Live PDU Structure ({currentStep.pdu})
                    </h2>
                    <span className="text-xs text-slate-500">
                      Click any step number below to jump directly to that layer
                    </span>
                  </div>

                  {currentStep.activeHeaders.physicalBits ? (
                    <div className="p-4 rounded-lg bg-slate-900 text-sky-300 font-mono text-xs sm:text-sm overflow-x-auto">
                      <p className="text-slate-400 text-xs mb-1">
                        Physical Signal Stream (Electrical / Optical / RF Bits)
                      </p>
                      <p className="tracking-wider whitespace-nowrap">
                        10101010 10101011 00110100 11001010 01011001 11100010 00011101 10110100 ...
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-stretch gap-1.5 p-3 rounded-lg bg-slate-50 border border-slate-200">
                      {currentStep.activeHeaders.ethHeader && (
                        <div className="px-3 py-2 rounded bg-amber-100 border border-amber-300 text-amber-950 font-mono text-xs">
                          <span className="block text-[10px] font-sans font-semibold text-amber-800">
                            L2 Eth Header
                          </span>
                          MAC: {currentStep.dstMac.slice(0, 8)}...
                        </div>
                      )}
                      {currentStep.activeHeaders.ipHeader && (
                        <div className="px-3 py-2 rounded bg-indigo-100 border border-indigo-300 text-indigo-950 font-mono text-xs">
                          <span className="block text-[10px] font-sans font-semibold text-indigo-800">
                            L3 IP Header
                          </span>
                          {currentStep.srcIp} -&gt; {currentStep.dstIp}
                        </div>
                      )}
                      {currentStep.activeHeaders.tcpHeader && (
                        <div className="px-3 py-2 rounded bg-sky-100 border border-sky-300 text-sky-950 font-mono text-xs">
                          <span className="block text-[10px] font-sans font-semibold text-sky-800">
                            L4 TCP Header
                          </span>
                          Port {currentStep.srcPort} -&gt; {currentStep.dstPort}
                        </div>
                      )}
                      <div className="px-3 py-2 rounded bg-white border border-slate-300 text-slate-900 font-mono text-xs flex-1 min-w-[160px]">
                        <span className="block text-[10px] font-sans font-semibold text-slate-500">
                          L7 Application Payload
                        </span>
                        <span className="truncate block">{displayPayload}</span>
                      </div>
                      {currentStep.activeHeaders.ethFcs && (
                        <div className="px-3 py-2 rounded bg-amber-100 border border-amber-300 text-amber-950 font-mono text-xs">
                          <span className="block text-[10px] font-sans font-semibold text-amber-800">
                            L2 Trailer
                          </span>
                          FCS / CRC
                        </div>
                      )}
                    </div>
                  )}

                  {/* Interactive 12-Step Scrubber */}
                  <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 pt-1">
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
                          className={`py-2 rounded-md font-mono text-xs font-medium border transition-colors min-h-[36px] ${
                            active
                              ? 'bg-sky-600 border-sky-700 text-white'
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

            {/* Right Inspector & Concept Deck */}
            <aside className="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-medium text-sky-700">
                  {currentStep.phase} · OSI Layer {currentStep.osiLayerNumber} · TCP/IP{' '}
                  {currentStep.tcpIpLayerName}
                </p>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {currentStep.title}
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {currentStep.actionSummary}
                </p>
              </div>

              {/* Live Packet Header Table */}
              <div className="border-t border-slate-200 pt-4 space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-500">
                  Packet Header Values at This Step
                </h3>
                <dl className="divide-y divide-slate-100 text-xs">
                  <div className="py-2 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Source MAC</dt>
                    <dd className="font-mono text-slate-900 tabular-nums">{currentStep.srcMac}</dd>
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
                    <dd className="font-mono text-slate-900 tabular-nums">{currentStep.srcIp}</dd>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Destination IP</dt>
                    <dd className="font-mono text-slate-900 tabular-nums">{currentStep.dstIp}</dd>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">IP TTL (Hops Left)</dt>
                    <dd className="font-mono text-slate-900 tabular-nums">{currentStep.ttl}</dd>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Source -&gt; Dest Port</dt>
                    <dd className="font-mono text-slate-900 tabular-nums">
                      {currentStep.activeHeaders.tcpHeader
                        ? `${currentStep.srcPort} -> ${currentStep.dstPort}`
                        : 'Not yet attached'}
                    </dd>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">TCP SEQ / ACK</dt>
                    <dd className="font-mono text-slate-900 tabular-nums">
                      {currentStep.activeHeaders.tcpHeader || currentStep.index >= 10
                        ? `SEQ ${currentStep.seqNumber} / ACK ${currentStep.ackNumber}`
                        : '—'}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* OCR Exam Takeaway */}
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-slate-900">OCR Exam Key Point</p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {currentStep.examTakeaway}
                </p>
              </div>

              {/* Milestones progress hint */}
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>Milestones unlocked in this lab</span>
                <span className="font-mono tabular-nums font-medium text-slate-800">
                  {[
                    'encapsulation-complete',
                    'router-mac-swap',
                    'tcp-handshake-trace',
                  ].filter((id) => completedMilestones.includes(id as SimulationMilestoneId)).length}
                  /3
                </span>
              </div>
            </aside>
          </div>
        </>
      ) : (
        /* Mode 2: TCP 3-Way Handshake vs UDP Reliability Comparison */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 xl:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  TCP Three-Way Handshake &amp; Retransmission vs UDP
                </h2>
                <p className="text-xs text-slate-500">
                  Compare connection-oriented reliability (TCP) with connectionless low-latency streaming (UDP).
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSimulateDrop((prev) => !prev)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors min-h-[40px] ${
                  simulateDrop
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                {simulateDrop ? 'Packet Loss Simulation: On' : 'Packet Loss Simulation: Off'}
              </button>
            </div>

            {/* Sequence Diagram Lanes */}
            <div className="space-y-3">
              <div className="grid grid-cols-12 text-xs font-semibold text-slate-500 px-2">
                <div className="col-span-3">Client (192.168.1.24)</div>
                <div className="col-span-6 text-center">Transport Segment Exchange</div>
                <div className="col-span-3 text-right">Server (198.51.100.42)</div>
              </div>

              <div className="space-y-2.5">
                {HANDSHAKE_STEPS.map((item, idx) => {
                  const active = idx <= handshakeStep;
                  const current = idx === handshakeStep;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setHandshakeStep(idx)}
                      className={`w-full text-left p-3.5 rounded-lg border transition-colors ${
                        current
                          ? 'bg-sky-50 border-sky-600'
                          : active
                          ? 'bg-white border-slate-200 hover:bg-slate-50'
                          : 'bg-slate-50/50 border-slate-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-semibold text-slate-900">{item.title}</span>
                        <span className="font-mono text-xs text-sky-700 font-medium">
                          {item.direction === 'right' ? 'Client -> Server' : 'Server -> Client'}
                        </span>
                      </div>
                      <div className="font-mono text-xs text-slate-700 bg-slate-100/80 rounded px-2.5 py-1.5">
                        {item.flag}
                      </div>
                      {idx === 3 && simulateDrop && active && (
                        <div className="mt-2 flex items-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
                          <span>
                            Segment #2 dropped on router: TCP detects missing ACK and retransmits
                            Segment #2.
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setHandshakeStep((prev) => Math.max(prev - 1, 0))}
                disabled={handshakeStep === 0}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 min-h-[42px]"
              >
                Previous Step
              </button>
              <button
                type="button"
                onClick={() =>
                  setHandshakeStep((prev) =>
                    prev >= HANDSHAKE_STEPS.length - 1 ? 0 : prev + 1
                  )
                }
                className="px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg min-h-[42px]"
              >
                {handshakeStep >= HANDSHAKE_STEPS.length - 1 ? 'Restart Trace' : 'Next Step'}
              </button>
            </div>
          </div>

          <aside className="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-medium text-sky-700">
                Transport Layer · Step {handshakeStep + 1} of {HANDSHAKE_STEPS.length}
              </p>
              <h3 className="font-display text-lg font-bold text-slate-900">
                {HANDSHAKE_STEPS[handshakeStep].title}
              </h3>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-sky-50/60 border border-sky-200 space-y-1">
                <p className="text-xs font-semibold text-sky-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-700" />
                  <span>TCP Behaviour (Reliable)</span>
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {HANDSHAKE_STEPS[handshakeStep].tcpDetail}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <p className="text-xs font-semibold text-slate-900">
                  UDP Contrast (Low Latency)
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {HANDSHAKE_STEPS[handshakeStep].udpComparison}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 text-xs text-slate-600 space-y-1.5">
              <p className="font-semibold text-slate-900">When to pick which in OCR exams:</p>
              <p>
                Choose <strong>TCP</strong> for web pages (HTTPS), email (SMTP/IMAP), and file
                downloads (FTP) where missing bytes break the data.
              </p>
              <p>
                Choose <strong>UDP</strong> for VoIP calls, live video streaming, DNS queries, and
                real-time multiplayer games where speed matters more than retransmission.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
