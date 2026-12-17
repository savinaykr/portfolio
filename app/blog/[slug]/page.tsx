import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, List } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  getAllPosts,
  getPostBySlug,
  getAllSlugs,
  formatPostDate,
} from "@/lib/blog";
import { blogMarkdownComponents } from "@/components/blog/BlogMarkdown";
import JsonLd from "@/components/seo/JsonLd";
import { siteData } from "@/lib/siteData";
import { blogPostingSchema, breadcrumbSchema } from "@/lib/jsonLd";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Post not found" };

  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    authors: [{ name: siteData.name, url: siteData.url }],
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url,
      siteName: siteData.name,
      publishedTime: post.date || undefined,
      modifiedTime: post.updated || undefined,
      authors: [siteData.name],
    },
    twitter: {
      card: "summary_large_image",
      creator: `@${siteData.handle}`,
      title: post.title,
      description: post.excerpt,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const allPosts = getAllPosts();
  const idx = allPosts.findIndex((p) => p.slug === post.slug);
  const newerPost = idx > 0 ? allPosts[idx - 1] : null;
  const olderPost = idx >= 0 && idx < allPosts.length - 1 ? allPosts[idx + 1] : null;

  const formattedDate = formatPostDate(post.date, "long");
  const formattedUpdated = formatPostDate(post.updated, "short");

  return (
    <article className="relative w-full max-w-3xl mx-auto px-5 pt-28 pb-24">
      <JsonLd
        data={[
          blogPostingSchema(post),
          breadcrumbSchema([
            { name: "Home", url: siteData.url },
            { name: "Blog", url: `${siteData.url}/blog` },
            { name: post.title, url: `${siteData.url}/blog/${post.slug}` },
          ]),
        ]}
      />
      <Link
        href="/blog"
        className="text-gray-400 hover:text-primary mb-8 inline-flex items-center gap-1.5 text-sm transition"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to all posts
      </Link>
      <header className="mb-10 border-b border-slate-800 pb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-gray-100 tracking-tight leading-tight">
          {post.title}
        </h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-4 text-sm text-gray-500">
          {post.date && (
            <>
              <time dateTime={post.date}>{formattedDate}</time>
              <span aria-hidden>·</span>
            </>
          )}
          {post.updated && (
            <>
              <time dateTime={post.updated}>Updated {formattedUpdated}</time>
              <span aria-hidden>·</span>
            </>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5 shrink-0" aria-hidden />
            {post.readingTimeMinutes} min read
          </span>
          <span aria-hidden>·</span>
          <span>{siteData.name}</span>
        </div>
      </header>

      {post.headings.length >= 3 && (
        <details
          open
          className="mb-10 border border-slate-800 bg-foreground/[0.02] px-5 py-4"
        >
          <summary className="flex cursor-pointer list-none items-center gap-2 font-mono text-xs uppercase tracking-wider text-gray-300 hover:text-primary [&::-webkit-details-marker]:hidden">
            <List className="size-3.5 text-primary" aria-hidden />
            On this page
          </summary>
          <ol className="mt-3 grid gap-1.5 border-t border-slate-800/80 pt-3 text-sm sm:grid-cols-2">
            {post.headings.map((heading, headingIdx) => (
              <li key={heading.id}>
                <a
                  href={`#${heading.id}`}
                  className="inline-flex items-baseline gap-2 text-gray-400 transition-colors hover:text-primary"
                >
                  <span className="font-mono text-xs text-gray-600">
                    {String(headingIdx + 1).padStart(2, "0")}.
                  </span>
                  <span>{heading.text}</span>
                </a>
              </li>
            ))}
          </ol>
        </details>
      )}

      <div className="blog-content max-w-none">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={blogMarkdownComponents}
        >
          {post.content}
        </ReactMarkdown>
      </div>

      <nav
        aria-label="Post navigation"
        className="mt-14 border-t border-slate-800 pt-8"
      >
        {(olderPost || newerPost) && (
          <div className="grid gap-4 sm:grid-cols-2">
            {olderPost ? (
              <Link
                href={`/blog/${olderPost.slug}`}
                className="terminal-card group flex flex-col border border-slate-800 bg-foreground/[0.02] p-5 transition-colors hover:border-primary/40"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-gray-500">
                  <ArrowLeft className="size-3.5" aria-hidden />
                  Older post
                </span>
                <span className="mt-2 font-display text-base font-medium text-gray-200 transition-colors group-hover:text-primary">
                  {olderPost.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
            {newerPost && (
              <Link
                href={`/blog/${newerPost.slug}`}
                className="terminal-card group flex flex-col border border-slate-800 bg-foreground/[0.02] p-5 text-left transition-colors hover:border-primary/40 sm:items-end sm:text-right"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-gray-500">
                  Newer post
                  <ArrowRight className="size-3.5" aria-hidden />
                </span>
                <span className="mt-2 font-display text-base font-medium text-gray-200 transition-colors group-hover:text-primary">
                  {newerPost.title}
                </span>
              </Link>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-gray-400 transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden />
            All posts
          </Link>
          <Link
            href="/#contact"
            className="inline-flex items-center gap-1.5 text-primary hover:underline"
          >
            Have thoughts or questions? Get in touch
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </nav>
    </article>
  );
}
