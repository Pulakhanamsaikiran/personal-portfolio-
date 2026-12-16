"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Briefcase,
  Eye,
  FileText,
  GraduationCap,
  Mail,
  ShieldCheck,
  X,
} from "lucide-react";
import { PERSONAL_INFO } from "@/data/portfolioData";

gsap.registerPlugin(ScrollTrigger);

export default function Resume({ info = PERSONAL_INFO }) {
  const sectionRef = useRef(null);
  const [viewerOpen, setViewerOpen] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".resume-reveal",
        { y: 20, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: "power2.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 92%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Block common print / save / screenshot shortcuts while resume viewer is open
  useEffect(() => {
    if (!viewerOpen) return;

    const handleKeyDown = (e) => {
      const key = e.key?.toLowerCase();
      if (
        e.key === "PrintScreen" ||
        ((e.ctrlKey || e.metaKey) && (key === "p" || key === "s" || key === "u")) ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && (key === "s" || key === "i"))
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (e.key === "Escape") {
        setViewerOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [viewerOpen]);

  const rawResumeUrl = info.resumeFile || info.resumeUrl || "";
  const hasResume = Boolean(rawResumeUrl && rawResumeUrl !== "#contact");
  const protectedPdfSrc = hasResume
    ? `${rawResumeUrl}#toolbar=0&navpanes=0&scrollbar=1`
    : "";

  return (
    <section
      id="resume"
      ref={sectionRef}
      className="relative py-8 sm:py-14 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        <div className="resume-reveal glass-card rounded-[1.5rem] sm:rounded-[2rem] p-5 sm:p-8 lg:p-11 border border-white/10 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-violet-600/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400">
                <FileText className="w-3.5 h-3.5" />
                <span>{info.resumeLabel || "06 // Resume"}</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                {(() => {
                  const heading = info.resumeHeading || "Curriculum Vitae.";
                  const words = heading.trim().split(/\s+/);
                  if (words.length <= 1) {
                    return <span className="text-gradient">{heading}</span>;
                  }
                  const lead = words.slice(0, -1).join(" ");
                  const tail = words[words.length - 1];
                  return (
                    <>
                      {lead} <span className="text-gradient">{tail}</span>
                    </>
                  );
                })()}
              </h2>

              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                {info.resumeSubtitle ||
                  "View my resume covering my Node.js & Full-Stack experience at Colourmoon, B.Tech in EEE, and 10+ shipped web platforms."}
              </p>

              {/* Quick Resume Highlights */}
              <div className="flex flex-wrap gap-3 pt-1 text-xs text-zinc-300">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-3 py-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-violet-400" />
                  <span>{info.role || PERSONAL_INFO.role}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-3 py-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
                  <span>B.Tech EEE (2025)</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-3 py-1.5">
                  <Mail className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{info.email || PERSONAL_INFO.email}</span>
                </span>
              </div>
            </div>

            {/* View-Only Action Button (No Download) */}
            <div className="flex items-center shrink-0">
              {hasResume ? (
                <button
                  type="button"
                  onClick={() => setViewerOpen(true)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 hover:shadow-violet-500/45 hover:scale-[1.02] transition-all cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Resume</span>
                </button>
              ) : (
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 hover:shadow-violet-500/45 hover:scale-[1.02] transition-all"
                >
                  <FileText className="w-4 h-4" />
                  <span>Request Resume</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Protected View-Only Resume Modal */}
      {viewerOpen && hasResume && (
        <div
          onContextMenu={(e) => e.preventDefault()}
          className="no-print-resume fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none"
        >
          <div className="relative w-full max-w-4xl h-[86vh] rounded-3xl bg-[#0c0c14] border border-white/15 shadow-2xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    {info.fullName || PERSONAL_INFO.fullName} — Resume
                  </h3>
                  <p className="text-[11px] font-mono text-zinc-400">
                    Protected View-Only Mode · Download &amp; Print Disabled
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewerOpen(false)}
                aria-label="Close Resume Viewer"
                className="p-2 rounded-xl bg-white/5 text-zinc-300 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* PDF / Document Embed with Watermark & Context-Menu Shield */}
            <div
              onContextMenu={(e) => e.preventDefault()}
              className="relative flex-1 bg-zinc-950 overflow-hidden"
            >
              <iframe
                src={protectedPdfSrc}
                title="Resume View Only"
                className="w-full h-full border-0"
              />

              {/* Subtle Diagonal View-Only Watermark */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-15"
              >
                <span className="font-display text-3xl sm:text-5xl font-bold tracking-widest text-white -rotate-24 whitespace-nowrap">
                  {info.fullName || PERSONAL_INFO.fullName} · VIEW ONLY
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
