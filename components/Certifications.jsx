"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award, BadgeCheck, ExternalLink } from "lucide-react";
import { CERTIFICATIONS, PERSONAL_INFO } from "@/data/portfolioData";

gsap.registerPlugin(ScrollTrigger);

const CERT_ACCENTS = [
  "from-violet-500/30 to-cyan-500/10",
  "from-cyan-500/30 to-blue-500/10",
  "from-emerald-500/30 to-teal-500/10",
];

export default function Certifications({
  certifications = CERTIFICATIONS,
  info = PERSONAL_INFO,
}) {
  const sectionRef = useRef(null);
  const certList = certifications.length > 0 ? certifications : CERTIFICATIONS;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cert-card",
        { y: 20, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.1,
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

  return (
    <section
      id="certifications"
      ref={sectionRef}
      className="relative py-8 sm:py-14 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400 mb-3">
              <Award className="w-3.5 h-3.5" />
              <span>{info.certificationsLabel || "05 // Certifications"}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              {(() => {
                const heading =
                  info.certificationsHeading || "Licenses & Certifications.";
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
          </div>

          <a
            href={info.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start lg:self-auto rounded-full glass-card px-4 py-2 text-xs sm:text-sm text-zinc-300 hover:text-white border border-white/10 hover:border-cyan-400/40 transition-colors"
          >
            <BadgeCheck className="w-4 h-4 text-cyan-400" />
            <span>View All on LinkedIn ({info.linkedinDisplay})</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {certList.map((cert, idx) => {
            const accent = cert.accent || CERT_ACCENTS[idx % CERT_ACCENTS.length];
            return (
              <article
                key={cert._id || cert.id || cert.title}
                className="cert-card group glass-card rounded-3xl p-6 sm:p-7 border border-white/10 hover:border-violet-400/45 transition-colors relative overflow-hidden flex flex-col justify-between"
              >
                <div
                  className={`absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${accent} opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none`}
                />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-cyan-400">
                    <Award className="w-5 h-5" />
                  </span>
                  <span className="font-mono text-xs text-zinc-300 bg-white/5 px-3 py-1 rounded-full border border-white/10">
                    {cert.issued}
                  </span>
                </div>

                <h3 className="font-display text-lg sm:text-xl font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                  {cert.title}
                </h3>
                <p className="text-xs sm:text-sm text-violet-300/90 mb-5">
                  {cert.issuer}
                </p>
              </div>

              <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(cert.skills || []).map((skill) => (
                    <span
                      key={skill}
                      className="text-[11px] font-mono text-zinc-300 bg-white/5 px-2.5 py-1 rounded-md border border-white/5"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                <a
                  href={cert.credentialUrl || info.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Verify ${cert.title}`}
                  className="p-2 rounded-lg bg-white/5 text-zinc-400 hover:text-white hover:bg-white/15 transition-colors shrink-0"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
