import {
  AppProtocolPreset,
  DnsDomainPreset,
  DnsTraceStep,
  PacketStep,
  SimulationMilestone,
  TcpIpLayerSpec,
} from '../types/learning';

export const TCPIP_LAYERS: TcpIpLayerSpec[] = [
  {
    layerNumber: 4,
    id: 'application',
    name: 'Application',
    protocols: ['HTTP', 'HTTPS', 'FTP', 'SMTP', 'IMAP', 'POP3'],
    hardware: 'Host Software (Browser, Email Client)',
    keyFunction:
      'Interacts directly with user software and selects the appropriate protocol for the task (e.g. HTTPS for web pages, SMTP for sending email).',
    examNote:
      'Make sure you can name common Application layer protocols and match each to its job.',
  },
  {
    layerNumber: 3,
    id: 'transport',
    name: 'Transport',
    protocols: ['TCP', 'UDP'],
    hardware: 'Operating System Network Stack',
    keyFunction:
      'Establishes an end-to-end connection, splits data into packets, adds packet numbers and port numbers, and requests retransmission of lost packets (TCP).',
    examNote:
      'TCP guarantees reliable, ordered delivery; UDP is faster with no error recovery, suited to live streaming or VoIP.',
  },
  {
    layerNumber: 2,
    id: 'network',
    name: 'Network (Internet)',
    protocols: ['IP (IPv4 / IPv6)'],
    hardware: 'Router',
    keyFunction:
      'Adds source and destination IP addresses to packets and routes them across interconnected networks toward their destination.',
    examNote:
      'Routers operate at this layer. Source and Destination IP addresses stay fixed from sender to final receiver.',
  },
  {
    layerNumber: 1,
    id: 'link',
    name: 'Link (Network Access)',
    protocols: ['Ethernet', 'Wi-Fi'],
    hardware: 'Network Interface Card (NIC), Switch, Cables',
    keyFunction:
      'Adds physical MAC addresses for the local hardware link and sends raw signals across cables or wireless media.',
    examNote:
      'MAC addresses identify physical NICs and change at every router hop, unlike IP addresses.',
  },
];

export const PROTOCOL_PRESETS: AppProtocolPreset[] = [
  {
    id: 'https',
    name: 'HTTPS (Secure Web)',
    port: 443,
    defaultPayload: 'GET /notes/networks HTTP/1.1',
    serverHost: 'www.ocr-revision.uk',
    serverIp: '198.51.100.42',
  },
  {
    id: 'http',
    name: 'HTTP (Web)',
    port: 80,
    defaultPayload: 'GET /index.html HTTP/1.1',
    serverHost: 'archive.cs-notes.uk',
    serverIp: '203.0.113.18',
  },
  {
    id: 'smtp',
    name: 'SMTP (Send Email)',
    port: 25,
    defaultPayload: 'MAIL FROM:<student@school.ac.uk>',
    serverHost: 'mail.college-net.uk',
    serverIp: '192.0.2.77',
  },
  {
    id: 'ftp',
    name: 'FTP (File Transfer)',
    port: 21,
    defaultPayload: 'RETR revision_sheet.pdf',
    serverHost: 'files.ocr-notes.uk',
    serverIp: '198.51.100.90',
  },
];

export const NETWORK_IDENTITIES = {
  clientMac: 'A4:83:E7:10:2B:4C',
  routerLanMac: '00:1A:2B:3C:4D:01',
  routerWanMac: '00:1A:2B:3C:4D:02',
  serverMac: 'D8:5E:D3:99:7A:1F',
  clientIp: '192.168.1.24',
};

export function buildPacketJourney(preset: AppProtocolPreset): PacketStep[] {
  const { clientMac, routerLanMac, routerWanMac, serverMac, clientIp } = NETWORK_IDENTITIES;

  return [
    {
      index: 0,
      phase: 'Encapsulation',
      location: 'sender',
      progressPercent: 8,
      tcpIpLayerNumber: 4,
      tcpIpLayerName: 'Application',
      title: '1. Application Layer Creates Payload',
      actionSummary: `Your browser or client selects ${preset.id.toUpperCase()} and creates the message data ready to be sent down the stack.`,
      examTakeaway: `${preset.id.toUpperCase()} formats the request at the Application layer before lower layers add addressing and delivery headers.`,
      change: {
        type: 'created',
        layerTarget: 'app',
        label: 'Payload Created',
        detail: `${preset.id.toUpperCase()} data generated`,
      },
      activeHeaders: {
        appData: true,
        transportHeader: false,
        networkHeader: false,
        linkHeader: false,
      },
      srcMac: '—',
      dstMac: '—',
      srcIp: '—',
      dstIp: '—',
      dstPort: preset.port,
      packetInfo: 'Raw message data',
    },
    {
      index: 1,
      phase: 'Encapsulation',
      location: 'sender',
      progressPercent: 14,
      tcpIpLayerNumber: 3,
      tcpIpLayerName: 'Transport',
      title: '2. Transport Layer Wraps Data with TCP Header',
      actionSummary: `Splits the data into packets, stamps Packet 1 of 3 so the receiver can reassemble it in order, and adds Destination Port ${preset.port}.`,
      examTakeaway:
        'Transport layer adds packet sequence numbers (for reassembly) and port numbers (to direct traffic to the right application).',
      change: {
        type: 'added',
        layerTarget: 'transport',
        label: '+ Added Transport Header',
        detail: `TCP · Port ${preset.port} · Packet 1 of 3`,
      },
      activeHeaders: {
        appData: true,
        transportHeader: true,
        networkHeader: false,
        linkHeader: false,
      },
      srcMac: '—',
      dstMac: '—',
      srcIp: '—',
      dstIp: '—',
      dstPort: preset.port,
      packetInfo: `Port ${preset.port} · Pkt 1/3`,
    },
    {
      index: 2,
      phase: 'Encapsulation',
      location: 'sender',
      progressPercent: 20,
      tcpIpLayerNumber: 2,
      tcpIpLayerName: 'Network (Internet)',
      title: '3. Network Layer Wraps Packet with IP Header',
      actionSummary: `Adds Source IP (${clientIp}) and Destination IP (${preset.serverIp}) so routers can forward the packet across the Internet.`,
      examTakeaway:
        'Source and Destination IP addresses are logical addresses that stay fixed from sender all the way to the final receiver.',
      change: {
        type: 'added',
        layerTarget: 'network',
        label: '+ Added Network Header',
        detail: `Src IP ${clientIp} -> Dst IP ${preset.serverIp}`,
      },
      activeHeaders: {
        appData: true,
        transportHeader: true,
        networkHeader: true,
        linkHeader: false,
      },
      srcMac: '—',
      dstMac: '—',
      srcIp: clientIp,
      dstIp: preset.serverIp,
      dstPort: preset.port,
      packetInfo: `Port ${preset.port} · Pkt 1/3`,
    },
    {
      index: 3,
      phase: 'Encapsulation',
      location: 'link-1',
      progressPercent: 35,
      tcpIpLayerNumber: 1,
      tcpIpLayerName: 'Link (Network Access)',
      title: '4. Link Layer Wraps Packet with MAC Addresses & Sends',
      actionSummary: `Adds Sender NIC MAC (${clientMac}) and Gateway Router MAC (${routerLanMac}) and transmits the frame over Wi-Fi / Ethernet to the router.`,
      examTakeaway:
        'MAC addresses only work across one physical link—that is why the Destination MAC here is the local router, not the remote server.',
      change: {
        type: 'added',
        layerTarget: 'link',
        label: '+ Added Link Header',
        detail: `Src MAC ${clientMac} -> Dst MAC ${routerLanMac}`,
      },
      activeHeaders: {
        appData: true,
        transportHeader: true,
        networkHeader: true,
        linkHeader: true,
      },
      srcMac: clientMac,
      dstMac: routerLanMac,
      srcIp: clientIp,
      dstIp: preset.serverIp,
      dstPort: preset.port,
      packetInfo: `Port ${preset.port} · Pkt 1/3`,
    },
    {
      index: 4,
      phase: 'Router Hop',
      location: 'router',
      progressPercent: 52,
      tcpIpLayerNumber: 2,
      tcpIpLayerName: 'Network (Router)',
      title: '5. Router Swaps MAC Addresses & Keeps IP Unchanged',
      actionSummary: `The router strips off the old Link header, reads Destination IP (${preset.serverIp}), and wraps the packet in a brand-new Link header (${routerWanMac} -> ${serverMac}) for the next hop.`,
      examTakeaway:
        'Critical OCR exam fact: At each router hop, IP addresses stay unchanged while Source & Destination MAC addresses are rewritten.',
      change: {
        type: 'swapped',
        layerTarget: 'link',
        label: '↻ Swapped Link Header (MACs)',
        detail: `Old Dst ${routerLanMac} -> New Dst ${serverMac} (IP Unchanged)`,
      },
      activeHeaders: {
        appData: true,
        transportHeader: true,
        networkHeader: true,
        linkHeader: true,
      },
      srcMac: routerWanMac,
      dstMac: serverMac,
      srcIp: clientIp,
      dstIp: preset.serverIp,
      dstPort: preset.port,
      packetInfo: `Port ${preset.port} · Pkt 1/3`,
    },
    {
      index: 5,
      phase: 'Decapsulation',
      location: 'link-2',
      progressPercent: 78,
      tcpIpLayerNumber: 1,
      tcpIpLayerName: 'Link (Network Access)',
      title: '6. Receiver Link Layer Checks & Strips MAC Header',
      actionSummary: `The server NIC receives the signal across the WAN link, confirms Destination MAC matches ${serverMac}, and removes the Link header.`,
      examTakeaway:
        'Decapsulation works bottom-up: the Link layer removes its MAC wrapper first before passing the IP packet up.',
      change: {
        type: 'removed',
        layerTarget: 'link',
        label: '- Removed Link Header',
        detail: `Verified MAC ${serverMac}, stripped Link wrapper`,
      },
      activeHeaders: {
        appData: true,
        transportHeader: true,
        networkHeader: true,
        linkHeader: false,
      },
      srcMac: routerWanMac,
      dstMac: serverMac,
      srcIp: clientIp,
      dstIp: preset.serverIp,
      dstPort: preset.port,
      packetInfo: `Port ${preset.port} · Pkt 1/3`,
    },
    {
      index: 6,
      phase: 'Decapsulation',
      location: 'receiver',
      progressPercent: 88,
      tcpIpLayerNumber: 2,
      tcpIpLayerName: 'Network (Internet)',
      title: '7. Receiver Network Layer Verifies & Strips IP Header',
      actionSummary: `Confirms Destination IP (${preset.serverIp}) belongs to this server, strips the Network IP header, and passes the segment up to Transport.`,
      examTakeaway:
        'Each layer on the receiver only reads and removes the header created by the matching layer on the sender.',
      change: {
        type: 'removed',
        layerTarget: 'network',
        label: '- Removed Network Header',
        detail: `Verified IP ${preset.serverIp}, stripped IP wrapper`,
      },
      activeHeaders: {
        appData: true,
        transportHeader: true,
        networkHeader: false,
        linkHeader: false,
      },
      srcMac: '—',
      dstMac: '—',
      srcIp: clientIp,
      dstIp: preset.serverIp,
      dstPort: preset.port,
      packetInfo: `Port ${preset.port} · Pkt 1/3`,
    },
    {
      index: 7,
      phase: 'Decapsulation',
      location: 'receiver',
      progressPercent: 95,
      tcpIpLayerNumber: 4,
      tcpIpLayerName: 'Transport -> Application',
      title: '8. Transport Strips Header, Reassembles & Delivers Data',
      actionSummary: `TCP reads Packet 1 of 3, removes the Transport header, routes data to port ${preset.port}, and delivers the clean message to ${preset.serverHost}.`,
      examTakeaway:
        'Once all numbered packets are reassembled and headers stripped, the Application receives the exact original payload.',
      change: {
        type: 'removed',
        layerTarget: 'transport',
        label: '- Removed Transport Header',
        detail: `Reassembled Pkt 1/3 -> Delivered to Port ${preset.port}`,
      },
      activeHeaders: {
        appData: true,
        transportHeader: false,
        networkHeader: false,
        linkHeader: false,
      },
      srcMac: '—',
      dstMac: '—',
      srcIp: '—',
      dstIp: '—',
      dstPort: preset.port,
      packetInfo: 'Delivered clean data',
    },
  ];
}

export const DNS_DOMAIN_PRESETS: DnsDomainPreset[] = [
  {
    domain: 'www.ocr.org.uk',
    tld: '.uk',
    ipAddress: '185.199.108.153',
    authoritativeNs: 'ns1.ocr-dns.uk',
    description: 'OCR exam board website.',
  },
  {
    domain: 'www.physicsandmathstutor.com',
    tld: '.com',
    ipAddress: '104.26.10.233',
    authoritativeNs: 'ns1.pmt-host.com',
    description: 'Revision notes portal.',
  },
  {
    domain: 'portal.cambridge.ac.uk',
    tld: '.uk',
    ipAddress: '131.111.150.25',
    authoritativeNs: 'dns0.cam.ac.uk',
    description: 'University student portal.',
  },
];

export function buildDnsTrace(preset: DnsDomainPreset, cacheHit: boolean): DnsTraceStep[] {
  if (cacheHit) {
    return [
      {
        stepNumber: 1,
        from: 'client',
        to: 'local-cache',
        messageType: 'Query',
        title: '1. Browser Checks Local DNS Cache',
        packetDetail: `Lookup: ${preset.domain}`,
        explanation:
          'Before contacting external DNS servers, the computer checks whether it already has the IP address saved in its local cache.',
      },
      {
        stepNumber: 2,
        from: 'local-cache',
        to: 'client',
        messageType: 'Cache Hit',
        title: '2. Cache Hit — IP Returned Immediately',
        packetDetail: `${preset.domain} -> ${preset.ipAddress}`,
        explanation:
          'The IP address is found locally, saving time and network traffic. The browser can connect straight to the web server.',
        resolvedIp: preset.ipAddress,
      },
    ];
  }

  return [
    {
      stepNumber: 1,
      from: 'client',
      to: 'local-cache',
      messageType: 'Query',
      title: '1. Local Cache Miss',
      packetDetail: `Lookup: ${preset.domain} (Not cached)`,
      explanation:
        'The browser checks the computer’s local DNS cache first, finds no entry, and sends the request out.',
    },
    {
      stepNumber: 2,
      from: 'client',
      to: 'resolver',
      messageType: 'Query',
      title: '2. Browser Queries DNS Resolver (ISP)',
      packetDetail: `Request IP for ${preset.domain}`,
      explanation:
        'The request is sent to the ISP’s DNS resolver, which searches the distributed DNS hierarchy if it does not have the answer cached.',
    },
    {
      stepNumber: 3,
      from: 'resolver',
      to: 'root',
      messageType: 'Query',
      title: '3. Resolver Contacts Root Server',
      packetDetail: `Where is ${preset.tld}?`,
      explanation:
        'The Root server looks at the domain ending (e.g. .uk or .com) and directs the resolver to the matching Top-Level Domain (TLD) server.',
    },
    {
      stepNumber: 4,
      from: 'resolver',
      to: 'tld',
      messageType: 'Referral',
      title: `4. ${preset.tld} TLD Server Points to Authoritative Server`,
      packetDetail: `Ask ${preset.authoritativeNs}`,
      explanation: `The ${preset.tld} TLD server knows which Authoritative DNS server holds the records for ${preset.domain}.`,
    },
    {
      stepNumber: 5,
      from: 'resolver',
      to: 'authoritative',
      messageType: 'Answer',
      title: '5. Authoritative Server Returns IP Address',
      packetDetail: `${preset.domain} = ${preset.ipAddress}`,
      explanation:
        'The Authoritative DNS server supplies the numeric IP address. Both the resolver and your browser cache it, then the browser connects via TCP/IP.',
      resolvedIp: preset.ipAddress,
    },
  ];
}

export const SIMULATION_MILESTONES: SimulationMilestone[] = [
  {
    id: 'encapsulation-complete',
    title: 'TCP/IP Encapsulation & Decapsulation',
    topic: 'TCP/IP Stack',
    description: 'Stepped a message down the 4 TCP/IP layers at the sender and back up at the receiver.',
  },
  {
    id: 'router-mac-swap',
    title: 'Router Hop (IP vs MAC Addressing)',
    topic: 'Network & Link Layers',
    description: 'Observed how a router keeps IP addresses fixed while swapping MAC addresses per link.',
  },
  {
    id: 'packet-switching-trace',
    title: 'Packet Switching & Reassembly',
    topic: 'Data Transmission',
    description: 'Watched packets travel different routes, arrive out of order, and reassemble.',
  },
  {
    id: 'dns-lookup-trace',
    title: 'DNS Lookup & Local Caching',
    topic: 'Domain Name System',
    description: 'Traced how DNS translates a domain name into an IP address using hierarchy and caching.',
  },
];
