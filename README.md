# Premium Salesforce Portfolio Website & Blog

A production-ready, highly animated, and modern personal portfolio website with an integrated Markdown-based blog built for **Siva Premchand Reddy Goluguri (Prem)**, a Salesforce Developer & Administrator (Tech Mahindra).

This application is built with **Next.js 16 (App Router)**, **Tailwind CSS v4**, **Framer Motion**, and **PWA support**, optimized for high performance and fully configured for seamless deployment on **Netlify**.

---

## Features

- 🌌 **Premium Aesthetics**: Obsidian-dark & slate-light theme toggler, moving mesh gradients, and customizable tech grid overlays.
- 🏎️ **Fluid Animations**: Typewriter effects, floating indicator badges, vertical experience timelines, and viewport-revealed skill trackers.
- 📐 **3D Depth Interactions**: Custom-dampened 3D tilt effects on project cards tracking mouse position.
- ✍️ **Blog Engine**: Pre-rendered local Markdown (`.md`) blogging platform with title search, category tabs, and tag sub-filters.
- 📝 **Web Resume Preview**: Clean, interactive web-rendered sheets displaying certifications, skills, and histories, alongside direct Word Document (`.docx`) resume downloads.
- 📬 **Validated Contacts**: Client-side contact forms with instant focus states, direct links to LinkedIn/Instagram, and a colorful success `canvas-confetti` explosion.
- 📱 **Installable PWA**: Responsive layout (mobile-first), manifest registration, and offline service worker caching support.
- 🚀 **Netlify Setup**: Redirection plugins and build options structured out of the box.

---

## Folder Structure

```
/
├── public/
│   ├── assets/
│   │   ├── images/         # Photos (1000493349.webp, etc.)
│   │   └── documents/      # Resume (PremchandReddy-G-Resume-May-2026.docx)
│   ├── favicon.ico
│   ├── manifest.json       # PWA Manifest
│   └── sw.js               # Service Worker for offline support
├── src/
│   ├── app/
│   │   ├── layout.tsx      # Main layout (Google Fonts, next-themes, PWA)
│   │   ├── page.tsx        # Portfolio HomePage (Hero, About, Timeline, Projects, Resume, Contact)
│   │   └── blog/
│   │       ├── page.tsx    # Interactive Blog Index Page
│   │       └── [slug]/
│   │           └── page.tsx # Single Blog Post View (Markdown parser)
│   ├── components/
│   │   ├── About.tsx       # Personal story & photo gallery carousel
│   │   ├── BlogList.tsx    # Client blog list filter & search handler
│   │   ├── ContactForm.tsx # Verified form & canvas-confetti trigger
│   │   ├── CustomCursor.tsx # Desktop mouse-following cursor ring
│   │   ├── FloatingActions.tsx # Scroll-to-top & quick-chat buttons
│   │   ├── Footer.tsx      # Branded footer & social channels
│   │   ├── Hero.tsx        # Typewriter role introducer & glowing header
│   │   ├── Navbar.tsx      # Sticky scrolling highlight nav & mobile menu drawer
│   │   ├── PWARegistry.tsx # Service worker loader
│   │   ├── Projects.tsx    # 3D interactive projects catalog
│   │   ├── Resume.tsx      # Interactive sheet and download trigger
│   │   ├── Skills.tsx      # Animated skill bars & Omnistudio highlights
│   │   └── ThemeProvider.tsx # client theme wrapper
│   ├── content/
│   │   └── blog/           # Local Markdown blog files (.md)
│   ├── lib/
│   │   └── blog.ts         # Server fs parser utility
│   └── globals.css         # Tailwind imports, custom animations, & scrollbars
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── netlify.toml            # Netlify builds and deployment configurations
```

---

## Local Setup Instructions

### Prerequisites
Make sure you have [Node.js (v18.0.0 or higher)](https://nodejs.org/) installed.

### 1. Clone the project or navigate to the workspace
```bash
cd "Personal Portfolio Website"
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## Deployment Guide (Netlify)

This project has been pre-configured with `netlify.toml` for simple deployment.

### Option A: Via GitHub (Recommended)
1. Push this codebase to a public or private GitHub repository.
2. Log in to [Netlify](https://www.netlify.com/).
3. Click **Add new site** > **Import an existing project**.
4. Choose **GitHub** and authorize your account.
5. Select your portfolio repository.
6. Netlify will auto-detect the configuration settings:
   - **Build Command**: `npm run build`
   - **Publish Directory**: `.next`
   - **Plugins**: `@netlify/plugin-nextjs` (will load automatically)
7. Click **Deploy Site**.

### Option B: Netlify CLI (Manual Upload)
If you wish to deploy directly from your local terminal:
1. Install Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```
2. Build the project locally:
   ```bash
   npm run build
   ```
3. Initialize deploy:
   ```bash
   netlify deploy --prod
   ```

---

## Additional Customization Tips

- **Update Profile Pictures**: The main profile photos are fetched from `public/assets/images/`. You can swap `1000493349.webp`, `1000522793.png`, `1000525244.jpg`, `1000493429.jpg`, and `1000493753.jpg` with updated versions of your choice.
- **Add New Blog Posts**: To publish a new post, simply create a new `.md` file inside `src/content/blog/` following this frontmatter format:
  ```markdown
  ---
  title: "Your Article Title"
  date: "YYYY-MM-DD"
  category: "LWC Deep Dive" (or Salesforce Development, Personal Growth, Learning Journey)
  tags: ["Tag1", "Tag2"]
  summary: "Brief summary paragraph..."
  ---
  Your Markdown content here...
  ```
