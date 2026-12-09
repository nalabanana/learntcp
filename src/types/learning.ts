export type AppView = 'overview' | 'packet-lab' | 'dns-tracer' | 'quizzes' | 'dashboard';

export type TcpIpLayerId = 'application' | 'transport' | 'network' | 'link';

export interface TcpIpLayerSpec {
  layerNumber: number;
  id: TcpIpLayerId;
  name: string;
  protocols: string[];
  hardware: string;
  keyFunction: string;
  examNote: string;
}

export type AppProtocolPresetId = 'https' | 'http' | 'smtp' | 'ftp';

export interface AppProtocolPreset {
  id: AppProtocolPresetId;
  name: string;
  port: number;
  defaultPayload: string;
  serverHost: string;
  serverIp: string;
}

export type TransmissionLocation = 'sender' | 'link-1' | 'router' | 'link-2' | 'receiver';

export type HeaderChangeType = 'created' | 'added' | 'swapped' | 'removed';

export interface PacketStep {
  index: number;
  phase: 'Encapsulation' | 'Router Hop' | 'Decapsulation';
  location: TransmissionLocation;
  progressPercent: number;
  tcpIpLayerNumber: number;
  tcpIpLayerName: string;
  title: string;
  actionSummary: string;
  examTakeaway: string;
  change: {
    type: HeaderChangeType;
    layerTarget: 'app' | 'transport' | 'network' | 'link';
    label: string;
    detail: string;
  };
  activeHeaders: {
    appData: boolean;
    transportHeader: boolean;
    networkHeader: boolean;
    linkHeader: boolean;
  };
  srcMac: string;
  dstMac: string;
  srcIp: string;
  dstIp: string;
  dstPort: number;
  packetInfo: string;
}

export type DnsNodeId = 'client' | 'local-cache' | 'resolver' | 'root' | 'tld' | 'authoritative';

export interface DnsTraceStep {
  stepNumber: number;
  from: DnsNodeId;
  to: DnsNodeId;
  messageType: 'Query' | 'Referral' | 'Answer' | 'Cache Hit';
  title: string;
  packetDetail: string;
  explanation: string;
  resolvedIp?: string;
}

export interface DnsDomainPreset {
  domain: string;
  tld: string;
  ipAddress: string;
  authoritativeNs: string;
  description: string;
}

export type QuizModuleId = 'tcpip-layers' | 'protocols-ports' | 'dns-switching' | 'hardware-security';

export type QuestionDifficulty = 'Foundation' | 'Exam Standard';

export interface QuizQuestion {
  id: string;
  moduleId: QuizModuleId;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  specRef: string;
  difficulty: QuestionDifficulty;
}

export interface QuizModuleMeta {
  id: QuizModuleId;
  title: string;
  subtitle: string;
  specRef: string;
  estimatedMinutes: number;
}

export interface QuizAttempt {
  id: string;
  moduleId: QuizModuleId;
  score: number;
  total: number;
  percentage: number;
  completedAt: string;
  durationSeconds: number;
  missedQuestionIds: string[];
}

export type SimulationMilestoneId =
  | 'encapsulation-complete'
  | 'router-mac-swap'
  | 'packet-switching-trace'
  | 'dns-lookup-trace';

export interface SimulationMilestone {
  id: SimulationMilestoneId;
  title: string;
  topic: string;
  description: string;
}

export interface StudentProgressState {
  attempts: QuizAttempt[];
  completedMilestones: SimulationMilestoneId[];
  reviewedLayerNumbers: number[];
}
