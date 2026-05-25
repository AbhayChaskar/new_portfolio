import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, useScroll, useTransform, useSpring, useInView, AnimatePresence, useMotionValue, useMotionTemplate } from "framer-motion";
import resume from "./data/resume.json";

// ============================================================
//  ABHAY CHASKAR — Cinematic Portfolio
//  Aesthetic: deep cosmic obsidian + electric cyan/magenta
//  Type: Instrument Serif (display) × JetBrains Mono (mono) × Inter-fallback body
// ============================================================

const ACCENTS = {
  cyan: { from: "#22d3ee", to: "#0ea5e9", glow: "rgba(34,211,238,0.45)" },
  magenta: { from: "#f472b6", to: "#a855f7", glow: "rgba(244,114,182,0.45)" },
  violet: { from: "#a78bfa", to: "#6366f1", glow: "rgba(167,139,250,0.45)" },
  amber: { from: "#fbbf24", to: "#f97316", glow: "rgba(251,191,36,0.45)" },
};

/* ---------- Global Styles (font + base) ---------- */
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@300;400;500&family=Inter:wght@300;400;500;600&display=swap');

    * { box-sizing: border-box; }
    html, body, #root { margin: 0; padding: 0; background: #050507; color: #e7e7ea; font-family: 'Inter', system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
    body { overflow-x: hidden; }
    ::selection { background: #22d3ee; color: #050507; }

    .font-display { font-family: 'Instrument Serif', serif; font-weight: 400; letter-spacing: -0.02em; }
    .font-mono { font-family: 'JetBrains Mono', monospace; }

    /* Grain */
    .grain::before {
      content: ""; position: fixed; inset: 0; pointer-events: none; z-index: 100;
      background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.5 0'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.4'/></svg>");
      opacity: 0.07; mix-blend-mode: overlay;
    }

    /* Custom cursor */
    .cursor-dot, .cursor-ring { position: fixed; top: 0; left: 0; pointer-events: none; z-index: 9999; border-radius: 9999px; mix-blend-mode: difference; will-change: transform; }
    .cursor-dot { width: 6px; height: 6px; background: #fff; margin: -3px 0 0 -3px; }
    .cursor-ring { width: 36px; height: 36px; border: 1px solid rgba(255,255,255,0.6); margin: -18px 0 0 -18px; transition: width .3s cubic-bezier(0.22, 1, 0.36, 1), height .3s cubic-bezier(0.22, 1, 0.36, 1), margin .3s cubic-bezier(0.22, 1, 0.36, 1), border-color .3s ease; }
    .cursor-ring.hover { width: 64px; height: 64px; margin: -32px 0 0 -32px; border-color: #22d3ee; }
    @media (hover: none) { .cursor-dot, .cursor-ring { display: none; } }

    /* Scrollbar */
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: #0a0a0f; }
    ::-webkit-scrollbar-thumb { background: linear-gradient(180deg, #22d3ee, #a855f7); border-radius: 999px; }

    /* Animated gradient text */
    @keyframes shimmer { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }
    .gradient-text {
      background: linear-gradient(90deg, #e7e7ea 0%, #22d3ee 25%, #a855f7 50%, #f472b6 75%, #e7e7ea 100%);
      background-size: 200% auto;
      -webkit-background-clip: text; background-clip: text; color: transparent;
      animation: shimmer 8s linear infinite;
    }

    @keyframes pulse-glow {
      0%, 100% { opacity: 0.4; transform: scale(1); }
      50% { opacity: 0.7; transform: scale(1.05); }
    }
    .pulse-glow { animation: pulse-glow 4s ease-in-out infinite; }

    @keyframes float-y { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
    .float { animation: float-y 6s ease-in-out infinite; }

    @keyframes orbit { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .orbit { animation: orbit 30s linear infinite; }
    .orbit-rev { animation: orbit 40s linear infinite reverse; }

    /* Marquee */
    @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    .marquee-track { animation: marquee 30s linear infinite; }

    /* Glass — lighter blur for smoother compositing */
    .glass { background: rgba(255,255,255,0.035); backdrop-filter: blur(12px) saturate(140%); -webkit-backdrop-filter: blur(12px) saturate(140%); border: 1px solid rgba(255,255,255,0.08); }
    .glass-strong { background: rgba(255,255,255,0.055); backdrop-filter: blur(16px) saturate(150%); -webkit-backdrop-filter: blur(16px) saturate(150%); border: 1px solid rgba(255,255,255,0.1); }

    /* Noise overlay for sections */
    .noise { position: relative; }
    .noise::after { content: ""; position: absolute; inset: 0; pointer-events: none; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.2'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.4'/></svg>"); opacity: 0.04; mix-blend-mode: overlay; }

    /* Magnetic button base */
    .magnetic { transition: transform 0.3s cubic-bezier(0.23, 1, 0.32, 1); }

    /* Hide scrollbar on horizontal scroll */
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { scrollbar-width: none; }

    /* Aurora background */
    @keyframes aurora1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(60px,-40px) scale(1.15); } }
    @keyframes aurora2 { 0%,100% { transform: translate(0,0) scale(1.1); } 50% { transform: translate(-50px,40px) scale(0.95); } }
    @keyframes aurora3 { 0%,100% { transform: translate(0,0) scale(0.95); } 50% { transform: translate(40px,50px) scale(1.2); } }
    .aurora-1 { animation: aurora1 18s ease-in-out infinite; }
    .aurora-2 { animation: aurora2 22s ease-in-out infinite; }
    .aurora-3 { animation: aurora3 26s ease-in-out infinite; }

    /* Loader bar */
    @keyframes loadbar { 0% { width: 0; } 100% { width: 100%; } }
  `}</style>
);

/* ---------- Custom Cursor ---------- */
const CustomCursor = () => {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const dotX = useSpring(cursorX, { stiffness: 800, damping: 38, mass: 0.25 });
  const dotY = useSpring(cursorY, { stiffness: 800, damping: 38, mass: 0.25 });
  const ringX = useSpring(cursorX, { stiffness: 180, damping: 22, mass: 0.6 });
  const ringY = useSpring(cursorY, { stiffness: 180, damping: 22, mass: 0.6 });
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const move = (e) => { cursorX.set(e.clientX); cursorY.set(e.clientY); };
    const over = (e) => {
      const t = e.target;
      setHovering(!!(t.closest && t.closest('a, button, [data-cursor="hover"]')));
    };
    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mouseover", over, { passive: true });
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
    };
  }, [cursorX, cursorY]);

  const dotTransform = useMotionTemplate`translate3d(${dotX}px, ${dotY}px, 0)`;
  const ringTransform = useMotionTemplate`translate3d(${ringX}px, ${ringY}px, 0)`;

  return (
    <>
      <motion.div className="cursor-dot" style={{ transform: dotTransform }} />
      <motion.div className={`cursor-ring ${hovering ? "hover" : ""}`} style={{ transform: ringTransform }} />
    </>
  );
};

/* ---------- Scroll progress ---------- */
const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const w = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return (
    <motion.div
      style={{ scaleX: w, transformOrigin: "0%" }}
      className="fixed top-0 left-0 right-0 h-[2px] z-[200] bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-300"
    />
  );
};

/* ---------- Aurora background ---------- */
const AuroraBackground = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-[#050507]" />
    <div className="absolute -top-32 -left-32 w-[60vw] h-[60vw] rounded-full aurora-1" style={{ background: "radial-gradient(circle, rgba(34,211,238,0.18), transparent 60%)", filter: "blur(60px)" }} />
    <div className="absolute top-1/3 -right-32 w-[55vw] h-[55vw] rounded-full aurora-2" style={{ background: "radial-gradient(circle, rgba(168,85,247,0.18), transparent 60%)", filter: "blur(70px)" }} />
    <div className="absolute -bottom-32 left-1/4 w-[50vw] h-[50vw] rounded-full aurora-3" style={{ background: "radial-gradient(circle, rgba(244,114,182,0.12), transparent 60%)", filter: "blur(80px)" }} />
    {/* grid */}
    <div className="absolute inset-0 opacity-[0.06]" style={{
      backgroundImage: "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
      backgroundSize: "60px 60px",
      maskImage: "radial-gradient(ellipse at center, black 30%, transparent 80%)",
    }} />
  </div>
);

/* ---------- Loader ---------- */
const Loader = ({ onDone }) => {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const t = setInterval(() => {
      setProgress((p) => {
        const next = p + Math.random() * 14 + 4;
        if (next >= 100) { clearInterval(t); setTimeout(onDone, 400); return 100; }
        return next;
      });
    }, 110);
    return () => clearInterval(t);
  }, [onDone]);

  return (
    <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.6 } }} className="fixed inset-0 z-[300] bg-[#050507] flex flex-col items-center justify-center">
      <div className="font-mono text-xs tracking-[0.4em] text-white/40 mb-8">INITIALIZING SYSTEM</div>
      <div className="font-display text-6xl md:text-8xl gradient-text mb-10">ABHAY</div>
      <div className="w-72 md:w-96 h-[2px] bg-white/10 overflow-hidden rounded-full">
        <motion.div className="h-full bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-300" style={{ width: `${progress}%` }} />
      </div>
      <div className="font-mono text-xs text-white/40 mt-4 tabular-nums">{Math.floor(progress).toString().padStart(3, "0")} %</div>
    </motion.div>
  );
};

/* ---------- Navbar ---------- */
const Navbar = ({ onContact }) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { label: "Work", href: "#work" },
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Experience", href: "#experience" },
    { label: "Contact", href: "#contact" },
  ];

  const handleDownload = () => {
    // Sample resume — replace with your real PDF later
    const link = document.createElement("a");
    link.href = "/resume.pdf";
    link.download = "Abhay_Chaskar_Resume.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <motion.nav
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? "py-3" : "py-5"}`}
      >
        <div className={`mx-auto max-w-7xl px-5 md:px-8 flex items-center justify-between transition-all duration-500 ${scrolled ? "glass-strong rounded-2xl mx-4 md:mx-8 px-5 py-3" : ""}`}>
          <a href="#top" className="flex items-center gap-2 group">
            <div className="relative w-8 h-8">
              <div className="absolute inset-0 rounded-md bg-gradient-to-br from-cyan-400 to-fuchsia-500 opacity-90 group-hover:rotate-180 transition-transform duration-700" />
              <div className="absolute inset-[2px] rounded-[5px] bg-[#050507] flex items-center justify-center font-display text-lg">A</div>
            </div>
            <span className="font-mono text-[11px] tracking-[0.3em] text-white/60 hidden sm:block">CHASKAR.AC</span>
          </a>

          <div className="hidden md:flex items-center gap-1 glass rounded-full px-2 py-1.5">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="px-4 py-1.5 text-sm text-white/70 hover:text-white transition-colors rounded-full hover:bg-white/5">
                {l.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDownload}
              data-cursor="hover"
              className="relative group hidden sm:flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium overflow-hidden"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-fuchsia-500 opacity-90 group-hover:opacity-100 transition-opacity" />
              <span className="absolute inset-[1px] rounded-full bg-[#050507] group-hover:bg-transparent transition-colors duration-300" />
              <span className="relative flex items-center gap-2 text-white">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Resume
              </span>
            </button>
            <button onClick={() => setOpen(!open)} className="md:hidden glass rounded-full p-2.5">
              <div className="w-5 h-[2px] bg-white mb-1.5" />
              <div className="w-5 h-[2px] bg-white" />
            </button>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="fixed top-20 left-4 right-4 z-40 md:hidden glass-strong rounded-2xl p-4">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block px-4 py-3 text-white/70 hover:text-white border-b border-white/5 last:border-0">
                {l.label}
              </a>
            ))}
            <button onClick={handleDownload} className="w-full mt-3 px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-fuchsia-500 text-black font-medium">
              Download Resume
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

/* ---------- Hero ---------- */
const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  // mouse parallax
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  useEffect(() => {
    const onMove = (e) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      mx.set((e.clientX - cx) / cx);
      my.set((e.clientY - cy) / cy);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [mx, my]);

  const tx1 = useTransform(mx, [-1, 1], [-20, 20]);
  const ty1 = useTransform(my, [-1, 1], [-20, 20]);
  const tx2 = useTransform(mx, [-1, 1], [15, -15]);
  const ty2 = useTransform(my, [-1, 1], [15, -15]);

  return (
    <section ref={ref} id="top" className="relative min-h-screen flex items-center justify-center overflow-hidden noise">
      {/* Decorative orbits */}
      <motion.div style={{ x: tx1, y: ty1 }} className="absolute top-[15%] right-[10%] w-72 h-72 pointer-events-none">
        <div className="absolute inset-0 rounded-full border border-cyan-400/20 orbit">
          <div className="absolute -top-1.5 left-1/2 w-3 h-3 -translate-x-1/2 rounded-full bg-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.8)]" />
        </div>
        <div className="absolute inset-8 rounded-full border border-fuchsia-400/20 orbit-rev">
          <div className="absolute -top-1 left-1/2 w-2 h-2 -translate-x-1/2 rounded-full bg-fuchsia-400 shadow-[0_0_20px_rgba(244,114,182,0.8)]" />
        </div>
        <div className="absolute inset-16 rounded-full border border-white/10 orbit">
          <div className="absolute -top-1 left-1/2 w-2 h-2 -translate-x-1/2 rounded-full bg-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.8)]" />
        </div>
      </motion.div>

      <motion.div style={{ x: tx2, y: ty2 }} className="absolute bottom-[18%] left-[8%] hidden md:block pointer-events-none">
        <div className="glass rounded-2xl px-4 py-3 float">
          <div className="font-mono text-[10px] text-cyan-400 mb-1">_SYSTEM_STATUS</div>
          <div className="font-mono text-xs text-white/80">● Available for work</div>
        </div>
      </motion.div>

      <motion.div style={{ y, opacity }} className="relative z-10 max-w-6xl mx-auto px-5 md:px-8 pt-20 pb-16">
        {/* Tag */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="flex items-center justify-center gap-3 mb-8"
        >
          <div className="h-px w-12 bg-gradient-to-r from-transparent to-cyan-400/60" />
          <div className="font-mono text-[11px] tracking-[0.4em] text-white/60">PORTFOLIO / V.2026</div>
          <div className="h-px w-12 bg-gradient-to-l from-transparent to-cyan-400/60" />
        </motion.div>

        {/* Headline */}
        <h1 className="font-display text-center text-[clamp(3rem,12vw,11rem)] leading-[0.95] mb-6">
          {"Abhay".split("").map((ch, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 80, rotateX: -90 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ delay: 0.5 + i * 0.06, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block"
            >
              {ch}
            </motion.span>
          ))}
          <span className="inline-block w-4" />
          {"Chaskar".split("").map((ch, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 80, rotateX: -90 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ delay: 0.85 + i * 0.06, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block italic gradient-text"
            >
              {ch}
            </motion.span>
          ))}
        </h1>

        {/* Subtitle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          className="text-center max-w-3xl mx-auto"
        >
          <p className="text-base md:text-xl text-white/70 leading-relaxed mb-2">
            {resume.personal.tagline}
          </p>
          <p className="font-mono text-xs md:text-sm text-cyan-400/80 mt-4 tracking-wide">
            FRONTEND ENGINEER × AI AGENT ARCHITECT — 5 YEARS @ ACCENTURE · INFOSYS
          </p>
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.8 }}
          className="flex flex-wrap items-center justify-center gap-4 mt-12"
        >
          <a
            href="#work"
            data-cursor="hover"
            className="group relative inline-flex items-center gap-2 px-6 py-3.5 rounded-full overflow-hidden"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-fuchsia-500" />
            <span className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-fuchsia-500 blur-xl opacity-50 group-hover:opacity-80 transition-opacity" />
            <span className="relative text-black font-medium">View My Work</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="relative text-black group-hover:translate-x-1 transition-transform">
              <path d="M5 12h14m0 0l-6-6m6 6l-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <a
            href="#contact"
            data-cursor="hover"
            className="group relative inline-flex items-center gap-2 px-6 py-3.5 rounded-full glass hover:bg-white/[0.06] transition-colors"
          >
            <span className="text-white">Get in Touch</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </a>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.4, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <div className="font-mono text-[10px] tracking-[0.3em] text-white/40">SCROLL</div>
        <div className="w-px h-12 bg-gradient-to-b from-white/40 to-transparent" />
      </motion.div>
    </section>
  );
};

/* ---------- Marquee ---------- */
const Marquee = ({ items }) => {
  const doubled = [...items, ...items, ...items];
  return (
    <div className="relative overflow-hidden py-8 border-y border-white/5 noise">
      <div className="flex marquee-track whitespace-nowrap">
        {doubled.map((item, i) => (
          <div key={i} className="flex items-center gap-12 px-12">
            <span className="font-display text-3xl md:text-5xl text-white/30 hover:text-white transition-colors duration-500">{item}</span>
            <span className="text-fuchsia-400 text-2xl">✦</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------- Animated counter ---------- */
const Counter = ({ value, suffix = "" }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const duration = 1600;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setN(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);
  return <span ref={ref} className="tabular-nums">{n}{suffix}</span>;
};

/* ---------- Section header ---------- */
const SectionHeader = ({ kicker, title, subtitle, accent = "cyan" }) => (
  <div className="mb-16 md:mb-24">
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="flex items-center gap-3 mb-6"
    >
      <span className={`w-8 h-px bg-gradient-to-r from-transparent ${accent === "cyan" ? "to-cyan-400" : "to-fuchsia-400"}`} />
      <span className="font-mono text-[11px] tracking-[0.4em] text-white/60">{kicker}</span>
    </motion.div>
    <motion.h2
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="font-display text-5xl md:text-7xl leading-[1] mb-5 max-w-4xl"
    >
      {title}
    </motion.h2>
    {subtitle && (
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.1 }}
        className="text-white/60 text-base md:text-lg max-w-2xl"
      >
        {subtitle}
      </motion.p>
    )}
  </div>
);

/* ---------- About ---------- */
const About = () => (
  <section id="about" className="relative max-w-7xl mx-auto px-5 md:px-8 py-32 md:py-44">
    <SectionHeader kicker="01 / ABOUT" title="Engineering at the intersection of frontend craft and AI." />

    <div className="grid lg:grid-cols-12 gap-10">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="lg:col-span-7 space-y-6"
      >
        <p className="text-lg md:text-xl text-white/80 leading-relaxed">
          I'm <span className="text-white">Abhay Chaskar</span> — a frontend engineer based in {resume.personal.location}, currently at <span className="text-cyan-400">Accenture</span>. Over five years I've shipped production SPAs, packaged Electron desktop apps, and increasingly, designed <span className="italic font-display text-2xl text-fuchsia-300">autonomous AI agents</span> that quietly do the boring work in retail and supply-chain operations.
        </p>
        <p className="text-white/60 leading-relaxed">
          My favourite problems live where pixel-perfect interfaces meet LangChain pipelines and Copilot Studio orchestrations — the moments where an end user thinks "this just feels intelligent." I obsess over performance budgets, error boundaries, and whether a button should bounce 200ms or 240ms.
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-6">
          {resume.stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="glass rounded-xl p-4"
            >
              <div className="font-display text-3xl md:text-4xl gradient-text">
                <Counter value={s.value} suffix={s.suffix} />
              </div>
              <div className="text-[11px] text-white/50 mt-1">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Expertise cards */}
      <div className="lg:col-span-5 space-y-3">
        {resume.expertise.map((e, i) => (
          <motion.div
            key={e.title}
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            whileHover={{ y: -4 }}
            className="group glass rounded-2xl p-5 hover:bg-white/[0.05] transition-colors cursor-default"
            data-cursor="hover"
          >
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400/20 to-fuchsia-500/20 border border-white/10 flex items-center justify-center group-hover:rotate-12 transition-transform">
                <ExpertiseIcon name={e.icon} />
              </div>
              <div>
                <div className="font-medium text-white mb-1">{e.title}</div>
                <div className="text-sm text-white/60">{e.description}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const ExpertiseIcon = ({ name }) => {
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" };
  const cls = "text-cyan-300";
  if (name === "gauge") return <svg {...common} className={cls}><circle cx="12" cy="13" r="8" /><path d="M12 13l4-3M12 5V3M5 13H3M19 13h2M6.3 7.3L4.9 5.9M17.7 7.3l1.4-1.4" /></svg>;
  if (name === "plug") return <svg {...common} className={cls}><path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 01-6 6 6 6 0 01-6-6V8zM12 18v4" /></svg>;
  if (name === "network") return <svg {...common} className={cls}><circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="18" r="2.5" /><circle cx="12" cy="12" r="2.5" /><path d="M7.5 7.5L10 10M16.5 7.5L14 10M7.5 16.5L10 14M16.5 16.5L14 14" /></svg>;
  if (name === "chart") return <svg {...common} className={cls}><path d="M3 3v18h18M7 14l4-4 3 3 5-6" /></svg>;
  return null;
};

/* ---------- Projects (horizontal scroll) ---------- */
const Projects = () => {
  const trackRef = useRef(null);
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-72%"]);

  return (
    <section ref={sectionRef} id="work" className="relative" style={{ height: "320vh" }}>
      <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden">
        <div className="max-w-7xl w-full mx-auto px-5 md:px-8 mb-10">
          <div className="flex items-end justify-between gap-6 flex-wrap">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="w-8 h-px bg-gradient-to-r from-transparent to-fuchsia-400" />
                <span className="font-mono text-[11px] tracking-[0.4em] text-white/60">02 / SELECTED WORK</span>
              </div>
              <h2 className="font-display text-5xl md:text-7xl leading-[1]">
                Things I've <span className="italic gradient-text">built</span>.
              </h2>
            </div>
            <div className="font-mono text-xs text-white/40 hidden md:flex items-center gap-2">
              <span>SCROLL</span>
              <span>→</span>
            </div>
          </div>
        </div>

        <motion.div ref={trackRef} style={{ x }} className="flex gap-6 pl-5 md:pl-8 will-change-transform">
          {resume.projects.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} />
          ))}
          {/* end card */}
          <div className="shrink-0 w-[80vw] md:w-[40vw] flex items-center justify-center">
            <div className="text-center">
              <div className="font-display text-3xl md:text-4xl text-white/70 mb-3">Want to see more?</div>
              <a href="#contact" data-cursor="hover" className="font-mono text-sm text-cyan-400 hover:text-white transition-colors">
                Let's talk →
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const ProjectCard = ({ project, index }) => {
  const accent = ACCENTS[project.accent] || ACCENTS.cyan;
  return (
    <motion.div
      whileHover={{ y: -10 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      data-cursor="hover"
      className="shrink-0 w-[85vw] md:w-[48vw] lg:w-[38vw] h-[72vh] rounded-3xl overflow-hidden relative group"
    >
      {/* gradient ambient */}
      <div className="absolute inset-0 opacity-50 group-hover:opacity-80 transition-opacity duration-700" style={{
        background: `radial-gradient(120% 80% at 80% 20%, ${accent.glow}, transparent 60%)`,
      }} />
      <div className="absolute inset-0 glass-strong rounded-3xl" />

      <div className="relative z-10 h-full flex flex-col p-7 md:p-9">
        <div className="flex items-center justify-between mb-6">
          <span className="font-mono text-[10px] tracking-[0.3em] text-white/50">
            {String(index + 1).padStart(2, "0")} / {String(resume.projects.length).padStart(2, "0")}
          </span>
          <span className="font-mono text-[10px] tracking-[0.3em] text-white/50">{project.year}</span>
        </div>

        {/* Visual area — animated abstract */}
        <div className="flex-1 rounded-2xl border border-white/10 overflow-hidden relative mb-6" style={{ background: `linear-gradient(135deg, ${accent.from}15, ${accent.to}25)` }}>
          <ProjectVisual accent={accent} index={index} />
          <div className="absolute bottom-3 left-3 font-mono text-[10px] text-white/60 px-2 py-1 rounded bg-black/40 backdrop-blur">
            {project.category}
          </div>
        </div>

        <div>
          <h3 className="font-display text-2xl md:text-3xl mb-2 group-hover:translate-x-1 transition-transform">{project.title}</h3>
          <p className="text-sm text-white/60 mb-4 line-clamp-2">{project.description}</p>
          <div className="flex flex-wrap gap-1.5">
            {project.stack.map((s) => (
              <span key={s} className="font-mono text-[10px] px-2 py-1 rounded-md bg-white/5 border border-white/10 text-white/70">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const ProjectVisual = ({ accent, index }) => {
  // Procedural visual per project — keeps it lively without external assets
  const seed = index;
  return (
    <svg viewBox="0 0 400 300" className="w-full h-full">
      <defs>
        <linearGradient id={`pg-${seed}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accent.from} stopOpacity="0.9" />
          <stop offset="100%" stopColor={accent.to} stopOpacity="0.9" />
        </linearGradient>
        <filter id={`blur-${seed}`}><feGaussianBlur stdDeviation="8" /></filter>
      </defs>
      {/* concentric */}
      {[0,1,2,3,4].map((i) => (
        <circle key={i} cx={200 + Math.sin(seed) * 30} cy={150} r={30 + i * 28} fill="none" stroke={`url(#pg-${seed})`} strokeWidth="1" opacity={0.6 - i * 0.1} />
      ))}
      <circle cx={200 + Math.sin(seed) * 30} cy={150} r={20} fill={`url(#pg-${seed})`} filter={`url(#blur-${seed})`} opacity="0.8" />
      {/* dots */}
      {Array.from({ length: 20 }).map((_, i) => {
        const a = (i / 20) * Math.PI * 2 + seed;
        const r = 110;
        return <circle key={i} cx={200 + Math.cos(a) * r} cy={150 + Math.sin(a) * r} r="1.5" fill="white" opacity="0.6" />;
      })}
      {/* lines */}
      <line x1="0" y1="60" x2="400" y2="60" stroke="white" strokeOpacity="0.05" />
      <line x1="0" y1="240" x2="400" y2="240" stroke="white" strokeOpacity="0.05" />
    </svg>
  );
};

/* ---------- Skills ---------- */
const Skills = () => {
  const grouped = useMemo(() => {
    const map = {};
    resume.skills.forEach((s) => {
      if (!map[s.category]) map[s.category] = [];
      map[s.category].push(s);
    });
    return map;
  }, []);

  return (
    <section id="skills" className="relative max-w-7xl mx-auto px-5 md:px-8 py-32 md:py-44">
      <SectionHeader
        kicker="03 / TOOLKIT"
        title="The stack I think with."
        subtitle="A toolkit refined over five years across frontend engineering, AI agents, and data."
      />

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Orbit visual */}
        <div className="lg:col-span-2 relative aspect-square max-w-md mx-auto w-full">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="absolute w-full h-full rounded-full border border-white/10 orbit" />
            <div className="absolute w-3/4 h-3/4 rounded-full border border-white/10 orbit-rev" />
            <div className="absolute w-1/2 h-1/2 rounded-full border border-white/10 orbit" />

            {/* Center */}
            <div className="relative z-10 w-24 h-24 rounded-full glass-strong flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-400/30 to-fuchsia-500/30 pulse-glow" />
              <span className="relative font-display text-3xl gradient-text">AC</span>
            </div>

            {/* Floating tool badges */}
            {["React", "Python", "OpenAI", "Next.js", "LangChain", "Azure", "SQL", "Docker"].map((t, i) => {
              const a = (i / 8) * Math.PI * 2;
              const r = 42;
              return (
                <motion.div
                  key={t}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  style={{ left: `${50 + Math.cos(a) * r}%`, top: `${50 + Math.sin(a) * r}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 glass rounded-full px-3 py-1.5 text-[10px] font-mono tracking-wider text-white/80 hover:text-white hover:scale-110 transition-transform"
                  data-cursor="hover"
                >
                  {t}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Skill bars */}
        <div className="lg:col-span-3 space-y-8">
          {Object.entries(grouped).map(([cat, list], ci) => (
            <motion.div
              key={cat}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: ci * 0.1 }}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="font-mono text-[10px] tracking-[0.3em] text-white/40 uppercase">{cat}</span>
                <span className="flex-1 h-px bg-white/5" />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {list.map((s) => (
                  <div key={s.name} className="group glass rounded-xl p-3 hover:bg-white/[0.05] transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-white/90">{s.name}</span>
                      <span className="font-mono text-[10px] text-white/40">{s.level}</span>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${s.level}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-400"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Tools strip */}
      <div className="mt-16">
        <div className="flex items-center gap-3 mb-5">
          <span className="font-mono text-[10px] tracking-[0.3em] text-white/40">TOOLS I USE DAILY</span>
          <span className="flex-1 h-px bg-white/5" />
        </div>
        <div className="flex flex-wrap gap-2">
          {resume.tools.map((t, i) => (
            <motion.span
              key={t}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.04 }}
              whileHover={{ y: -3, scale: 1.05 }}
              className="px-4 py-2 rounded-full glass text-sm text-white/80 cursor-default"
              data-cursor="hover"
            >
              {t}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ---------- Experience timeline ---------- */
const Experience = () => (
  <section id="experience" className="relative max-w-7xl mx-auto px-5 md:px-8 py-32 md:py-44">
    <SectionHeader
      kicker="04 / JOURNEY"
      title="A timeline of where I've been."
      subtitle="From training in Pune to building autonomous AI agents in Bengaluru."
    />

    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-cyan-400/50 via-fuchsia-400/30 to-transparent md:-translate-x-px" />

      {resume.experience.map((exp, i) => (
        <TimelineItem key={exp.id} exp={exp} index={i} />
      ))}

      {/* Education */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative pl-12 md:pl-0 md:grid md:grid-cols-2 md:gap-8 pt-4"
      >
        <div className="absolute left-4 md:left-1/2 top-6 w-3 h-3 rounded-full bg-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.6)] md:-translate-x-1/2" />
        <div className="md:col-start-2 md:pl-10">
          <div className="glass rounded-2xl p-5">
            <div className="font-mono text-[10px] tracking-[0.3em] text-amber-300/80 mb-2">EDUCATION · {resume.education.year}</div>
            <div className="font-display text-2xl mb-1">{resume.education.degree}</div>
            <div className="text-white/60 text-sm">{resume.education.institution} · CGPA {resume.education.cgpa}</div>
          </div>
        </div>
      </motion.div>
    </div>
  </section>
);

const TimelineItem = ({ exp, index }) => {
  const left = index % 2 === 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8 }}
      className="relative pl-12 md:pl-0 md:grid md:grid-cols-2 md:gap-8 mb-10"
    >
      {/* Dot */}
      <div className="absolute left-4 md:left-1/2 top-6 w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.7)] md:-translate-x-1/2 z-10">
        {exp.current && <div className="absolute inset-0 rounded-full bg-cyan-400 animate-ping" />}
      </div>

      <div className={`${left ? "md:col-start-1 md:text-right md:pr-10" : "md:col-start-2 md:pl-10"}`}>
        <motion.div
          whileHover={{ y: -4 }}
          className="glass rounded-2xl p-6 hover:bg-white/[0.04] transition-colors"
          data-cursor="hover"
        >
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <span className="font-mono text-[10px] tracking-[0.3em] text-cyan-400/90">{exp.from} — {exp.to}</span>
            {exp.current && <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-mono text-emerald-400">CURRENT</span>}
          </div>
          <div className="font-display text-2xl md:text-3xl mb-1">{exp.role}</div>
          <div className="text-white/60 text-sm mb-4">{exp.company} · {exp.location}</div>
          <ul className={`space-y-2 text-sm text-white/70 ${left ? "md:text-right" : ""}`}>
            {exp.highlights.slice(0, 3).map((h, i) => (
              <li key={i} className="flex gap-2 leading-relaxed">
                <span className={`text-fuchsia-400 ${left ? "md:order-2" : ""}`}>—</span>
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </motion.div>
  );
};

/* ---------- Contact ---------- */
const Contact = () => {
  const [form, setForm] = useState({ name: "", surname: "", email: "", description: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const submit = (e) => {
    e.preventDefault();
    setStatus("sending");

    // Sends to your inbox via Formspree (set up: formspree.io → swap the endpoint below).
    // Until you set it up, this opens the user's mail client as a safe fallback.
    const endpoint = "https://formspree.io/f/your-form-id"; // ← replace with your Formspree endpoint
    const useFormspree = endpoint && !endpoint.includes("your-form-id");

    if (useFormspree) {
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: `${form.name} ${form.surname}`,
          email: form.email,
          message: form.description,
          _replyto: form.email,
          _subject: `Portfolio contact from ${form.name} ${form.surname}`,
        }),
      })
        .then((r) => { if (r.ok) { setStatus("sent"); setForm({ name: "", surname: "", email: "", description: "" }); } else setStatus("error"); })
        .catch(() => setStatus("error"));
    } else {
      // Mailto fallback so the message reaches abhayrc.521@gmail.com immediately
      const subject = encodeURIComponent(`Portfolio contact from ${form.name} ${form.surname}`);
      const body = encodeURIComponent(`Name: ${form.name} ${form.surname}\nEmail: ${form.email}\n\n${form.description}`);
      window.location.href = `mailto:${resume.personal.email}?subject=${subject}&body=${body}`;
      setStatus("sent");
    }
  };

  return (
    <section id="contact" className="relative max-w-7xl mx-auto px-5 md:px-8 py-32 md:py-44">
      <SectionHeader
        kicker="05 / CONTACT"
        title="Let's build something memorable."
        subtitle="I'm open to frontend, AI engineering, and full-stack opportunities. Drop a line — I read every message."
      />

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="glass rounded-2xl p-6">
            <div className="font-mono text-[10px] tracking-[0.3em] text-cyan-400 mb-2">EMAIL</div>
            <a href={`mailto:${resume.personal.email}`} className="text-xl md:text-2xl font-display hover:text-cyan-400 transition-colors break-all" data-cursor="hover">
              {resume.personal.email}
            </a>
          </div>
          <div className="glass rounded-2xl p-6">
            <div className="font-mono text-[10px] tracking-[0.3em] text-fuchsia-400 mb-2">BASED IN</div>
            <div className="text-xl md:text-2xl font-display">{resume.personal.location}</div>
          </div>
          <div className="glass rounded-2xl p-6">
            <div className="font-mono text-[10px] tracking-[0.3em] text-amber-300 mb-2">STATUS</div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xl md:text-2xl font-display">Open to new work</span>
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="lg:col-span-7 glass-strong rounded-3xl p-6 md:p-8 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="First name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
            <FormField label="Last name" value={form.surname} onChange={(v) => setForm({ ...form, surname: v })} required />
          </div>
          <FormField label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
          <FormField label="Tell me about your project" multiline value={form.description} onChange={(v) => setForm({ ...form, description: v })} required />

          <button
            type="submit"
            disabled={status === "sending"}
            data-cursor="hover"
            className="group relative w-full py-4 rounded-xl overflow-hidden disabled:opacity-50"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-300" />
            <span className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-300 blur-xl opacity-60 group-hover:opacity-90 transition-opacity" />
            <span className="relative text-black font-medium flex items-center justify-center gap-2">
              {status === "sending" ? "Sending..." : status === "sent" ? "✓ Sent — talk soon" : status === "error" ? "Something went wrong" : "Send message"}
              {status === "idle" && (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="group-hover:translate-x-1 transition-transform">
                  <path d="M5 12h14m0 0l-6-6m6 6l-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
          </button>
          <p className="text-[11px] text-white/40 leading-relaxed">
            Messages are sent directly to {resume.personal.email}. By default this uses your mail app — wire up the Formspree endpoint in <code className="text-cyan-400">App.jsx</code> for a no-redirect form.
          </p>
        </form>
      </div>
    </section>
  );
};

const FormField = ({ label, value, onChange, type = "text", multiline = false, required }) => {
  const [focused, setFocused] = useState(false);
  const active = focused || value;
  const Common = multiline ? "textarea" : "input";
  return (
    <div className="relative">
      <Common
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        required={required}
        rows={multiline ? 4 : undefined}
        className="peer w-full bg-white/5 border border-white/10 rounded-xl px-4 pt-6 pb-2 text-white outline-none focus:border-cyan-400/60 focus:bg-white/[0.07] transition-colors resize-none"
      />
      <label className={`absolute left-4 pointer-events-none transition-all ${active ? "top-1.5 text-[10px] tracking-[0.2em] text-cyan-400 uppercase" : "top-4 text-sm text-white/40"}`}>
        {label}
      </label>
      <div className={`absolute inset-0 rounded-xl pointer-events-none transition-opacity ${focused ? "opacity-100" : "opacity-0"}`} style={{ boxShadow: "0 0 0 1px rgba(34,211,238,0.4), 0 0 30px rgba(34,211,238,0.2)" }} />
    </div>
  );
};

/* ---------- Footer ---------- */
const Footer = () => (
  <footer className="relative border-t border-white/5 mt-20">
    <div className="max-w-7xl mx-auto px-5 md:px-8 py-16">
      <div className="grid md:grid-cols-12 gap-10 mb-12">
        <div className="md:col-span-7">
          <div className="font-display text-4xl md:text-6xl leading-[1] mb-4">
            Let's create the <span className="italic gradient-text">future</span>, together.
          </div>
          <a href={`mailto:${resume.personal.email}`} className="font-mono text-sm text-cyan-400 hover:text-white transition-colors" data-cursor="hover">
            {resume.personal.email} →
          </a>
        </div>
        <div className="md:col-span-5 grid grid-cols-2 gap-6">
          <div>
            <div className="font-mono text-[10px] tracking-[0.3em] text-white/40 mb-3">NAVIGATE</div>
            <ul className="space-y-2 text-sm">
              {["Work", "About", "Skills", "Experience", "Contact"].map((l) => (
                <li key={l}>
                  <a href={`#${l.toLowerCase()}`} className="text-white/70 hover:text-white transition-colors">{l}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-[0.3em] text-white/40 mb-3">ELSEWHERE</div>
            <ul className="space-y-2 text-sm">
              <li><a href={resume.personal.socials.linkedin} target="_blank" rel="noreferrer" className="text-white/70 hover:text-white transition-colors" data-cursor="hover">LinkedIn ↗</a></li>
              <li><a href={resume.personal.socials.github} target="_blank" rel="noreferrer" className="text-white/70 hover:text-white transition-colors" data-cursor="hover">GitHub ↗</a></li>
              <li><a href={resume.personal.socials.email} className="text-white/70 hover:text-white transition-colors" data-cursor="hover">Gmail ↗</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Big watermark name */}
      <div className="overflow-hidden mb-8">
        <div className="font-display text-[clamp(4rem,18vw,18rem)] leading-[0.85] text-white/[0.04] whitespace-nowrap select-none">
          ABHAY CHASKAR
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-white/40 font-mono">
        <div>© 2026 — Developed by Abhay Chaskar</div>
        <div className="flex items-center gap-4">
          <a href={resume.personal.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" data-cursor="hover" className="hover:text-white transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>
          </a>
          <a href={resume.personal.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub" data-cursor="hover" className="hover:text-white transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a12 12 0 00-3.79 23.39c.6.11.82-.26.82-.58v-2c-3.34.73-4.04-1.61-4.04-1.61-.55-1.4-1.34-1.77-1.34-1.77-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.08 1.85 2.83 1.31 3.52 1 .1-.78.42-1.31.76-1.62-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.31-.54-1.52.12-3.17 0 0 1-.32 3.3 1.23a11.4 11.4 0 016 0c2.3-1.55 3.3-1.23 3.3-1.23.66 1.65.25 2.86.12 3.17.78.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.21.7.83.58A12 12 0 0012 .5z"/></svg>
          </a>
          <a href={resume.personal.socials.email} aria-label="Email" data-cursor="hover" className="hover:text-white transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
          </a>
        </div>
      </div>
    </div>
  </footer>
);

/* ---------- Main App ---------- */
export default function App() {
  const [loading, setLoading] = useState(true);

  // smooth-scroll polyfill behavior
  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
  }, []);

  return (
    <div className="grain min-h-screen">
      <GlobalStyles />
      <AnimatePresence>{loading && <Loader onDone={() => setLoading(false)} />}</AnimatePresence>
      <CustomCursor />
      <ScrollProgress />
      <AuroraBackground />

      <Navbar />

      <main>
        <Hero />
        <Marquee items={["FRONTEND", "AI AGENTS", "REACT", "NEXT.JS", "PYTHON", "LANGCHAIN", "DATA VIZ"]} />
        <About />
        <Projects />
        <Skills />
        <Experience />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}
