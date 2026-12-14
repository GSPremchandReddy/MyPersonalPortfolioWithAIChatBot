"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mail, Phone, MapPin, CheckCircle, Loader2 } from "lucide-react";
import { Linkedin, Instagram } from "@/components/BrandIcons";
import confetti from "canvas-confetti";

const encode = (data: Record<string, string>) => {
  return Object.keys(data)
    .map((key) => encodeURIComponent(key) + "=" + encodeURIComponent(data[key]))
    .join("&");
};

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "hrxprem@gmail.com", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const tempErrors: Record<string, string> = {};
    if (!form.name.trim()) tempErrors.name = "Name is required";
    if (!form.subject.trim()) tempErrors.subject = "Subject is required";
    if (!form.message.trim()) {
      tempErrors.message = "Message is required";
    } else if (form.message.trim().length < 10) {
      tempErrors.message = "Message should be at least 10 characters long";
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encode({ "form-name": "contact", ...form }),
      });

      if (!response.ok) {
        throw new Error("Form submission failed");
      }

      setLoading(false);
      setSubmitted(true);
      
      // Trigger canvas-confetti blast
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#8b5cf6", "#06b6d4", "#6366f1", "#14b8a6"]
      });

      // Reset form
      setForm({ name: "", email: "hrxprem@gmail.com", subject: "", message: "" });
    } catch (err) {
      setLoading(false);
      alert("Submission failed. Please try again.");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear error on type
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name] : "" }));
    }
  };

  return (
    <section id="contact" className="py-24 relative overflow-hidden mesh-bg">
      <div className="grid-overlay" />
      
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-violet-600/5 dark:bg-violet-600/10 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-3.5 py-1.5 rounded-full">
            Connect
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-800 dark:text-white mt-4 font-heading">
            Get In Touch
          </h2>
          <div className="h-1.5 w-16 bg-gradient-to-r from-cyan-400 to-violet-600 rounded-full mx-auto mt-4" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start max-w-5xl mx-auto">
          
          {/* Contact Details Card */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="glass-panel p-8 rounded-3xl border border-slate-200/30 dark:border-white/5 shadow-sm flex flex-col gap-8">
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white font-heading">
                  Let&apos;s build something great.
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-3 leading-relaxed font-sans">
                  Have an integration challenge, need a custom LWC layout, or looking to discuss cloud automations? Fill out the form or reach out directly on social media.
                </p>
              </div>

              {/* Direct Info List */}
              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-violet-600/10 dark:bg-violet-400/10 flex items-center justify-center text-violet-600 dark:text-violet-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col text-sm">
                    <span className="font-semibold text-slate-400">Email Me</span>
                    <a href="mailto:gspcr9898@gmail.com" className="font-bold text-slate-700 dark:text-slate-200 hover:text-violet-500 transition-colors">
                      gspcr9898@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600/10 dark:bg-indigo-400/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col text-sm">
                    <span className="font-semibold text-slate-400">Call Me</span>
                    <a href="tel:+919494633466" className="font-bold text-slate-700 dark:text-slate-200 hover:text-violet-500 transition-colors">
                      +91 9494633466
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-cyan-600/10 dark:bg-cyan-400/10 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col text-sm">
                    <span className="font-semibold text-slate-400">Location</span>
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      Hyderabad, India (IST)
                    </span>
                  </div>
                </div>
              </div>

              {/* Social Channels */}
              <div className="pt-6 border-t border-slate-200/20 dark:border-white/5">
                <span className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest block mb-4">
                  Follow & Connect
                </span>
                <div className="flex gap-4">
                  <a
                    href="https://www.linkedin.com/in/siva-premchand-reddy-goluguri-b534621ba"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-11 h-11 rounded-xl glass-panel shadow-sm hover:shadow-md border border-slate-200/30 dark:border-white/5 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-white hover:bg-sky-600 dark:hover:bg-sky-600 hover:border-sky-600 transition-all duration-300"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="w-5 h-5" />
                  </a>
                  <a
                    href="https://www.instagram.com/premchandreddy_?igsh=MXBicWdrc3NkeGRpYg=="
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-11 h-11 rounded-xl glass-panel shadow-sm hover:shadow-md border border-slate-200/30 dark:border-white/5 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-white hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-500 hover:to-violet-600 dark:hover:from-amber-500 dark:hover:via-pink-500 dark:hover:to-violet-600 hover:border-transparent transition-all duration-300"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Form Card */}
          <div className="lg:col-span-7">
            <div className="glass-panel p-8 md:p-10 rounded-3xl border border-slate-200/30 dark:border-white/5 shadow-xl">
              <AnimatePresence mode="wait">
                {!submitted ? (
                  <motion.form
                    key="contact-form"
                    onSubmit={handleSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col gap-6"
                    name="contact"
                    data-netlify="true"
                    data-netlify-honeypot="bot-field"
                  >
                    {/* Hidden Netlify Form inputs */}
                    <input type="hidden" name="form-name" value="contact" />
                    <p className="hidden">
                      <label>
                        Don’t fill this out if you’re human: <input name="bot-field" />
                      </label>
                    </p>
                    {/* Name & Subject Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-2">
                        <label htmlFor="name" className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Your Name
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          placeholder="Prem Reddy"
                          className={`w-full px-5 py-3.5 rounded-2xl bg-slate-200/20 dark:bg-black/20 border border-slate-300/20 dark:border-white/5 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-650 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all duration-300 font-sans text-sm ${
                            errors.name ? "border-rose-500/50 focus:ring-rose-500" : ""
                          }`}
                        />
                        {errors.name && <span className="text-[10px] font-semibold text-rose-500 pl-1">{errors.name}</span>}
                      </div>

                      <div className="flex flex-col gap-2">
                        <label htmlFor="subject" className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Subject
                        </label>
                        <input
                          type="text"
                          id="subject"
                          name="subject"
                          value={form.subject}
                          onChange={handleChange}
                          placeholder="Collaboration request"
                          className={`w-full px-5 py-3.5 rounded-2xl bg-slate-200/20 dark:bg-black/20 border border-slate-300/20 dark:border-white/5 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-655 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all duration-300 font-sans text-sm ${
                            errors.subject ? "border-rose-500/50 focus:ring-rose-500" : ""
                          }`}
                        />
                        {errors.subject && <span className="text-[10px] font-semibold text-rose-500 pl-1">{errors.subject}</span>}
                      </div>
                    </div>

                    {/* Message */}
                    <div className="flex flex-col gap-2">
                      <label htmlFor="message" className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Message Content
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows={5}
                        value={form.message}
                        onChange={handleChange}
                        placeholder="Hi Prem, let's talk about Salesforce integrations..."
                        className={`w-full px-5 py-3.5 rounded-2xl bg-slate-200/20 dark:bg-black/20 border border-slate-300/20 dark:border-white/5 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all duration-300 font-sans text-sm resize-none ${
                          errors.message ? "border-rose-500/50 focus:ring-rose-500" : ""
                        }`}
                      />
                      {errors.message && <span className="text-[10px] font-semibold text-rose-500 pl-1">{errors.message}</span>}
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-4 rounded-2xl font-heading text-xs font-bold bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-700 hover:to-cyan-600 text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/35 transition-all duration-350 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-violet-500/50 mt-2"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Sending Message...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Send Message
                        </>
                      )}
                    </button>
                  </motion.form>
                ) : (
                  <motion.div
                    key="success-card"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center text-center py-10"
                  >
                    <CheckCircle className="w-16 h-16 text-emerald-500 mb-6 animate-bounce" />
                    <h3 className="font-heading font-extrabold text-2xl text-slate-900 dark:text-white mb-2">
                      Message Sent Successfully!
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm font-sans leading-relaxed mb-8">
                      Thank you for reaching out. I have received your message and will get back to you as soon as possible.
                    </p>
                    <button
                      onClick={() => setSubmitted(false)}
                      className="px-6 py-2.5 rounded-full font-heading text-xs font-bold bg-slate-200 hover:bg-slate-300 dark:bg-white/5 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200 border border-slate-350 dark:border-white/5 transition-all"
                    >
                      Send Another Message
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
