import { getAllPosts } from "@/lib/blog";
import BlogList from "@/components/BlogList";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import CustomCursor from "@/components/CustomCursor";

export const metadata = {
  title: "Blog Platform | Siva Premchand Reddy G.",
  description: "Read Siva Premchand Reddy's articles on Salesforce development, LWC components, Omnistudio tips, and career consistency mindset.",
};

export default function BlogIndexPage() {
  const posts = getAllPosts();

  return (
    <>
      <CustomCursor />
      <Navbar />

      <main className="flex-grow pt-32 pb-24 mesh-bg min-h-screen relative">
        <div className="grid-overlay" />
        
        {/* Glow Orb */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-violet-600/5 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          
          {/* Header */}
          <div className="max-w-3xl mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 bg-violet-500/10 px-3.5 py-1.5 rounded-full">
              Sharing Knowledge
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-800 dark:text-white mt-4 font-heading">
              The Trailblazer Blog
            </h1>
            <div className="h-1.5 w-16 bg-gradient-to-r from-violet-600 to-cyan-400 rounded-full mt-4 mb-6" />
            <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed">
              Deep dives into Lightning Web Components (LWC), Omnistudio data integration procedures, Apex programming best practices, and personal reflections on growth and consistency in tech.
            </p>
          </div>

          {/* Interactive list filter */}
          <BlogList initialPosts={posts} />

        </div>
      </main>

      <Footer />
      <FloatingActions />
    </>
  );
}
