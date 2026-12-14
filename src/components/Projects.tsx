"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FolderGit2, ArrowUpRight } from "lucide-react";

interface FlowStep {
  title: string;
  detail: string;
}

interface ProjectItem {
  title: string;
  subtitle?: string;
  description: string;
  tags: string[];
  features: string[];
  featured?: boolean;
  flowSteps: FlowStep[];
}

const projectsData: ProjectItem[] = [
  {
    title: "Service Cloud Omni-Channel & SLA Stabilization",
    subtitle: "IDEEO • Service Cloud",
    featured: true,
    description: "End-to-end Salesforce Omni-Channel and Service Cloud SLA Stabilization implementation, streamlining case routing, agent capacity management, Entitlements & Milestones, and automated Case Re-open workflows.",
    tags: ["Service Cloud", "Omni-Channel", "Entitlements & Milestones", "Apex", "Flows", "Copado"],
    features: [
      "End-to-end Omni-Channel (Presence Statuses, Queues, Routing Configurations & Omni-Supervisor)",
      "SLA Stabilization using Entitlements, Milestones, Apex classes, and Flows",
      "Case Re-open automation, technical documentation, testing, and Copado deployments"
    ],
    flowSteps: [
      { title: "1. Case Intake", detail: "Queues & Routing Rules" },
      { title: "2. Omni-Channel", detail: "Presence & Omni-Supervisor" },
      { title: "3. Entitlements", detail: "Milestones & SLA Timers" },
      { title: "4. SLA Stabilized", detail: "Apex, Flows & Copado" }
    ]
  },
  {
    title: "Salesforce Quote Management System",
    description: "An end-to-end CRM portal designed for sales representatives to easily compile products, generate formal PDF quotes, orchestrate approvals, and track deal stages. Streamlines sales cycle length by 30%.",
    tags: ["Salesforce CRM", "LWC", "Apex Controllers", "Salesforce Flows"],
    features: ["Dynamic PDF rendering", "Multi-stage Approval automation", "LWC product configuration table"],
    flowSteps: [
      { title: "1. Product Catalog", detail: "Product2 & Pricebook" },
      { title: "2. LWC Configurator", detail: "QuoteLineItem Table" },
      { title: "3. Approval Flow", detail: "Multi-stage Rules" },
      { title: "4. Quote PDF", detail: "Generated & Attached" }
    ]
  },
  {
    title: "LWC-based Reusable UI Components",
    description: "A comprehensive design-system library of highly optimized, custom LWC components. Accelerates Salesforce development cycles by providing pre-built tables, custom search filters, and autocomplete fields.",
    tags: ["Lightning Web Components", "GraphQL API", "Vanilla CSS", "Jest Testing"],
    features: ["Configurable Data Table with inline edits", "Async search autocomplete", "Mobile-first layouts"],
    flowSteps: [
      { title: "1. GraphQL Fetch", detail: "Minimal Data Payload" },
      { title: "2. Search & Filter", detail: "Async Autocomplete" },
      { title: "3. Reusable Table", detail: "Inline Edit & Responsive" },
      { title: "4. Jest Verified", detail: "Unit Tested & Ready" }
    ]
  },
  {
    title: "FSL Mobile Custom capabilities",
    description: "Specialized mobile-app layouts for Field Service Lightning (FSL). Empowers on-field engineers with offline-ready scheduling calendars and instant asset registration using built-in mobile camera Barcode Scanning.",
    tags: ["Field Service Lightning", "LWC Mobile", "Barcode API", "Offline Data Sync"],
    features: ["Camera-based Barcode scanning", "Offline database sync mechanics", "Dynamic daily calendar dispatcher"],
    flowSteps: [
      { title: "1. Camera Scan", detail: "Mobile Barcode Capture" },
      { title: "2. Asset Details", detail: "Serial & Dates Parsed" },
      { title: "3. Offline Cache", detail: "Works Without Signal" },
      { title: "4. FSL Dispatch", detail: "Synced to Calendar" }
    ]
  },
  {
    title: "Communication Preference Automation",
    description: "A secure subscription consent-management backend that aggregates and updates customer communication consent across external marketing systems. Formulates audit trails for GDPR/TCPA compliance.",
    tags: ["Apex Batch", "REST Integration", "Custom Metadata", "Encryption"],
    features: ["Asynchronous Batch processing", "Secure external Webhook synchronization", "Custom audit history tracking"],
    flowSteps: [
      { title: "1. Consent Capture", detail: "Channel Preferences" },
      { title: "2. Metadata Rules", detail: "GDPR / TCPA Checks" },
      { title: "3. Apex Batch", detail: "Async Bulk Sync" },
      { title: "4. Audit History", detail: "Webhook & Trail Saved" }
    ]
  }
];

// Project Card Wrapper Component
function ProjectCard({ project }: { project: ProjectItem }) {
  const [isFlowOpen, setIsFlowOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!isFlowOpen) {
      setActiveStep(0);
      return;
    }
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % project.flowSteps.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [isFlowOpen, project.flowSteps.length]);

  return (
    <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-200/30 dark:border-white/5 flex flex-col justify-between h-full hover:border-violet-500/30 dark:hover:border-violet-500/20 hover:shadow-2xl hover:shadow-violet-500/5 transition-all duration-300 group">
      <div>
        {/* Header Icon */}
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-violet-600/10 dark:bg-violet-400/10 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:bg-violet-600 group-hover:text-white transition-all duration-500">
              <FolderGit2 className="w-5.5 h-5.5" />
            </div>
            {project.subtitle && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {project.subtitle}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsFlowOpen((prev) => !prev)}
            aria-expanded={isFlowOpen}
            aria-label={isFlowOpen ? `Hide ${project.title} flow` : `Show ${project.title} flow`}
            title={isFlowOpen ? "Hide flow animation" : "View flow animation"}
            className={`p-2 rounded-xl transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-500/40 ${
              isFlowOpen
                ? "bg-violet-500/15 text-violet-600 dark:text-cyan-400 rotate-90"
                : "text-slate-400 hover:text-violet-500 hover:bg-violet-500/10"
            }`}
          >
            <ArrowUpRight className="w-5 h-5" />
          </button>
        </div>

        {/* Project Title & Description */}
        <h3 className="font-heading font-extrabold text-xl text-slate-800 dark:text-white mb-3">
          {project.title}
        </h3>
        <p className="text-slate-500 dark:text-slate-400 font-sans text-xs md:text-sm leading-relaxed mb-6">
          {project.description}
        </p>

        {/* Simple, readable step animation revealed only when clicking the arrow */}
        <AnimatePresence initial={false}>
          {isFlowOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="overflow-hidden mb-6"
            >
              <div className="p-3.5 rounded-2xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/10">
                <div className="flex items-center justify-between mb-2.5 px-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                    Architecture Flow
                  </span>
                  <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    Step {activeStep + 1} of {project.flowSteps.length}
                  </span>
                </div>
                <div
                  className={`grid gap-2.5 ${
                    project.featured
                      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
                      : "grid-cols-1 sm:grid-cols-2"
                  }`}
                >
                  {project.flowSteps.map((step, idx) => {
                    const isActive = idx === activeStep;
                    return (
                      <motion.div
                        key={step.title}
                        animate={{
                          scale: isActive ? 1.02 : 1,
                          opacity: isActive ? 1 : 0.72,
                        }}
                        transition={{ duration: 0.55, ease: "easeInOut" }}
                        className={`px-3.5 py-2.5 rounded-xl border transition-colors duration-500 ${
                          isActive
                            ? "bg-white dark:bg-slate-900/90 border-violet-500/60 dark:border-cyan-400/60 shadow-sm"
                            : "bg-white/50 dark:bg-slate-900/40 border-slate-200/60 dark:border-white/10"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-800 dark:text-white font-heading">
                            {step.title}
                          </span>
                          <span
                            className={`w-1.5 h-1.5 rounded-full transition-colors duration-500 ${
                              isActive ? "bg-cyan-400" : "bg-slate-300 dark:bg-slate-600"
                            }`}
                          />
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {step.detail}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Highlights / Features */}
        <div className="mb-6">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2.5">
            Key Features
          </span>
          <ul className="flex flex-col gap-1.5">
            {project.features.map((feature, i) => (
              <li key={i} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-medium">
                <span className="w-1 h-1 rounded-full bg-cyan-400 flex-shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Tech Tags */}
      <div className="flex flex-wrap gap-1.5 mt-auto">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider bg-slate-200/50 dark:bg-white/5 border border-slate-300/10 dark:border-white/5 text-slate-500 dark:text-slate-400"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projectsData.map((project, index) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={project.featured ? "md:col-span-2" : ""}
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
