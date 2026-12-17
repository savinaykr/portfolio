import { marked } from "marked";
import { getAllPosts } from "@/lib/blog";
import { siteData } from "@/lib/siteData";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function safeCdata(value: string): string {
  return value.replaceAll("]]>", "]]]]><![CDATA[>");
}

function absolutizeHtmlUrls(html: string, baseUrl: string): string {
  const origin = baseUrl.replace(/\/+$/, "");
  return html.replace(
    /\b(src|href)="\/(?!\/)([^"]*)"/gi,
    (_match, attr: string, pathPart: string) => `${attr}="${origin}/${pathPart}"`,
  );
}

export function GET() {
  const posts = getAllPosts();
  const items = posts
    .map((post) => {
      const url = `${siteData.url}/blog/${post.slug}`;
      const pubDate = new Date(
        `${post.date || post.updated || "2026-01-01"}T00:00:00Z`,
      ).toUTCString();
      const rawHtml = marked.parse(post.content, {
        gfm: true,
        async: false,
      }) as string;
      const fullHtml = absolutizeHtmlUrls(rawHtml, siteData.url);

      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>
      <content:encoded><![CDATA[${safeCdata(fullHtml)}]]></content:encoded>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(siteData.name)} · Writing</title>
    <link>${escapeXml(`${siteData.url}/blog`)}</link>
    <description>${escapeXml(siteData.summary)}</description>
    <language>en-us</language>
    <atom:link href="${escapeXml(`${siteData.url}/rss.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
