"use client";

import { motion } from "framer-motion";
import { Download, FileText, Award, Briefcase, GraduationCap } from "lucide-react";
import { Linkedin } from "@/components/BrandIcons";

export default function Resume() {
  return (
    <section id="resume" className="py-24 relative overflow-hidden bg-slate-50/50 dark:bg-[#08080C]/50 border-y border-slate-200/20 dark:border-white/5">
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 bg-violet-500/10 px-3.5 py-1.5 rounded-full">
            Resume
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-800 dark:text-white mt-4 font-heading">
            Professional Qualifications
          </h2>
          <div className="h-1.5 w-16 bg-gradient-to-r from-violet-600 to-cyan-400 rounded-full mx-auto mt-4" />
        </div>

        {/* Resume Preview Sheet */}
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center sm:text-left">
              View my resume online or download a copy for offline reading.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="/assets/documents/PremchandReddy-G-Resume-May-2026.docx"
                download="Siva_Premchand_Reddy_Resume.docx"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full font-heading text-xs font-bold bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-700 hover:to-cyan-600 text-white shadow-lg shadow-violet-500/15 hover:shadow-violet-500/25 transition-all duration-300 focus:outline-none cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download DOCX
              </a>
            </div>
          </div>

          {/* Styled Paper Sheet Container */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="p-8 md:p-12 rounded-3xl glass-panel border border-slate-200/40 dark:border-white/5 shadow-xl flex flex-col gap-10"
          >
            {/* Header info */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-6 border-b border-slate-200/30 dark:border-white/5 pb-8">
              <div className="flex flex-col">
                <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white font-heading">
                  Siva Premchand Reddy Goluguri
                </h3>
                <h4 className="text-lg font-bold text-violet-600 dark:text-violet-400 mt-1 font-heading">
                  Salesforce Developer & Administrator
                </h4>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-3 flex items-center gap-1 font-medium">
                  📍 Hyderabad, Telangana, India (Relocatable)
                </p>
              </div>
              <div className="flex flex-col gap-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 md:items-end">
                <a href="mailto:gspcr9898@gmail.com" className="hover:text-violet-500 transition-colors">
                  gspcr9898@gmail.com
                </a>
                <a href="tel:+919494633466" className="hover:text-violet-500 transition-colors">
                  +91 9494633466
                </a>
                <a
                  href="https://www.linkedin.com/in/siva-premchand-reddy-goluguri-b534621ba"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-violet-500 transition-colors"
                >
                  <Linkedin className="w-4 h-4 text-sky-500" />
                  LinkedIn Profile
                </a>
              </div>
            </div>

            {/* Profile Summary */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <Award className="w-4 h-4 text-violet-500" />
                Professional Summary
              </h4>
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans font-medium">
                Salesforce Developer with 3+ years of hands-on experience across IDEEO and Tech Mahindra, building scalable Service Cloud solutions (Omni-Channel, Entitlements &amp; Milestones, Case automation), dynamic Lightning Web Components (LWC), Apex classes &amp; Flows, Omnistudio configurations, Field Service Lightning (FSL), and Copado deployments.
              </p>
            </div>

            {/* Tech Stack Matrix */}
            <div className="flex flex-col gap-4">
              <h4 className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-cyan-500" />
                Skills Inventory
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="flex flex-col gap-2 p-4 rounded-2xl bg-slate-200/30 dark:bg-white/5 border border-slate-300/10">
                  <span className="font-bold text-slate-800 dark:text-white text-xs uppercase tracking-wider">
                    Salesforce Development
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    LWC, Apex Programming (Classes, Triggers, Batch/Schedule APEX, SLA &amp; Case Automation), SOQL/SOSL, GraphQL APIs, REST &amp; SOAP Integration
                  </p>
                </div>
                <div className="flex flex-col gap-2 p-4 rounded-2xl bg-slate-200/30 dark:bg-white/5 border border-slate-300/10">
                  <span className="font-bold text-slate-800 dark:text-white text-xs uppercase tracking-wider">
                    Service Cloud &amp; Omni-Channel
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    Omni-Channel (Presence Statuses, Queues, Routing Configurations, Omni-Supervisor), Entitlements &amp; Milestones (SLA), Case Re-open Automation
                  </p>
                </div>
                <div className="flex flex-col gap-2 p-4 rounded-2xl bg-slate-200/30 dark:bg-white/5 border border-slate-300/10">
                  <span className="font-bold text-slate-800 dark:text-white text-xs uppercase tracking-wider">
                    Omnistudio &amp; FSL
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    OmniScripts, FlexCards, DataMappers, Integration Procedures, Field Service Lightning (FSL Mobile Barcode Scanner), Advanced Flow Builder
                  </p>
                </div>
                <div className="flex flex-col gap-2 p-4 rounded-2xl bg-slate-200/30 dark:bg-white/5 border border-slate-300/10">
                  <span className="font-bold text-slate-800 dark:text-white text-xs uppercase tracking-wider">
                    Analytics, Testing &amp; DevOps
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    Copado Deployments, CRM Analytics (dashboards), Git/GitHub version control, Visual Studio Code (SFDX CLI), Postman, Jest &amp; Apex testing
                  </p>
                </div>
              </div>
            </div>

            {/* Experience */}
            <div className="flex flex-col gap-5">
              <h4 className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-violet-500" />
                Work Experience
              </h4>
              <div className="flex flex-col gap-7 border-l-2 border-slate-200 dark:border-white/10 pl-5">
                <div>
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <h5 className="font-bold text-slate-800 dark:text-white text-base">
                      Salesforce Developer
                    </h5>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-200/50 dark:bg-white/5 px-2.5 py-1 rounded-md">
                      October 2026 – Present
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-violet-600 dark:text-violet-400 block mt-0.5">
                    IDEEO | Hyderabad, India
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mt-0.5">
                    Omni-Channel &amp; SLA Stabilization
                  </span>
                  <ul className="mt-3 flex flex-col gap-2 text-slate-600 dark:text-slate-300 text-xs md:text-sm list-disc pl-4 font-sans leading-relaxed">
                    <li>Implemented end-to-end Salesforce Omni-Channel configuration for efficient case routing and agent management.</li>
                    <li>Configured Presence Statuses, Queues, Routing Configurations, and Omni-Supervisor.</li>
                    <li>Worked on Salesforce Service Cloud SLA management using Entitlements and Milestones.</li>
                    <li>Developed Apex classes and Flows for SLA calculations, Case automation, and business requirements.</li>
                    <li>Contributed to Case Re-open automation, technical documentation, testing, and Copado deployments.</li>
                  </ul>
                </div>

                <div>
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <h5 className="font-bold text-slate-800 dark:text-white text-base">
                      Salesforce Developer &amp; Administrator
                    </h5>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-200/50 dark:bg-white/5 px-2.5 py-1 rounded-md">
                      September 2023 – October 2026
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-violet-600 dark:text-violet-400 block mt-0.5">
                    Tech Mahindra | Hyderabad, India
                  </span>
                  <ul className="mt-3 flex flex-col gap-2 text-slate-600 dark:text-slate-300 text-xs md:text-sm list-disc pl-4 font-sans leading-relaxed">
                    <li>Developed responsive UI layouts using Lightning Web Components (LWC) with custom styles matching corporate design guidelines.</li>
                    <li>Built declarative customer-facing workflows utilizing Omnistudio OmniScripts and FlexCards, reducing development overhead.</li>
                    <li>Established external integrations and data fetching via REST/GraphQL API connections and serverless procedures.</li>
                    <li>Deployed advanced barcode scanning functionality on FSL mobile devices, facilitating real-time stock validations.</li>
                    <li>Wrote highly optimized, bulkified Apex triggers, classes, and batch jobs, ensuring scalability under peak transaction limits.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Education */}
            <div className="flex flex-col gap-5">
              <h4 className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-cyan-500" />
                Education
              </h4>
              <div className="flex flex-col gap-4 border-l-2 border-slate-200 dark:border-white/10 pl-5">
                <div>
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <h5 className="font-bold text-slate-800 dark:text-white text-base">
                      B.Tech in Computer Science
                    </h5>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-200/50 dark:bg-white/5 px-2.5 py-1 rounded-md">
                      2019 - 2023 Graduate
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-cyan-600 dark:text-cyan-400 block mt-0.5">
                    JNTU Affiliate College | Andhra Pradesh
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 text-xs md:text-sm mt-2 leading-relaxed font-sans">
                    Studied object-oriented designs, algorithms, data structures, database schemas, and networking principles. Concluded graduation with an active focus on software development and solution design.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
