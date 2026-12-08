export type AppView = 'overview' | 'packet-lab' | 'dns-tracer' | 'quizzes' | 'dashboard';

export type TcpIpLayerId = 'application' | 'transport' | 'internet' | 'link';

export interface OsiLayerSpec {
  osiNumber: number;
  osiName: string;
  tcpIpLayer: TcpIpLayerId;
  tcpIpName: string;
  pdu: string;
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
  transport: 'TCP' | 'UDP';
  defaultPayload: string;
  serverHost: string;
  serverIp: string;
  summary: string;
}

export type TransmissionLocation = 'sender' | 'link-1' | 'router' | 'link-2' | 'receiver';

export interface PacketStep {
  index: number;
  phase: 'Encapsulation' | 'Routing Hop' | 'Decapsulation';
  location: TransmissionLocation;
  osiLayerNumber: number;
  osiLayerName: string;
  tcpIpLayerName: string;
  pdu: 'Data' | 'Segment' | 'Packet' | 'Frame' | 'Bits';
  title: string;
  actionSummary: string;
  examTakeaway: string;
  activeHeaders: {
    appData: boolean;
    tcpHeader: boolean;
    ipHeader: boolean;
    ethHeader: boolean;
    ethFcs: boolean;
    physicalBits: boolean;
  };
  srcMac: string;
  dstMac: string;
  srcIp: string;
  dstIp: string;
  ttl: number;
  srcPort: number;
  dstPort: number;
  seqNumber: number;
  ackNumber: number;
}

export type DnsNodeId = 'client' | 'local-cache' | 'resolver' | 'root' | 'tld' | 'authoritative';

export interface DnsTraceStep {
  stepNumber: number;
  from: DnsNodeId;
  to: DnsNodeId;
  messageType: 'Query' | 'Referral' | 'Answer' | 'Cache Hit';
  title: string;
  protocolPort: string;
  packetDetail: string;
  explanation: string;
  ttlSeconds?: number;
  resolvedIp?: string;
}

export interface DnsDomainPreset {
  domain: string;
  tld: string;
  ipV4: string;
  ipV6: string;
  mxRecord: string;
  authoritativeNs: string;
  ttlSeconds: number;
  description: string;
}

export type QuizModuleId = 'osi-tcpip' | 'ports-transport' | 'dns-routing' | 'ocr-exam';

export type QuestionDifficulty = 'Foundation' | 'Exam Standard' | 'Stretch';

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
  | 'tcp-handshake-trace'
  | 'dns-recursive-trace'
  | 'dns-cache-hit';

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
