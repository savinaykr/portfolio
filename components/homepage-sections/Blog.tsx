import * as React from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Rss } from "lucide-react";
import Section from "@/components/shared/Section";
import { formatPostDate, type BlogPost } from "@/lib/blog";

export interface IBlogProps {
  posts: BlogPost[];
}

export default function Blog({ posts }: IBlogProps) {
  const visiblePosts = posts.slice(0, 4);

  return (
    <Section
      id="blog"
      eyebrow="Writing"
      title="Notes from the build"
      description="Practical write-ups on backend platforms, AI in production, and scaling real systems."
      className="bg-foreground/[0.015]"
    >
      {posts.length === 0 ? (
        <p className="text-gray-500">No posts yet. Check back soon.</p>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            {visiblePosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="terminal-card group flex h-full flex-col border border-slate-800 bg-foreground/[0.02] p-6 transition-colors hover:border-primary/40"
              >
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-gray-500">
                  {(post.date || post.updated) && (
                    <time
                      dateTime={post.date || post.updated}
                      className="inline-flex items-center gap-1.5"
                    >
                      <CalendarDays className="size-3.5 shrink-0" aria-hidden />
                      {post.date ? "" : "Updated "}
                      {formatPostDate(post.date || post.updated, "long")}
                    </time>
                  )}
                  {(post.date || post.updated) && <span aria-hidden>·</span>}
                  <span>{post.readingTimeMinutes} min read</span>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold text-gray-100 transition-colors group-hover:text-primary">
                  {post.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-400">
                  {post.excerpt}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  Read more
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-5">
            <Link
              href="/blog"
              className="group inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              View all {posts.length} posts
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
            <a
              href="/rss.xml"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-gray-400 transition-colors hover:text-primary"
            >
              <Rss className="size-3.5 text-primary" aria-hidden />
              RSS feed
            </a>
          </div>
        </>
      )}
    </Section>
  );
}
