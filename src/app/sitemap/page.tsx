import type { Metadata } from "next";
import Link from "next/link";
import { fetchBlogs, fetchDestinations, fetchPackages } from "@/lib/api";
import { services } from "@/lib/data/services";

export const metadata: Metadata = {
  title: "Sitemap",
  description: "All pages on the Urban Cruise website.",
};

const MAIN_PAGES = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Tour Packages" },
  { href: "/destinations", label: "Destinations" },
  { href: "/gallery", label: "Gallery" },
  { href: "/blog", label: "Blog" },
  { href: "/planner", label: "Trip Planner" },
  { href: "/track-inquiry", label: "Track Inquiry" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
];

export default async function SitemapPage() {
  const [packages, destinations, blogs] = await Promise.all([
    fetchPackages(),
    fetchDestinations(),
    fetchBlogs(),
  ]);

  const groups = [
    { title: "Pages", links: MAIN_PAGES },
    {
      title: "Services",
      links: services.map((s) => ({ href: `/services/${s.slug}`, label: s.title })),
    },
    {
      title: "Tour Packages",
      links: packages.map((p) => ({ href: `/packages/${p.slug}`, label: p.title })),
    },
    {
      title: "Destinations",
      links: destinations.map((d) => ({ href: `/destinations/${d.slug}`, label: d.name })),
    },
    {
      title: "Blog Articles",
      links: blogs.map((b) => ({ href: `/blog/${b.slug}`, label: b.title })),
    },
  ].filter((group) => group.links.length > 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold sm:text-4xl">Sitemap</h1>
      <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((group) => (
          <section key={group.title}>
            <h2 className="text-lg font-bold">{group.title}</h2>
            <ul className="mt-4 space-y-2">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
