export interface ExperienceRole {
  company: string;
  shortName?: string;
  role: string;
  dates: string;
  current?: boolean;
  summary: string;
}

export const roles: ExperienceRole[] = [
  {
    company: "Commonwealth Bank of Australia",
    shortName: "Commonwealth Bank of Australia",
    role: "Senior AI Engineer",
    dates: "Aug 2026 - Present",
    current: true,
    summary:
      "Building regulated banking AI workflows, API and MCP integrations, automated LLM evaluation suites, and low-latency guardrail services on AWS ECS in Python and Go.",
  },
  {
    company: "Lumen (formerly CenturyLink)",
    shortName: "Lumen",
    role: "Senior Software Engineer (SDC-II)",
    dates: "Nov 2024 - May 2026",
    summary:
      "Built durable TypeScript and Node.js backend services for Network as a Service (NaaS) automation using Temporal workflows and Kafka, alongside internal RAG tooling and Jenkins/Vault CI/CD security.",
  },
  {
    company: "Zeliot (Zeliot Connected Services Pvt. Ltd.)",
    shortName: "Zeliot",
    role: "Senior Software Engineer (Team Lead)",
    dates: "Mar 2023 - Oct 2024",
    summary:
      "Led backend architecture and a team of 6+ engineers across Node.js, TypeScript, and Python services, spanning high-throughput Kafka and PostgreSQL/TimescaleDB telemetry, GraphQL and REST APIs with Redis caching, CI/CD, VPN infrastructure, and computer vision analytics.",
  },
  {
    company: "Simulation Software and Technology (S2T) Pte Ltd",
    shortName: "S2T Pte Ltd",
    role: "Software Engineer",
    dates: "Sep 2021 - Jan 2023",
    summary:
      "Built backend and full-stack features (Python, Node.js, React) for cyber-intelligence platforms, led on-premises Docker Swarm to Kubernetes migrations, and optimized MongoDB and Neo4j data pipelines.",
  },
  {
    company: "Career Capsule (BetaBrains Pvt. Ltd.)",
    shortName: "Career Capsule",
    role: "Technical Lead / Co-Founder",
    dates: "Feb 2019 - Sep 2021",
    summary:
      "Co-founded an edtech platform built from scratch in JavaScript, featuring WebRTC live classrooms and autoscaling microservices on Kubernetes, PostgreSQL, and AWS S3.",
  },
];

export const featuredWork = [
  {
    id: "ai-workflows",
    label: "Applied AI & Guardrails · Enterprise Banking",
    title: "Designing governed, low-latency AI workflows",
    summary:
      "Building deterministic multi-step AI workflows, MCP tool integrations, automated evaluation suites, and low-latency guardrail services in regulated environments.",
    tools: ["Python", "Go", "MCP", "LLM evaluation", "Guardrails", "AWS"],
    story: [
      "Customer-facing AI workflows in regulated environments cannot rely on open-ended generation alone. Users ask unexpected follow-up questions mid-flow, inputs must stay deterministic, and compliance controls have to hold under concurrent load.",
      "My work focuses on pairing structured workflow orchestration and MCP tool integrations with automated single-turn and multi-turn evaluation suites, alongside low-latency inference and concurrency optimizations on containerized infrastructure.",
    ],
  },
  {
    id: "fleet-telemetry",
    label: "Distributed Systems · Commercial Telematics",
    title: "Re-architecting high-throughput real-time vehicle alerting",
    summary:
      "Scaling a real-time IoT telemetry and fuel-monitoring pipeline for tens of thousands of connected vehicles reporting every ten seconds.",
    tools: ["Kafka", "PostgreSQL", "TimescaleDB", "Redis", "Node.js"],
    story: [
      "At high telemetry cadences across a 50,000-vehicle fleet rollout, serial event consumption and broad historical database reads created growing alert lag.",
      "I re-architected the pipeline with partitioned Kafka consumers, bounded in-memory per-vehicle queues, TimescaleDB hypertable optimizations, and transactional writes, alongside Redis caching and query chunking for heavy GraphQL and REST analytics dashboards.",
    ],
  },
  {
    id: "vihi",
    label: "ViHi (vihi.now) · Video-First Mobile Beauty Marketplace",
    title: "Building a multi-cloud video-first mobile marketplace",
    summary:
      "Architected Go microservices, an async multi-cloud video and Gemini AI pipeline, pgvector ranking, and Kubernetes GitOps infrastructure for iOS and Android across 10 Indian locales.",
    tools: ["Go", "PostgreSQL", "NATS JetStream", "Gemini", "pgvector", "AWS", "GCP", "Kubernetes"],
    story: [
      "ViHi connects users with verified beauty professionals through short-form video portfolios with direct booking. Shipping across iOS and Android in ten Indian locales required keeping the marketplace responsive while processing video uploads.",
      "I architected Go microservices backed by ConnectRPC, Protobuf, service-owned PostgreSQL/PostGIS, and NATS JetStream transactional outboxes, paired with a parallel multi-cloud media and Gemini video analysis pipeline (Cloudflare R2, AWS EventBridge, Lambda, MediaConvert, GCS) and Python pgvector feed ranking with deterministic fallback on AWS, Google Cloud, Terraform, Kubernetes, and FluxCD.",
    ],
  },
];

export const projects = [
  {
    title: "Network Automation & Internal RAG Assistant",
    category: "Lumen · Distributed Systems & Applied AI",
    description:
      "Owned durable TypeScript and Node.js backend services with Temporal saga workflows and Kafka event consumers for multi-vendor network automation, alongside a hybrid-search RAG assistant for log troubleshooting and Vault-backed Jenkins CI/CD security.",
    technologies: ["TypeScript", "Node.js", "Temporal", "Kafka", "RAG"],
    highlighted: false,
  },
  {
    title: "Avarta Life",
    category: "Personal project · Google Gemini AI Challenge",
    description:
      "A smart-recycling assistant exploring how Gemini and location-aware guidance can help people recycle and reuse materials.",
    technologies: ["Gemini", "Next.js", "Flutter", "FastAPI"],
    github: "https://github.com/orgs/Avarta-Life/repositories",
    highlighted: false,
  },
];
