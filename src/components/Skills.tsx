"use client";

import { motion } from "framer-motion";
import { Cloud, Cpu, Workflow, Database } from "lucide-react";

interface SkillItem {
  name: string;
  level: number; // percentage
}

interface SkillCategory {
  title: string;
  icon: any;
  skills: SkillItem[];
  subtopics?: string[];
}

const skillCategories: SkillCategory[] = [
  {
    title: "Salesforce Development",
    icon: Cloud,
    skills: [
      { name: "Apex Programming", level: 90 },
      { name: "Lightning Web Components (LWC)", level: 92 },
      { name: "SOQL & SOSL", level: 88 },
      { name: "GraphQL APIs", level: 85 }
    ]
  },
  {
    title: "Omnistudio Suite",
    icon: Cpu,
    skills: [
      { name: "OmniScripts", level: 88 },
      { name: "FlexCards", level: 90 },
      { name: "DataMappers", level: 85 },
      { name: "Integration Procedures", level: 88 }
    ],
    subtopics: [
      "Guided Customer Journeys (OmniScripts)",
      "Dynamic UI Components (FlexCards)",
      "Data Mapping & XML/JSON parsing (DataMappers)",
      "Server-side execution & external API calls (Integration Procedures)"
    ]
  },
  {
    title: "Service Cloud, Admin & FSL",
    icon: Workflow,
    skills: [
      { name: "Service Cloud & Omni-Channel", level: 90 },
      { name: "Entitlements, Milestones & Flows", level: 90 },
      { name: "Field Service Lightning (FSL)", level: 82 },
      { name: "Sharing, Profiles & Permissions", level: 90 }
    ],
    subtopics: [
      "Omni-Channel (Presence Statuses, Queues, Routing & Omni-Supervisor)",
      "Service Cloud SLA Management (Entitlements & Milestones)",
      "Case Automation, Case Re-open Logic & Copado Deployments",
      "FSL Mobile Barcode Scanner & Security Architecture"
    ]
  },
  {
    title: "Analytics & Integrations",
    icon: Database,
    skills: [
      { name: "CRM Analytics (Tableau CRM)", level: 80 },
      { name: "REST / SOAP Integrations", level: 85 },
      { name: "JSON / XML Data Serialization", level: 90 },
      { name: "Salesforce Connect", level: 78 }
    ]
  }
];

export default function Skills() {
  return (
    <section id="skills" className="py-24 relative overflow-hidden mesh-bg">
      <div className="grid-overlay" />
      
      {/* Glow Blur Circle */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-cyan-500/5 dark:bg-cyan-600/5 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-3.5 py-1.5 rounded-full">
            Expertise
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-800 dark:text-white mt-4 font-heading">
            Technical Skills & Frameworks
          </h2>
          <div className="h-1.5 w-16 bg-gradient-to-r from-cyan-400 to-violet-600 rounded-full mx-auto mt-4" />
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {skillCategories.map((category, catIndex) => {
            const Icon = category.icon;
            return (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: catIndex * 0.1 }}
                className="p-8 rounded-3xl glass-panel border border-slate-200/30 dark:border-white/5 flex flex-col justify-between hover:border-violet-500/30 dark:hover:border-violet-500/20 transition-all duration-300 group"
              >
                <div>
                  {/* Category Title & Icon */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-violet-500/10">
                      <Icon className="w-5.5 h-5.5" />
                    </div>
                    <h3 className="font-heading font-bold text-lg text-slate-800 dark:text-white">
                      {category.title}
                    </h3>
                  </div>

                  {/* Skills Progress Bars */}
                  <div className="flex flex-col gap-5">
                    {category.skills.map((skill) => (
                      <div key={skill.name} className="flex flex-col gap-2">
                        <div className="flex justify-between items-center text-sm">
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {skill.name}
                          </span>
                          <span className="font-bold text-violet-600 dark:text-cyan-400">
                            {skill.level}%
                          </span>
                        </div>
                        {/* Track */}
                        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800/80 overflow-hidden">
                          {/* Animated Fill */}
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${skill.level}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1.2, ease: "easeOut" }}
                            className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-400 group-hover:from-violet-500 group-hover:to-cyan-300 transition-all duration-500"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Omnistudio Specific Subtopics */}
                {category.subtopics && (
                  <div className="mt-6 pt-5 border-t border-slate-200/20 dark:border-white/5 flex flex-col gap-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Omnistudio Sub-capabilities
                    </span>
                    <ul className="flex flex-col gap-1.5">
                      {category.subtopics.map((sub, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 flex-shrink-0" />
                          {sub}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
