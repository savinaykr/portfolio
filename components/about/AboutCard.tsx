export default function AboutCard() {
  return (
    <div className="space-y-5 text-base leading-7 text-gray-300 [&_strong]:font-medium [&_strong]:text-gray-100">
      <p>
        I am a <strong>Senior Software and Applied AI Engineer</strong> building
        distributed systems, cloud-native infrastructure, and production AI
        workflows across TypeScript, Node.js, Python, and Go, from 0-to-1
        startups to Tier-1 banking and telecom teams.
      </p>
      <p>
        My work spans regulated AI agents, MCP tool integrations, automated LLM
        evaluation suites, and low-latency guardrail services, alongside durable
        Temporal and Kafka backends at <strong>Lumen</strong> and multi-cloud Go
        microservices and Gemini video pipelines for <strong>ViHi</strong>.
      </p>
      <p>
        Previously, I led backend architecture and mentored{" "}
        <strong>6+ engineers at Zeliot</strong> across high-throughput telemetry
        and GraphQL/Redis platforms, and delivered on-premises Kubernetes
        migrations remotely for Singapore-based <strong>S2T</strong>.
      </p>
    </div>
  );
}
