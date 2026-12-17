import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteData } from "@/lib/siteData";

const HIGHLIGHTS = [
  "Backend & Distributed Systems",
  "AI Agents & MCP",
  "TypeScript · Python · Go · K8s",
];

export default function Hero() {
  return (
    <header className="self-start">
      <h1 className="font-display text-5xl font-semibold leading-[1.06] tracking-[-0.055em] text-gray-50 sm:text-6xl lg:max-w-[9ch] lg:text-7xl">
        {siteData.name}
      </h1>
      <p className="mt-3 text-lg font-medium text-primary">
        Senior Software &amp; Applied AI Engineer
      </p>
      <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Focus areas">
        {HIGHLIGHTS.map((item) => (
          <li
            key={item}
            className="inline-flex items-center border border-foreground/15 bg-foreground/[0.03] px-2.5 py-1 font-mono text-xs text-gray-300"
          >
            {item}
          </li>
        ))}
      </ul>
      <div className="mt-6 max-w-[44ch] space-y-4 text-[0.95rem] leading-[1.7] text-gray-300 sm:text-base">
        <p>
          I build distributed backend systems and production AI workflows across
          TypeScript, Node.js, Python, and Go, from 0-to-1 product builds to
          Tier-1 enterprise teams.
        </p>
        <p>
          Earlier this year, I architected ViHi, a video-first mobile beauty
          marketplace built with Go microservices, an async multi-cloud video
          and AI analysis pipeline, and Kubernetes GitOps infrastructure.
        </p>
        <p>
          My work spans regulated AI agents and evaluation systems, durable
          network automation, high-throughput telemetry pipelines, cyber
          intelligence, and live streaming platforms.
        </p>
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <Link
          href="/#contact"
          className="inline-flex min-h-10 items-center gap-2 bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          Get in touch
          <ArrowRight className="size-4" aria-hidden />
        </Link>
        <Link
          href="/blog"
          className="inline-flex min-h-10 items-center gap-2 border border-foreground/20 px-4 py-2 text-sm font-medium text-gray-200 transition-colors hover:border-primary/50 hover:text-primary"
        >
          Read writing
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </header>
  );
}
