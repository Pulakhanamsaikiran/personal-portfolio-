"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Layers } from "lucide-react";
import { GithubIcon } from "@/components/SocialIcons";
import {
  CssIcon,
  GsapIcon,
  HtmlIcon,
  JsIcon,
  MongoIcon,
  NextJsIcon,
  NodeIcon,
  PromptIcon,
  ReactIcon,
  TailwindIcon,
  ThreeIcon,
} from "@/components/TechIcons";

gsap.registerPlugin(ScrollTrigger);

const ROW_ONE_SKILLS = [
  { name: "Next.js", tag: "Framework", Icon: NextJsIcon, glow: "hover:border-white/35" },
  { name: "React.js", tag: "UI Library", Icon: ReactIcon, glow: "hover:border-cyan-400/50" },
  { name: "MongoDB", tag: "Database", Icon: MongoIcon, glow: "hover:border-emerald-400/50" },
  { name: "JavaScript", tag: "Core Language", Icon: JsIcon, glow: "hover:border-yellow-400/50" },
  { name: "HTML5", tag: "Markup", Icon: HtmlIcon, glow: "hover:border-orange-400/50" },
  { name: "CSS3", tag: "Styling", Icon: CssIcon, glow: "hover:border-sky-400/50" },
];

const ROW_TWO_SKILLS = [
  { name: "GitHub", tag: "Version Control", Icon: GithubIcon, glow: "hover:border-violet-400/50" },
  { name: "Prompt Engineering", tag: "AI Workflows", Icon: PromptIcon, glow: "hover:border-fuchsia-400/50" },
  { name: "Tailwind CSS", tag: "Design System", Icon: TailwindIcon, glow: "hover:border-cyan-400/50" },
  { name: "Node.js", tag: "Backend Runtime", Icon: NodeIcon, glow: "hover:border-emerald-400/50" },
  { name: "GSAP", tag: "Motion", Icon: GsapIcon, glow: "hover:border-green-400/50" },
  { name: "Three.js", tag: "3D WebGL", Icon: ThreeIcon, glow: "hover:border-violet-400/50" },
];

function SkillMarqueeBox({ skill }) {
  const { Icon } = skill;
  return (
    <div
      className={`group flex items-center gap-3.5 rounded-2xl glass-card px-5 py-3.5 min-w-[205px] border border-white/10 ${skill.glow} transition-all duration-300 hover:-translate-y-0.5`}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 border border-white/10 group-hover:scale-110 transition-transform">
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="font-display text-sm font-semibold text-white leading-tight">
          {skill.name}
        </div>
        <div className="font-mono text-[11px] text-zinc-400 mt-0.5">
          {skill.tag}
        </div>
      </div>
    </div>
  );
}

export default function Skills() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".skills-reveal", {
        y: 35,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-4 sm:px-6 overflow-hidden"
    >
      <div className="mx-auto max-w-6xl">
        <div className="skills-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-violet-400 mb-3">
              <Layers className="w-3.5 h-3.5" />
              <span>02 // Core Tech Stack</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Technologies &amp;{" "}
              <span className="text-gradient">Capabilities.</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md">
            Production-tested stack across full-stack JavaScript, modern
            databases, AI prompt engineering, and interactive UI motion.
          </p>
        </div>

        {/* Dual Infinite Marquee */}
        <div className="skills-reveal marquee-wrapper space-y-5 marquee-mask py-2">
          {/* Row 1 -> Left */}
          <div className="overflow-hidden">
            <div className="animate-marquee-left gap-4">
              {[...ROW_ONE_SKILLS, ...ROW_ONE_SKILLS].map((skill, idx) => (
                <SkillMarqueeBox key={`r1-${idx}-${skill.name}`} skill={skill} />
              ))}
            </div>
          </div>

          {/* Row 2 -> Right */}
          <div className="overflow-hidden">
            <div className="animate-marquee-right gap-4">
              {[...ROW_TWO_SKILLS, ...ROW_TWO_SKILLS].map((skill, idx) => (
                <SkillMarqueeBox key={`r2-${idx}-${skill.name}`} skill={skill} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
