import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { featuredWork } from "@/lib/career";
import { siteData } from "@/lib/siteData";
import { breadcrumbSchema } from "@/lib/jsonLd";
import JsonLd from "@/components/seo/JsonLd";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return featuredWork.map(({ id }) => ({ slug: id }));
}

async function getStory({ params }: Props) {
  const { slug } = await params;
  return featuredWork.find((work) => work.id === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const work = await getStory(props);
  const url = `/work/${work.id}`;
  return {
    title: work.title,
    description: work.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: work.title,
      description: work.summary,
      url,
      siteName: siteData.name,
      authors: [siteData.name],
    },
    twitter: {
      card: "summary_large_image",
      creator: `@${siteData.handle}`,
      title: work.title,
      description: work.summary,
    },
  };
}

export default async function StoryPage(props: Props) {
  const work = await getStory(props);
  const workUrl = `${siteData.url}/work/${work.id}`;
  const creativeWorkSchema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: work.title,
    description: work.summary,
    url: workUrl,
    keywords: work.tools.join(", "),
    author: { "@id": `${siteData.url}/#person`, "@type": "Person", name: siteData.name },
  };

  return (
    <main className="mx-auto max-w-3xl px-5 py-28 lg:py-36">
      <JsonLd
        data={[
          creativeWorkSchema,
          breadcrumbSchema([
            { name: "Home", url: siteData.url },
            { name: "Stories", url: `${siteData.url}/#projects` },
            { name: work.title, url: workUrl },
          ]),
        ]}
      />
      <Link
        className="inline-flex items-center gap-1.5 text-sm text-gray-400 transition-colors hover:text-primary"
        href={`/#${work.id}`}
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to portfolio
      </Link>
      <article className="mt-12">
        <p className="text-sm text-gray-400">{work.label}</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{work.title}</h1>
        <div className="mt-8 space-y-5 text-lg leading-relaxed text-gray-300">
          {work.story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <p className="mt-8 border-t border-foreground/15 pt-4 text-sm text-gray-400">{work.tools.join(" · ")}</p>
      </article>
    </main>
  );
}
