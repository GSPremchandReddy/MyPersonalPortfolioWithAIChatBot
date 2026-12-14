import { getPostBySlug, getAllPosts } from "@/lib/blog";
import { notFound } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { Calendar, Tag, ArrowLeft, Clock } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import CustomCursor from "@/components/CustomCursor";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Generate static routes for all posts at build time
export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

// Generate metadata for each post statically
export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };

  return {
    title: `${post.title} | Prem's Blog`,
    description: post.summary,
    openGraph: {
      title: post.title,
      description: post.summary,
      type: "article",
      publishedTime: post.date,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  // Calculate quick read time: ~200 words per minute
  const wordCount = post.content.split(/\s+/).length;
  const readTime = Math.ceil(wordCount / 200);

  return (
    <>
      <CustomCursor />
      <Navbar />

      <main className="flex-grow pt-32 pb-24 mesh-bg min-h-screen relative">
        <div className="grid-overlay" />
        
        {/* Glow Orb */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-violet-600/5 blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto px-6 relative z-10">
          {/* Back button */}
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 mb-8 transition-colors group focus:outline-none"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Back to Articles
          </Link>

          {/* Article Header */}
          <header className="mb-10 pb-8 border-b border-slate-200/35 dark:border-white/5">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 mb-4">
              <span className="bg-violet-500/10 px-3 py-1 rounded-full">{post.category}</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-800 dark:text-white leading-tight font-heading">
              {post.title}
            </h1>

            {/* Meta row */}
            <div className="flex flex-wrap gap-4 items-center text-xs font-semibold text-slate-500 mt-6">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4 text-violet-500" />
                {post.date}
              </span>
              <span className="h-3.5 w-[1px] bg-slate-300 dark:bg-white/10" />
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-cyan-500" />
                {readTime} Min Read ({wordCount} words)
              </span>
            </div>
          </header>

          {/* Article Body */}
          <article className="prose prose-slate dark:prose-invert max-w-none prose-sm sm:prose-base font-sans text-slate-650 dark:text-slate-300 leading-relaxed">
            <ReactMarkdown>{post.content}</ReactMarkdown>
          </article>

          {/* Article Tags */}
          <footer className="mt-12 pt-8 border-t border-slate-200/35 dark:border-white/5 flex flex-wrap gap-2">
            <span className="text-xs font-bold text-slate-450 dark:text-slate-450 uppercase tracking-widest flex items-center gap-1.5 mr-2">
              <Tag className="w-4 h-4 text-cyan-400" />
              Tags:
            </span>
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-slate-200/50 dark:bg-white/5 border border-slate-300/10 text-slate-500 dark:text-slate-450"
              >
                #{tag}
              </span>
            ))}
          </footer>
        </div>
      </main>

      <Footer />
      <FloatingActions />
    </>
  );
}
