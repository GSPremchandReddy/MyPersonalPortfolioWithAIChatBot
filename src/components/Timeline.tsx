"use client";

import { motion } from "framer-motion";
import { Briefcase, GraduationCap, Calendar, MapPin } from "lucide-react";

interface TimelineItem {
  id: number;
  type: "work" | "education";
  title: string;
  subtitle: string;
  project?: string;
  location: string;
  duration: string;
  description: string[];
  tags: string[];
}

const timelineData: TimelineItem[] = [
  {
    id: 1,
    type: "work",
    title: "Salesforce Developer",
    subtitle: "IDEEO",
    location: "Hyderabad, India",
    duration: "October 2026 – Present",
    description: [
      "Implemented end-to-end Salesforce Omni-Channel configuration for efficient case routing and agent management.",
      "Configured Presence Statuses, Queues, Routing Configurations, and Omni-Supervisor.",
      "Worked on Salesforce Service Cloud SLA management using Entitlements and Milestones.",
      "Developed Apex classes and Flows for SLA calculations, Case automation, and business requirements.",
      "Contributed to Case Re-open automation, technical documentation, testing, and Copado deployments."
    ],
    tags: ["Omni-Channel", "Service Cloud", "Entitlements & Milestones", "Apex", "Flows", "Copado"]
  },
  {
    id: 2,
    type: "work",
    title: "Salesforce Developer & Administrator",
    subtitle: "Tech Mahindra",
    location: "Hyderabad, India",
    duration: "September 2023 – October 2026",
    description: [
      "Designed and developed highly dynamic, reusable Lightning Web Components (LWC) for core business flows.",
      "Implemented Omnistudio solutions, building complex customer journeys using OmniScripts, configuring FlexCards for custom UI layout, mapping integrations via DataMappers, and writing Integration Procedures for server-side logic.",
      "Customized and extended Salesforce Field Service Lightning (FSL) mobile solutions, incorporating barcode scanner integrations and offline scheduling capabilities.",
      "Integrated external services and fetched data using GraphQL and REST APIs, optimizing communication overhead.",
      "Automated complex business scenarios using Apex Triggers, Classes, Batch Jobs, Queueables, and advanced flow automations.",
      "Built interactive dashboards and layouts using CRM Analytics for deep business insight reporting."
    ],
    tags: ["Apex", "LWC", "Omnistudio", "Field Service Lightning", "GraphQL", "CRM Analytics", "Flows", "APIs"]
  },
  {
    id: 3,
    type: "education",
    title: "B.Tech in Computer Science",
    subtitle: "Computer Science and Engineering Graduate",
    location: "Andhra Pradesh / Tadepalligudem, India",
    duration: "2019 - 2023",
    description: [
      "Focused on core algorithms, object-oriented programming, cloud systems, and database management.",
      "Sparked interest in problem-solving and software engineering, leading to deep hands-on projects and coding challenges.",
      "Developed basic applications and analyzed workflow architectures, laying the perfect foundation for transition into Salesforce cloud engineering."
    ],
    tags: ["Algorithms", "Databases", "System Design", "Cloud Computing", "Java", "Web Technologies"]
  }
];

export default function Timeline() {
  return (
    <section id="experience" className="py-24 relative overflow-hidden bg-slate-50/50 dark:bg-[#08080C]/50 border-y border-slate-200/20 dark:border-white/5">
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 bg-violet-500/10 px-3.5 py-1.5 rounded-full">
            Journey
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-800 dark:text-white mt-4 font-heading">
            Experience & Education Timeline
          </h2>
          <div className="h-1.5 w-16 bg-gradient-to-r from-violet-600 to-cyan-400 rounded-full mx-auto mt-4" />
        </div>

        {/* Timeline Path Container */}
        <div className="relative max-w-4xl mx-auto">
          {/* Vertical central bar */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800/80 -translate-x-1/2" />

          {/* Timeline Nodes */}
          <div className="flex flex-col gap-12">
            {timelineData.map((item, index) => {
              const isEven = index % 2 === 0;
              const Icon = item.type === "work" ? Briefcase : GraduationCap;

              return (
                <div key={item.id} className="relative flex flex-col md:flex-row items-start md:justify-between group">
                  
                  {/* Central Node Circle */}
                  <div className="absolute left-4 md:left-1/2 top-1.5 w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 border-4 border-slate-50 dark:border-[#08080C] shadow-lg shadow-violet-500/25 flex items-center justify-center text-white z-10 -translate-x-1/2 transition-transform duration-300 group-hover:scale-110">
                    <Icon className="w-3.5 h-3.5" />
                  </div>

                  {/* Left Side (Even items get details here, odd gets spacing) */}
                  <div className={`w-full md:w-[45%] pl-12 md:pl-0 ${isEven ? "md:text-right" : "md:order-last md:text-left"}`}>
                    <motion.div
                      initial={{ opacity: 0, x: isEven ? -40 : 40 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
                      className="p-6 md:p-8 rounded-3xl glass-panel border border-slate-200/30 dark:border-white/5 shadow-sm hover:border-violet-500/20 hover:shadow-lg transition-all duration-300"
                    >
                      {/* Meta information */}
                      <div className={`flex flex-wrap gap-3 items-center mb-3 text-xs font-semibold text-slate-500 dark:text-slate-400 ${isEven ? "md:justify-end" : "md:justify-start"}`}>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-violet-500" />
                          {item.duration}
                        </span>
                        <span className="h-3 w-[1px] bg-slate-300 dark:bg-white/10 hidden sm:inline" />
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-cyan-500" />
                          {item.location}
                        </span>
                      </div>

                      {/* Title & Subtitle */}
                      <h3 className="font-heading font-extrabold text-lg text-slate-800 dark:text-white">
                        {item.title}
                      </h3>
                      <h4 className="font-heading font-bold text-sm text-violet-600 dark:text-violet-400 mt-1">
                        {item.subtitle}
                      </h4>
                      {item.project && (
                        <p className="font-sans text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
                          {item.project}
                        </p>
                      )}

                      {/* Description List */}
                      <ul className={`mt-4 flex flex-col gap-2.5 text-slate-600 dark:text-slate-300 text-xs md:text-sm font-sans ${isEven ? "md:items-end" : "md:items-start"}`}>
                        {item.description.map((desc, i) => (
                          <li key={i} className={`flex gap-2 items-start ${isEven ? "md:flex-row-reverse md:text-right" : "md:text-left"}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2 flex-shrink-0" />
                            <span>{desc}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Tech Tags */}
                      <div className={`mt-6 flex flex-wrap gap-2 ${isEven ? "md:justify-end" : "md:justify-start"}`}>
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-slate-200/50 dark:bg-white/5 border border-slate-300/20 dark:border-white/5 text-slate-600 dark:text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  </div>

                  {/* Empty Spacer Column for Desktop */}
                  <div className="hidden md:block w-[45%]" />

                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
