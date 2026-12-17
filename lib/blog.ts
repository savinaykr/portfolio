import fs from "fs";
import path from "path";
import matter from "gray-matter";

const postsDirectory = path.join(process.cwd(), "content", "blog");

export interface BlogHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  /** Optional `updated` frontmatter date; empty when the post was never revised */
  updated: string;
  excerpt: string;
  content: string;
  readingTimeMinutes: number;
  headings: BlogHeading[];
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function stripMarkdownSyntax(raw: string): string {
  return raw
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_~]+/g, "")
    .trim();
}

function estimateReadingTime(markdown: string): number {
  const words = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function extractHeadings(markdown: string): BlogHeading[] {
  const headings: BlogHeading[] = [];
  const counts = new Map<string, number>();
  let inFence = false;

  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = /^(##)\s+(.+)$/.exec(line);
    if (!match) continue;

    const text = stripMarkdownSyntax(match[2]);
    const base = slugifyHeading(text) || "section";
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    const id = seen === 0 ? base : `${base}-${seen + 1}`;
    headings.push({ id, text, level: 2 });
  }

  return headings;
}

export function formatPostDate(
  dateStr: string,
  style: "long" | "short" = "long",
): string {
  if (!dateStr) return "";
  const iso = dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00Z`;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: style === "short" ? "short" : "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function parsePost(slug: string, fileContents: string): BlogPost {
  const { data, content } = matter(fileContents);
  return {
    slug,
    title: (data.title as string) ?? slug,
    date: (data.date as string) ?? "",
    updated: (data.updated as string) ?? "",
    excerpt: (data.excerpt as string) ?? "",
    content,
    readingTimeMinutes: estimateReadingTime(content),
    headings: extractHeadings(content),
  };
}

function getPostFilePaths(): string[] {
  if (!fs.existsSync(postsDirectory)) return [];
  return fs.readdirSync(postsDirectory).filter((p) => p.endsWith(".md"));
}

export function getAllPosts(): BlogPost[] {
  const filePaths = getPostFilePaths();
  return filePaths
    .map((fileName) => {
      const slug = fileName.replace(/\.md$/, "");
      const fullPath = path.join(postsDirectory, fileName);
      const fileContents = fs.readFileSync(fullPath, "utf8");
      return parsePost(slug, fileContents);
    })
    .filter((p) => p.slug.length > 0)
    .sort((a, b) => (b.date || b.updated).localeCompare(a.date || a.updated));
}

export function getPostBySlug(slug: string): BlogPost | null {
  const filePath = path.join(postsDirectory, `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;
  const fileContents = fs.readFileSync(filePath, "utf8");
  return parsePost(slug, fileContents);
}

export function getAllSlugs(): string[] {
  return getPostFilePaths().map((p) => p.replace(/\.md$/, ""));
}
