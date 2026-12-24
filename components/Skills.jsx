"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Code2, Layers } from "lucide-react";
import { GithubIcon } from "@/components/SocialIcons";
import {
  CrudIcon,
  CssIcon,
  GsapIcon,
  HtmlIcon,
  JsIcon,
  MongoIcon,
  NextJsIcon,
  NodeIcon,
  PromptIcon,
  ReactIcon,
  RestApiIcon,
  TailwindIcon,
  ThreeIcon,
} from "@/components/TechIcons";

gsap.registerPlugin(ScrollTrigger);

const ICON_MAP = {
  "next.js": { Icon: NextJsIcon, glow: "hover:border-white/35" },
  "react.js": { Icon: ReactIcon, glow: "hover:border-cyan-400/50" },
  mongodb: { Icon: MongoIcon, glow: "hover:border-emerald-400/50" },
  javascript: { Icon: JsIcon, glow: "hover:border-yellow-400/50" },
  html5: { Icon: HtmlIcon, glow: "hover:border-orange-400/50" },
  css3: { Icon: CssIcon, glow: "hover:border-sky-400/50" },
  github: { Icon: GithubIcon, glow: "hover:border-violet-400/50" },
  "prompt engineering": { Icon: PromptIcon, glow: "hover:border-fuchsia-400/50" },
  "tailwind css": { Icon: TailwindIcon, glow: "hover:border-cyan-400/50" },
  "node.js": { Icon: NodeIcon, glow: "hover:border-emerald-400/50" },
  gsap: { Icon: GsapIcon, glow: "hover:border-green-400/50" },
  "three.js": { Icon: ThreeIcon, glow: "hover:border-violet-400/50" },
  "restful apis": { Icon: RestApiIcon, glow: "hover:border-sky-400/50" },
  "crud operations": { Icon: CrudIcon, glow: "hover:border-emerald-400/50" },
};

const DEFAULT_SKILLS = [
  { name: "Next.js", category: "Framework" },
  { name: "React.js", category: "UI Library" },
  { name: "MongoDB", category: "Database" },
  { name: "JavaScript", category: "Core Language" },
  { name: "HTML5", category: "Markup" },
  { name: "CSS3", category: "Styling" },
  { name: "RESTful APIs", category: "API Architecture" },
  { name: "GitHub", category: "Version Control" },
  { name: "Prompt Engineering", category: "AI Workflows" },
  { name: "Tailwind CSS", category: "Design System" },
  { name: "Node.js", category: "Backend Runtime" },
  { name: "CRUD Operations", category: "Database Ops" },
  { name: "GSAP", category: "Motion" },
  { name: "Three.js", category: "3D WebGL" },
];

function SkillMarqueeBox({ skill }) {
  const key = (skill.name || "").trim().toLowerCase();
  const matched = ICON_MAP[key] || {
    Icon: Code2,
    glow: "hover:border-violet-400/50",
  };
  const { Icon, glow } = matched;

  return (
    <div
      className={`group flex items-center gap-4 rounded-2xl glass-card px-5 py-4 min-w-[235px] border border-white/10 ${glow} transition-all duration-300 hover:-translate-y-0.5`}
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/5 border border-white/10 group-hover:scale-110 transition-transform">
        <Icon className="w-8 h-8" />
      </div>
      <div>
        <div className="font-display text-base font-semibold text-white leading-tight">
          {skill.name}
        </div>
        <div className="font-mono text-xs text-zinc-400 mt-0.5">
          {skill.category || skill.tag}
        </div>
      </div>
    </div>
  );
}

export default function Skills({ skills = DEFAULT_SKILLS, info = {} }) {
  const sectionRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const list = skills.length > 0 ? skills : DEFAULT_SKILLS;
  const midpoint = Math.ceil(list.length / 2);
  const rowOne = list.slice(0, midpoint);
  const rowTwo = list.slice(midpoint).length > 0 ? list.slice(midpoint) : rowOne;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const el = sectionRef.current;
    let animated = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !animated) {
          animated = true;
          gsap.fromTo(
            el.querySelectorAll(".skills-reveal"),
            { y: 26, opacity: 0.3 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.14,
              ease: "power3.out",
              clearProps: "opacity,transform",
            }
          );
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative py-8 sm:py-14 px-4 sm:px-6 overflow-hidden"
    >
      <div className="mx-auto max-w-6xl">
        <div className="skills-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-violet-400 mb-3">
              <Layers className="w-3.5 h-3.5" />
              <span>{info.skillsLabel || "Tech Stack"}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              {(() => {
                const heading =
                  info.skillsHeading || "Tools & Technologies.";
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
          <p className="text-sm sm:text-base text-zinc-400 max-w-md">
            {info.skillsSubtitle ||
              "Core languages, frameworks, and tools I use in day-to-day development."}
          </p>
        </div>

        {/* Dual Infinite Marquee */}
        <div
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          onTouchCancel={() => setPaused(false)}
          className={`skills-reveal marquee-wrapper space-y-5 marquee-mask py-2 ${
            paused ? "marquee-paused" : ""
          }`}
        >
          {/* Row 1 -> Left */}
          <div className="overflow-hidden">
            <div className="animate-marquee-left gap-4">
              {[...rowOne, ...rowOne].map((skill, idx) => (
                <SkillMarqueeBox key={`r1-${idx}-${skill.name}`} skill={skill} />
              ))}
            </div>
          </div>

          {/* Row 2 -> Right */}
          <div className="overflow-hidden">
            <div className="animate-marquee-right gap-4">
              {[...rowTwo, ...rowTwo].map((skill, idx) => (
                <SkillMarqueeBox key={`r2-${idx}-${skill.name}`} skill={skill} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
