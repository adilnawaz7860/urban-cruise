import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock, User, Calendar } from "lucide-react";
import { fetchBlogBySlug } from "@/lib/api";
import { imgSrc } from "@/lib/utils";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchBlogBySlug(slug);
  if (!result) return {};
  return { title: result.blog.title, description: result.blog.excerpt };
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const result = await fetchBlogBySlug(slug);
  if (!result) notFound();

  const { blog: post, related } = result;

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-72 w-full overflow-hidden sm:h-96">
        <Image src={imgSrc(post.image)} alt={post.title} fill className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-4xl px-4 pb-10 sm:px-6">
          <Link
            href="/blog"
            className="mb-4 inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Articles
          </Link>
          <span className="mb-3 inline-block rounded-full bg-primary px-3 py-0.5 text-xs font-semibold text-primary-foreground">
            {post.category}
          </span>
          <h1 className="text-2xl font-bold text-white sm:text-4xl leading-tight">{post.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-white/75">
            <span className="flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              {post.author}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(post.date)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime} min read
            </span>
          </div>
        </div>
      </section>

      {/* Content */}
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="prose prose-lg dark:prose-invert max-w-none">
          <p className="lead">{post.excerpt}</p>
          <div className="whitespace-pre-line leading-relaxed">{post.content}</div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-xl font-bold">You Might Also Like</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {related.map((p) => (
                <Link
                  key={p.id}
                  href={`/blog/${p.slug}`}
                  className="group glass-card overflow-hidden rounded-2xl"
                >
                  <div className="relative h-44">
                    <Image
                      src={imgSrc(p.image)}
                      alt={p.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-muted-foreground">{p.category} · {p.readTime} min read</p>
                    <h3 className="mt-1 font-semibold leading-snug group-hover:text-primary transition-colors">
                      {p.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
