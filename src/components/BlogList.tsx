"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Tag, Calendar, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BlogPost } from "@/lib/blog";

const categories = ["All", "Salesforce Development", "LWC Deep Dive", "Personal Growth"];

export default function BlogList({ initialPosts }: { initialPosts: BlogPost[] }) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Extract all unique tags
  const allTags = Array.from(
    new Set(initialPosts.flatMap((post) => post.tags))
  );

  // Filter posts based on search query, category, and selected tag
  const filteredPosts = initialPosts.filter((post) => {
    const matchesSearch =
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.summary.toLowerCase().includes(search.toLowerCase()) ||
      post.content.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || post.category === selectedCategory;

    const matchesTag =
      !selectedTag || post.tags.includes(selectedTag);

    return matchesSearch && matchesCategory && matchesTag;
  });

  return (
    <div className="flex flex-col gap-10">
      
      {/* Search & Category Header Row */}
      <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-6">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setSelectedTag(null); // clear tag filter on category change
              }}
              className={`px-4.5 py-2.5 rounded-full text-xs font-heading font-bold cursor-pointer transition-all duration-300 ${
                selectedCategory === cat
                  ? "bg-violet-600 text-white shadow-lg shadow-violet-500/15"
                  : "glass-panel border border-slate-200/30 dark:border-white/5 text-slate-650 dark:text-slate-350 hover:bg-slate-100/50 dark:hover:bg-white/5"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative max-w-md w-full">
          <Search className="absolute left-4.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="w-full pl-12 pr-5 py-3 rounded-full bg-slate-200/20 dark:bg-black/20 border border-slate-300/20 dark:border-white/5 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-sm font-sans"
          />
        </div>
      </div>

      {/* Grid of Tags (Sub-filtering) */}
      <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-slate-250/20 dark:border-white/5">
        <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider flex items-center gap-1 mr-1">
          <Tag className="w-3.5 h-3.5 text-cyan-400" />
          Filter by Tag:
        </span>
        {allTags.map((tag) => (
          <button
            key={tag}
            onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
              selectedTag === tag
                ? "bg-cyan-500 text-white shadow-md shadow-cyan-500/15 border-transparent"
                : "bg-slate-200/50 dark:bg-white/5 border border-slate-300/10 dark:border-white/5 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            }`}
          >
            {tag}
          </button>
        ))}
        {selectedTag && (
          <button
            onClick={() => setSelectedTag(null)}
            className="text-[10px] font-semibold text-rose-500 hover:underline ml-2"
          >
            Clear tag
          </button>
        )}
      </div>

      {/* Blog Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence mode="popLayout">
          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
              <motion.article
                layout
                key={post.slug}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col justify-between p-6 rounded-3xl glass-panel border border-slate-200/30 dark:border-white/5 shadow-sm hover:shadow-xl hover:border-violet-500/25 transition-all duration-300 group"
              >
                <div>
                  {/* Category & Date */}
                  <div className="flex justify-between items-center mb-4 text-[10px] font-bold tracking-wider uppercase text-slate-550 dark:text-slate-450">
                    <span className="text-violet-600 dark:text-violet-400">
                      {post.category}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-slate-500">
                      <Calendar className="w-3.5 h-3.5" />
                      {post.date}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <Link href={`/blog/${post.slug}`} className="focus:outline-none">
                    <h3 className="font-heading font-extrabold text-lg text-slate-800 dark:text-white mb-3 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                      {post.title}
                    </h3>
                  </Link>
                  <p className="text-slate-550 dark:text-slate-400 font-sans text-xs md:text-sm leading-relaxed mb-6">
                    {post.summary}
                  </p>
                </div>

                {/* Footer Link & Tags */}
                <div className="mt-auto">
                  <div className="flex flex-wrap gap-1 mb-5">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded bg-slate-200/50 dark:bg-white/5 border border-slate-300/10 text-[9px] font-semibold text-slate-500"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 font-heading text-xs font-bold text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 group/link"
                  >
                    Read Full Article
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-1" />
                  </Link>
                </div>
              </motion.article>
            ))
          ) : (
            <motion.div
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full py-16 flex flex-col items-center justify-center text-center"
            >
              <span className="text-4xl mb-4">🔍</span>
              <h4 className="font-heading text-lg font-bold text-slate-700 dark:text-white">
                No articles found
              </h4>
              <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs mt-1">
                Try refining your keyword query, category tabs, or clearing tag filters.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
