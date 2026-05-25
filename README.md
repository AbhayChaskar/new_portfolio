# Abhay Chaskar — Cinematic Portfolio

A premium, cinematic portfolio built with **React + Vite + Tailwind CSS + Framer Motion**. Dark futuristic aesthetic with kinetic typography, aurora backgrounds, custom cursor, horizontal scroll showcase, and a contact form wired to your inbox.

---

## ⚡ Quick start

```bash
npm install
npm run dev
```

The site runs at **http://localhost:5173**.

## 📦 Build for production

```bash
npm run build
npm run preview
```

Deploy the `dist/` folder to **Vercel**, **Netlify**, **Cloudflare Pages**, or any static host.

---

## 🗂 Folder structure

```
abhay-chaskar-portfolio/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── public/
│   ├── favicon.svg
│   └── resume.pdf            ← replace with YOUR actual resume PDF
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx               ← all components live here for portability
    └── data/
        └── resume.json       ← edit any field — the UI updates instantly
```

The whole portfolio is data-driven: edit `src/data/resume.json` and every section re-renders. No JSX changes needed for content updates.

---

## ✏️ Customizing

### 1. Update your resume content
Open `src/data/resume.json` and edit `personal`, `experience`, `projects`, `skills`, `tools`, etc. The site reads from this file at runtime.

### 2. Replace the resume PDF
Drop your real PDF at `public/resume.pdf` (keep the filename). The navbar "Resume" button downloads it as `Abhay_Chaskar_Resume.pdf`.

### 3. Wire up the contact form (so emails actually reach your inbox)

The contact form has **two modes**:

**Mode A — Mailto fallback (works out of the box):**
Clicking "Send message" opens the visitor's mail app pre-filled to `abhayrc.521@gmail.com`. They hit send → you receive the mail. No backend needed.

**Mode B — Real form submission via Formspree (recommended):**

1. Sign up at **https://formspree.io** (free tier: 50 submissions/month).
2. Create a new form linked to `abhayrc.521@gmail.com`.
3. Copy your form endpoint (looks like `https://formspree.io/f/abcd1234`).
4. In `src/App.jsx`, find this line in the `Contact` component:
   ```js
   const endpoint = "https://formspree.io/f/your-form-id";
   ```
   Replace `your-form-id` with your actual ID.

That's it — submissions now POST directly to Formspree, which forwards them to your Gmail. No page redirect, smooth UX.

**Alternative free options:** [Web3Forms](https://web3forms.com), [Getform](https://getform.io), [Netlify Forms](https://www.netlify.com/products/forms/) (if you host on Netlify — just add `data-netlify="true"` to the `<form>`).

---

## 🎨 Design system

- **Display font:** Instrument Serif (italic + roman)
- **Mono font:** JetBrains Mono
- **Body font:** Inter
- **Palette:** Obsidian `#050507` background · Electric cyan `#22d3ee` · Fuchsia `#a855f7` · Amber accents

## 🛠 Tech stack

| Tool | Why |
|---|---|
| **React 18 + Vite** | Fast HMR, modern JSX |
| **Tailwind CSS** | Utility-first styling |
| **Framer Motion** | All scroll, hover, and reveal animations |
| **Pure CSS keyframes** | Aurora gradients, orbits, marquee, grain |

No heavy 3D libraries — the cinematic feel comes from layered motion and atmospheric backgrounds, keeping bundle size lean (~95KB gzipped).

---

## 🚀 Deploy in 60 seconds

**Vercel:**
```bash
npm i -g vercel
vercel
```

**Netlify:** drag the `dist/` folder into [app.netlify.com/drop](https://app.netlify.com/drop).

---

## 📬 Credits

© 2026 — Developed by **Abhay Chaskar**

- LinkedIn: https://www.linkedin.com/in/abhay-chaskar/
- GitHub: https://github.com/abhaychaskar
- Email: abhayrc.521@gmail.com
