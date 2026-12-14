import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Timeline from "@/components/Timeline";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import Resume from "@/components/Resume";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import CustomCursor from "@/components/CustomCursor";
import CursorAvatarBuddy from "@/components/CursorAvatarBuddy";
import Chatbot from "@/components/Chatbot";

export default function Home() {
  return (
    <>
      {/* Premium Cursor effects */}
      <CustomCursor />

      {/* Persistent Navigation */}
      <Navbar />

      {/* Main flow */}
      <main className="flex-grow">
        <Hero />
        <About />
        <Timeline />
        <Skills />
        <Projects />
        <Resume />
        <ContactForm />
      </main>

      {/* Hidden static HTML form for Netlify Forms parser detection */}
      <form name="contact" data-netlify="true" data-netlify-honeypot="bot-field" hidden className="hidden">
        <input type="text" name="name" />
        <input type="email" name="email" />
        <input type="text" name="subject" />
        <textarea name="message"></textarea>
        <input type="text" name="bot-field" />
      </form>

      {/* Footer & Interactions */}
      <Footer />
      <FloatingActions />
      <CursorAvatarBuddy />
      <Chatbot />
    </>
  );
}
