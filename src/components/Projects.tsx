"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { FolderGit2, ArrowUpRight, Code2 } from "lucide-react";

interface ProjectItem {
  title: string;
  description: string;
  tags: string[];
  features: string[];
}

const projectsData: ProjectItem[] = [
  {
    title: "Salesforce Quote Management System",
    description: "An end-to-end CRM portal designed for sales representatives to easily compile products, generate formal PDF quotes, orchestrate approvals, and track deal stages. Streamlines sales cycle length by 30%.",
    tags: ["Salesforce CRM", "LWC", "Apex Controllers", "Salesforce Flows"],
    features: ["Dynamic PDF rendering", "Multi-stage Approval automation", "LWC product configuration table"]
  },
  {
    title: "LWC-based Reusable UI Components",
    description: "A comprehensive design-system library of highly optimized, custom LWC components. Accelerates Salesforce development cycles by providing pre-built tables, custom search filters, and autocomplete fields.",
    tags: ["Lightning Web Components", "GraphQL API", "Vanilla CSS", "Jest Testing"],
    features: ["Configurable Data Table with inline edits", "Async search autocomplete", "Mobile-first layouts"]
  },
  {
    title: "FSL Mobile Custom capabilities",
    description: "Specialized mobile-app layouts for Field Service Lightning (FSL). Empowers on-field engineers with offline-ready scheduling calendars and instant asset registration using built-in mobile camera Barcode Scanning.",
    tags: ["Field Service Lightning", "LWC Mobile", "Barcode API", "Offline Data Sync"],
    features: ["Camera-based Barcode scanning", "Offline database sync mechanics", "Dynamic daily calendar dispatcher"]
  },
  {
    title: "Communication Preference Automation",
    description: "A secure subscription consent-management backend that aggregates and updates customer communication consent across external marketing systems. Formulates audit trails for GDPR/TCPA compliance.",
    tags: ["Apex Batch", "REST Integration", "Custom Metadata", "Encryption"],
    features: ["Asynchronous Batch processing", "Secure external Webhook synchronization", "Custom audit history tracking"]
  }
];

// 3D Tilt Card Wrapper Component
function ProjectCard({ project }: { project: ProjectItem }) {
  const cardRef = useRef<HTMLDivElement>(null);
  
  // Motion values for x/y mouse offset
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth springs to dampen the tilt effect
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), { stiffness: 350, damping: 25 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), { stiffness: 350, damping: 25 });
  
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    
    // Calculate normalized pointer position: -0.5 to 0.5
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    x.set((mouseX / width) - 0.5);
    y.set((mouseY / height) - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      whileHover={{ scale: 1.02 }}
      className="p-8 rounded-3xl glass-panel border border-slate-200/30 dark:border-white/5 flex flex-col justify-between h-full hover:border-violet-500/30 dark:hover:border-violet-500/20 hover:shadow-2xl hover:shadow-violet-500/5 transition-all duration-300 group cursor-pointer"
    >
      <div style={{ transform: "translateZ(30px)" }}>
        {/* Header Icon */}
        <div className="flex justify-between items-start mb-6">
          <div className="w-12 h-12 rounded-2xl bg-violet-600/10 dark:bg-violet-400/10 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:bg-violet-600 group-hover:text-white transition-all duration-500">
            <FolderGit2 className="w-5.5 h-5.5" />
          </div>
          <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-violet-500 transition-colors" />
        </div>

        {/* Project Title & Description */}
        <h3 className="font-heading font-extrabold text-xl text-slate-800 dark:text-white mb-3">
          {project.title}
        </h3>
        <p className="text-slate-500 dark:text-slate-400 font-sans text-xs md:text-sm leading-relaxed mb-6">
          {project.description}
        </p>

        {/* Highlights / Features */}
        <div className="mb-6">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2.5">
            Key Features
          </span>
          <ul className="flex flex-col gap-1.5">
            {project.features.map((feature, i) => (
              <li key={i} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-medium">
                <span className="w-1 h-1 rounded-full bg-cyan-400" />
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Tech Tags */}
      <div className="flex flex-wrap gap-1.5 mt-auto" style={{ transform: "translateZ(15px)" }}>
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider bg-slate-200/50 dark:bg-white/5 border border-slate-300/10 dark:border-white/5 text-slate-500 dark:text-slate-400"
          >
            {tag}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="py-24 relative overflow-hidden mesh-bg">
      <div className="grid-overlay" />
      
      {/* Decorative Orbs */}
      <div className="absolute top-1/3 right-1/10 w-80 h-80 rounded-full bg-violet-500/5 dark:bg-violet-600/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/3 left-1/10 w-80 h-80 rounded-full bg-cyan-500/5 dark:bg-cyan-600/5 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 bg-violet-500/10 px-3.5 py-1.5 rounded-full">
            Portfolio
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-800 dark:text-white mt-4 font-heading">
            Selected Salesforce Projects
          </h2>
          <div className="h-1.5 w-16 bg-gradient-to-r from-violet-600 to-cyan-400 rounded-full mx-auto mt-4" />
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 perspective-1000">
          {projectsData.map((project, index) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-heading text-xs font-bold bg-slate-900 hover:bg-slate-850 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 shadow-md transition-all duration-300 focus:outline-none"
          >
            <Code2 className="w-4 h-4" />
            Explore More on GitHub
          </a>
        </div>

      </div>
    </section>
  );
}
