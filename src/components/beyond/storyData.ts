export type SceneId = "roots" | "college" | "work" | "horizon";

export interface SceneHotspot {
  id: string;
  label: string;
  tag: string;
  title: string;
  description: string;
  detail: string;
  worldPosition: [number, number, number];
  cameraFocusOffset: [number, number, number];
}

export interface SceneChapter {
  index: number;
  id: SceneId;
  code: string;
  title: string;
  subtitle: string;
  narrative: string;
  voiceOver: string;
  quote?: string;
  imageSrc: string;
  accentColor: string;
  sunBeamColor: string;
  particleColor: string;
  fogColor: string;
  cameraBase: [number, number, number];
  cameraDrift: [number, number, number];
  cameraTarget: [number, number, number];
  hotspots: SceneHotspot[];
}

export const INTRO_VOICE_OVER =
  "Beyond the code and dashboards, every journey begins somewhere quiet. Welcome to a glimpse into my world.";

export const BEYOND_CHAPTERS: SceneChapter[] = [
  {
    index: 0,
    id: "roots",
    code: "CHAPTER 01",
    title: "My Roots",
    subtitle: "Marteru, West Godavari • Andhra Pradesh",
    narrative:
      "Quiet early mornings, green paddy fields along the canal, and small-town values built the discipline and consistency that still anchor everything I do.",
    voiceOver:
      "It started in Marteru, West Godavari, where calm morning roads, green fields, and everyday community values taught me consistency.",
    imageSrc: "/assets/images/beyond/scene-01-village.jpg",
    accentColor: "#fbbf24",
    sunBeamColor: "#fde68a",
    particleColor: "#fef08a",
    fogColor: "#0c141c",
    cameraBase: [-0.35, 0.05, 8.6],
    cameraDrift: [0.55, 0.16, -0.85],
    cameraTarget: [0.1, -0.05, 0],
    hotspots: [
      {
        id: "marteru-sign",
        label: "Marteru Village",
        tag: "Where It Started",
        title: "Marteru, West Godavari",
        description:
          "Growing up along peaceful village lanes and early school mornings instilled patience, grounded perspective, and focus.",
        detail: "Marteru • West Godavari, Andhra Pradesh",
        worldPosition: [-2.8, -1.15, 0.35],
        cameraFocusOffset: [0.25, 0.15, 3.9],
      },
      {
        id: "godavari-fields",
        label: "Temple & Canal",
        tag: "Heritage",
        title: "Calm Roots & Simplicity",
        description:
          "Green paddy fields, bright gopuram mornings, and simple living remain a quiet reminder to stay humble no matter where technology leads.",
        detail: "Consistency Over Perfection",
        worldPosition: [2.45, 0.35, 0.1],
        cameraFocusOffset: [-0.25, 0.1, 4.0],
      },
    ],
  },
  {
    index: 1,
    id: "college",
    code: "CHAPTER 02",
    title: "The Foundation",
    subtitle: "Sri Vasavi Engineering College • B.Tech CSE (2023)",
    narrative:
      "Four years on campus turned curiosity into structured computer science engineering—learning how logic, software design, and teamwork scale real ideas.",
    voiceOver:
      "At Sri Vasavi Engineering College, curiosity grew into a 2023 Computer Science degree and a strong foundation in software engineering.",
    imageSrc: "/assets/images/beyond/scene-02-college.jpg",
    accentColor: "#38bdf8",
    sunBeamColor: "#bae6fd",
    particleColor: "#7dd3fc",
    fogColor: "#091326",
    cameraBase: [0.35, 0.12, 8.7],
    cameraDrift: [-0.55, 0.14, -0.95],
    cameraTarget: [0.2, 0.05, 0],
    hotspots: [
      {
        id: "vasavi-campus",
        label: "Vasavi Campus",
        tag: "2019 – 2023",
        title: "Sri Vasavi Engineering College",
        description:
          "Campus walks, labs, and long hours solving coding challenges laid the engineering habits I carry into production systems today.",
        detail: "West Godavari • Campus Years",
        worldPosition: [-0.55, -0.75, 0.25],
        cameraFocusOffset: [0.15, 0.15, 4.0],
      },
      {
        id: "btech-graduation",
        label: "B.Tech CSE • 2023",
        tag: "Graduation",
        title: "Computer Science & Engineering",
        description:
          "Graduated in 2023 with strong fundamentals in data structures, object-oriented programming, databases, and full-stack thinking.",
        detail: "B.Tech Computer Science • Class of 2023",
        worldPosition: [1.95, 0.75, 0.1],
        cameraFocusOffset: [-0.2, 0.05, 3.8],
      },
    ],
  },
  {
    index: 2,
    id: "work",
    code: "CHAPTER 03",
    title: "My Professional World",
    subtitle: "Tech Mahindra (2023–2026) → IDEEO (Oct 2026–Present)",
    narrative:
      "Stepping into enterprise tech parks meant delivering reliable Salesforce platforms—from Apex, LWC, and Flows to STANLIB Retail Service Cloud Omni-Channel and SLA Milestones.",
    voiceOver:
      "From three years crafting enterprise Salesforce solutions at Tech Mahindra to Service Cloud stabilization at IDEEO, every release sharpened my craft.",
    imageSrc: "/assets/images/beyond/scene-03-company.jpg",
    accentColor: "#22d3ee",
    sunBeamColor: "#38bdf8",
    particleColor: "#67e8f9",
    fogColor: "#070f20",
    cameraBase: [-0.3, 0.18, 8.6],
    cameraDrift: [0.55, -0.1, -0.95],
    cameraTarget: [0, 0, 0],
    hotspots: [
      {
        id: "tech-mahindra",
        label: "Tech Mahindra",
        tag: "Sep 2023 – Oct 2026",
        title: "Enterprise Salesforce Engineering",
        description:
          "Three formative years building scalable Apex triggers, Lightning Web Components, Flows, Salesforce Administration, and external integrations.",
        detail: "Apex • LWC • Flows • Integrations",
        worldPosition: [-1.45, -0.25, 0.2],
        cameraFocusOffset: [0.25, 0.12, 3.9],
      },
      {
        id: "ideeo-stanlib",
        label: "IDEEO • Service Cloud",
        tag: "Oct 2026 – Present",
        title: "Omni-Channel & SLA Stabilization",
        description:
          "Implementing Service Cloud Omni-Channel Presence Statuses, Queues, Routing, Omni-Supervisor, and Entitlements & SLA Milestones for STANLIB Retail.",
        detail: "IDEEO • STANLIB Retail • Omni-Channel & SLA",
        worldPosition: [2.15, 0.05, 0.15],
        cameraFocusOffset: [-0.3, 0.1, 3.9],
      },
    ],
  },
  {
    index: 3,
    id: "horizon",
    code: "CHAPTER 04",
    title: "The Next Horizon",
    subtitle: "Continuous Learning • AI • Path to Salesforce Architect",
    narrative:
      "Beyond daily work lies constant curiosity—exploring AI and emerging technologies while balancing calm focus, personal growth, and building toward becoming a Salesforce Architect.",
    voiceOver:
      "Looking ahead, the destination is clear: keep exploring AI, keep balancing work and life, and keep growing into a Salesforce Architect. Still learning. Still building. Still becoming.",
    quote: "Still learning. Still building. Still becoming.",
    imageSrc: "/assets/images/beyond/scene-04-future.jpg",
    accentColor: "#38bdf8",
    sunBeamColor: "#e0f2fe",
    particleColor: "#a5f3fc",
    fogColor: "#081426",
    cameraBase: [0, -0.18, 8.8],
    cameraDrift: [-0.25, 0.34, -1.1],
    cameraTarget: [-0.35, 0.25, 0],
    hotspots: [
      {
        id: "salesforce-spire",
        label: "Architect Horizon",
        tag: "Future Destination",
        title: "Becoming a Salesforce Architect",
        description:
          "Designing resilient enterprise cloud systems, mastering multi-cloud architecture, and combining core Salesforce craft with emerging AI.",
        detail: "Architecture • AI Exploration • Continuous Growth",
        worldPosition: [-1.45, 1.15, 0.15],
        cameraFocusOffset: [0.2, -0.1, 3.85],
      },
      {
        id: "life-balance",
        label: "Life & Curiosity",
        tag: "Beyond Work",
        title: "Growth With Balance",
        description:
          "Staying grounded in continuous learning, calm reflection, and keeping meaningful balance between engineering ambition and everyday life.",
        detail: "Still Learning • Still Building • Still Becoming",
        worldPosition: [1.95, -0.45, 0.25],
        cameraFocusOffset: [-0.25, 0.15, 4.0],
      },
    ],
  },
];
