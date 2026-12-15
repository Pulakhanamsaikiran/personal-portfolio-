"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowDown, ArrowUpRight, Mail, Sparkles } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/SocialIcons";
import { PERSONAL_INFO } from "@/data/portfolioData";

export default function Hero({ info = PERSONAL_INFO, projectCount = 10 }) {
  const heroRef = useRef(null);
  const portraitRef = useRef(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        ".hero-badge",
        { y: 16, opacity: 0.25 },
        { y: 0, opacity: 1, duration: 0.45, clearProps: "opacity,transform" }
      )
        .fromTo(
          ".hero-title-line",
          { y: 40, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            clearProps: "opacity,transform",
          },
          "-=0.25"
        )
        .fromTo(
          ".hero-sub",
          { y: 18, opacity: 0.25 },
          { y: 0, opacity: 1, duration: 0.5, clearProps: "opacity,transform" },
          "-=0.35"
        )
        .fromTo(
          ".hero-cta",
          { y: 14, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.08,
            clearProps: "opacity,transform",
          },
          "-=0.3"
        )
        .fromTo(
          ".hero-portrait-wrap",
          { scale: 0.94, opacity: 0.25, y: 20 },
          {
            scale: 1,
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            clearProps: "opacity,transform",
          },
          "-=0.5"
        )
        .fromTo(
          ".hero-scroll",
          { opacity: 0.25, y: -8 },
          { opacity: 1, y: 0, duration: 0.45, clearProps: "opacity,transform" },
          "-=0.2"
        );
      gsap.to(".hero-left-aura-1", {
        x: 35,
        y: -25,
        scale: 1.15,
        duration: 4.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".hero-left-aura-2", {
        x: -25,
        y: 30,
        scale: 0.9,
        duration: 5.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".hero-left-ring", {
        rotation: 360,
        duration: 28,
        repeat: -1,
        ease: "none",
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handlePortraitMove = (e) => {
    const el = portraitRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: -(y - 0.5) * 16,
      rotateY: (x - 0.5) * 16,
      glareX: x * 100,
      glareY: y * 100,
    });
  };

  const handlePortraitLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  };

  const nameParts = (info.fullName || PERSONAL_INFO.fullName).trim().split(/\s+/);
  const firstLineName = nameParts[0] || "Pulakhanam";
  const secondLineName =
    nameParts.length > 1 ? `${nameParts.slice(1).join(" ")}.` : "";

  return (
    <section
      ref={heroRef}
      className="relative lg:min-h-[88vh] flex items-center pt-20 pb-8 sm:pt-24 sm:pb-12 px-4 sm:px-6 overflow-hidden"
    >
      {/* Left-side GSAP Animated Ambient Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-3/5 overflow-hidden"
      >
        <div className="hero-left-aura-1 absolute top-20 -left-24 w-[420px] h-[420px] rounded-full bg-violet-600/20 blur-[110px]" />
        <div className="hero-left-aura-2 absolute bottom-16 left-16 w-[340px] h-[340px] rounded-full bg-cyan-500/15 blur-[100px]" />
        <div className="hero-left-ring absolute top-28 left-6 sm:left-16 w-[360px] h-[360px] rounded-full border border-dashed border-violet-500/15" />
      </div>

      <div className="mx-auto max-w-6xl w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column — Editorial Intro */}
          <div className="lg:col-span-7">
            {/* Status Pill */}
            <div className="hero-badge inline-flex items-center gap-2.5 rounded-full glass-card px-4 py-1.5 text-xs sm:text-sm text-zinc-300 mb-5 sm:mb-7">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span>{info.availability}</span>
            </div>

            {/* Headline */}
            <h1 className="font-display text-4xl sm:text-6xl xl:text-[4.25rem] font-bold tracking-tight leading-[1.05] mb-6">
              <span className="block overflow-hidden">
                <span className="hero-title-line block text-white">
                  {firstLineName}
                </span>
              </span>
              {secondLineName && (
                <span className="block overflow-hidden">
                  <span className="hero-title-line block text-gradient">
                    {secondLineName}
                  </span>
                </span>
              )}
              <span className="block overflow-hidden">
                <span className="hero-title-line block text-zinc-200 text-2xl sm:text-4xl xl:text-5xl mt-2 font-semibold">
                  {info.heroTitle || "Full-Stack & 3D Web Builder"}
                </span>
              </span>
            </h1>

            {/* Subtitle */}
            <p className="hero-sub text-base sm:text-lg text-zinc-400 max-w-xl leading-relaxed mb-6 sm:mb-9">
              {info.tagline}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-6 sm:mb-10">
              <a
                href="#projects"
                className="hero-cta group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg shadow-violet-600/25 hover:shadow-violet-500/45 hover:scale-[1.02] transition-all"
              >
                Explore {projectCount} Projects
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>

              <a
                href={info.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-cta inline-flex items-center gap-2 rounded-2xl glass-card px-6 py-3.5 text-sm sm:text-base font-medium text-zinc-200 hover:text-white hover:border-white/25 transition-all"
              >
                <LinkedinIcon className="w-4 h-4 text-cyan-400" />
                {info.linkedinDisplay}
              </a>
            </div>

            {/* Quick Social Strip */}
            <div className="hero-cta flex flex-wrap items-center gap-4 sm:gap-5 text-sm text-zinc-400">
              <a
                href={info.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <GithubIcon className="w-4 h-4 text-violet-400" />
                <span>GitHub</span>
              </a>
              <span className="text-zinc-700">/</span>
              <a
                href={info.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <LinkedinIcon className="w-4 h-4 text-cyan-400" />
                <span>LinkedIn</span>
              </a>
              <span className="text-zinc-700">/</span>
              <a
                href={`mailto:${info.email}`}
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-emerald-400" />
                <span>{info.email}</span>
              </a>
            </div>
          </div>

          {/* Right Column — 3D Holographic Portrait Card */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end hero-portrait-wrap perspective-1000">
            <div
              ref={portraitRef}
              onMouseMove={handlePortraitMove}
              onMouseLeave={handlePortraitLeave}
              style={{
                transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                transition: "transform 0.18s ease-out",
              }}
              className="relative w-full max-w-[360px] sm:max-w-[390px]"
            >
              {/* Outer Ambient Halo */}
              <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-violet-600/35 via-cyan-500/20 to-fuchsia-500/30 blur-2xl opacity-75 pointer-events-none" />

              {/* Glass Portrait Frame */}
              <div className="relative glass-card rounded-[2rem] p-3 border border-white/15 shadow-2xl overflow-hidden">
                {/* Interactive Glare */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
                  style={{
                    background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.14), transparent 55%)`,
                  }}
                />

                {/* Image Container */}
                <div className="relative aspect-[4/5] w-full rounded-[1.5rem] overflow-hidden bg-gradient-to-b from-zinc-900 to-black">
                  <Image
                    src={info.profileImage || PERSONAL_INFO.profileImage}
                    alt={info.fullName || PERSONAL_INFO.fullName}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 768px) 90vw, 390px"
                    className="object-cover object-top scale-[1.02]"
                  />

                  {/* Bottom Gradient Scrim */}
                  <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050508] via-[#050508]/60 to-transparent" />

                  {/* Bottom Name Tag inside Portrait */}
                  <div className="absolute bottom-4 left-4 right-4 z-10 flex items-end justify-between">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
                        {info.portraitLabel || "Creative Developer"}
                      </p>
                      <p className="font-display text-lg font-bold text-white">
                        {info.fullName}
                      </p>
                    </div>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-cyan-300">
                      <Sparkles className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <a
        href="#about"
        aria-label="Scroll to About section"
        className="hero-scroll absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
      >
        <span className="font-mono uppercase tracking-widest text-[10px]">
          Scroll
        </span>
        <ArrowDown className="w-4 h-4 animate-bounce" />
      </a>
    </section>
  );
}
