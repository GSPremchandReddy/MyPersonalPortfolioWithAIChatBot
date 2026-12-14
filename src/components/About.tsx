"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles, BookOpen, Target, Brain } from "lucide-react";

const photos = [
  { src: "/assets/images/1000522793.png", title: "Premium Portrait", caption: "Deepening Salesforce knowledge" },
  { src: "/assets/images/1000525244.jpg", title: "Professional Shot", caption: "At Tech Mahindra, Hyderabad" },
  { src: "/assets/images/1000493429.jpg", title: "Personal Vibe", caption: "Journey of learning and building" },
  { src: "/assets/images/1000493753.jpg", title: "Casual Profile", caption: "Consistency over perfection" }
];

const traits = [
  { icon: Target, title: "Detail-Oriented", desc: "Understand issues deeply before structuring solutions." },
  { icon: Brain, title: "Analytical Thinker", desc: "Break complex APEX/LWC flows into maintainable modules." },
  { icon: Sparkles, title: "Curious Learner", desc: "Continuously exploring next-gen Salesforce cloud releases." },
  { icon: BookOpen, title: "Knowledge Sharer", desc: "Writing tutorials and blogs to give back to the Trailblazer community." }
];

export default function About() {
  const [photoIndex, setPhotoIndex] = useState(0);

  const handleNext = () => {
    setPhotoIndex((prev) => (prev + 1) % photos.length);
  };

  const handlePrev = () => {
    setPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  return (
    <section id="about" className="py-24 relative overflow-hidden bg-slate-50/50 dark:bg-[#08080C]/50 border-y border-slate-200/20 dark:border-white/5">
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 bg-violet-500/10 px-3.5 py-1.5 rounded-full">
            My Journey
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-800 dark:text-white mt-4 font-heading">
            Beyond the Code: My Story & Mindset
          </h2>
          <div className="h-1.5 w-16 bg-gradient-to-r from-violet-600 to-cyan-400 rounded-full mx-auto mt-4" />
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Story text and Traits */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="glass-panel p-8 rounded-3xl border border-slate-200/30 dark:border-white/5 flex flex-col gap-6 shadow-sm">
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white font-heading">
                About Prem
              </h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-sans text-sm md:text-base">
                I come from Andhra Pradesh, rooted in a culture of hard work and strong Telugu heritage. My journey into technology started with a simple curiosity: <em>how do complex systems work behind the scenes?</em> This curiosity led me to pursue a B.Tech in Computer Science, graduating in 2023.
              </p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-sans text-sm md:text-base">
                Right after graduation, I joined <strong>Tech Mahindra</strong> (September 2023 – October 2026), where I built deep expertise across LWC, Apex, <strong>OmniStudio</strong>, and Field Service Lightning. In October 2026, I joined <strong>IDEEO</strong> as a Salesforce Developer focusing on Service Cloud <strong>Omni-Channel</strong> and <strong>SLA Stabilization</strong>, Entitlements &amp; Milestones, Case automation, and Copado deployments.
              </p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-sans text-sm md:text-base">
                I believe in <strong>consistency over perfection</strong>. My core professional ambition is to progress into a <strong>Salesforce Architect</strong>, designing scalable, cloud-first systems that create tangible business value.
              </p>
            </div>

            {/* Personality Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {traits.map((trait, index) => {
                const IconComponent = trait.icon;
                return (
                  <motion.div
                    key={trait.title}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -4, boxShadow: "0 10px 30px -10px rgba(139, 92, 246, 0.15)" }}
                    className="p-5 rounded-2xl glass-card border border-slate-200/20 dark:border-white/5 flex flex-col gap-3 transition-all duration-300"
                  >
                    <div className="w-10 h-10 rounded-xl bg-violet-600/10 dark:bg-violet-400/10 flex items-center justify-center text-violet-600 dark:text-violet-400">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <h4 className="font-heading font-bold text-slate-800 dark:text-white text-sm">
                      {trait.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {trait.desc}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Dynamic Slider with All Pictures */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="relative aspect-square w-full rounded-3xl overflow-hidden glass-card border-4 border-white/20 dark:border-white/5 shadow-xl flex items-center justify-center group">
              <AnimatePresence mode="wait">
                <motion.div
                  key={photoIndex}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={photos[photoIndex].src}
                    alt={photos[photoIndex].title}
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 40vw, 400px"
                  />
                  {/* Photo Title Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-6">
                    <span className="font-heading text-xs font-semibold text-cyan-400 tracking-wider uppercase">
                      {photos[photoIndex].title}
                    </span>
                    <h4 className="font-heading text-lg font-bold text-white mt-1">
                      {photos[photoIndex].caption}
                    </h4>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Slider Controls */}
              <button
                onClick={handlePrev}
                className="absolute left-4 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 border border-white/10 text-white flex items-center justify-center backdrop-blur-sm cursor-pointer hover:scale-105 transition-all focus:outline-none"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-4 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 border border-white/10 text-white flex items-center justify-center backdrop-blur-sm cursor-pointer hover:scale-105 transition-all focus:outline-none"
                aria-label="Next photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Slider Thumbnail Selector */}
            <div className="flex justify-between items-center gap-2 px-1">
              {photos.map((photo, i) => (
                <button
                  key={photo.src}
                  onClick={() => setPhotoIndex(i)}
                  className={`relative h-14 flex-1 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                    i === photoIndex
                      ? "border-violet-500 shadow-md shadow-violet-500/10 scale-102"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={photo.src}
                    alt={photo.title}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
