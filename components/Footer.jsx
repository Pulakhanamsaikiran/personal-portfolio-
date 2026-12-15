import Image from "next/image";
import { ArrowUpRight, Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/SocialIcons";
import { PERSONAL_INFO } from "@/data/portfolioData";

const FOOTER_LINKS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Certifications", href: "#certifications" },
  { label: "Resume", href: "#resume" },
  { label: "Contact", href: "#contact" },
];

export default function Footer({ info = PERSONAL_INFO }) {
  const fullName = info.fullName || PERSONAL_INFO.fullName;
  const shortName = info.name || PERSONAL_INFO.name;
  const email = info.email || PERSONAL_INFO.email;
  const github = info.github || PERSONAL_INFO.github;
  const linkedin = info.linkedin || PERSONAL_INFO.linkedin;

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#050508]/95 backdrop-blur-xl pt-12 pb-8 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-10">
        {/* Top Premium Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand */}
          <div className="md:col-span-5 space-y-3">
            <a href="#" className="inline-flex items-center gap-3 group">
              <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 border border-white/10 overflow-hidden group-hover:border-cyan-400/40 transition-colors">
                <Image
                  src={info.logoImage || PERSONAL_INFO.logoImage}
                  alt={`${shortName} Logo`}
                  width={44}
                  height={44}
                  className="h-full w-full object-contain"
                />
              </span>
              <div>
                <p className="font-display text-lg font-bold text-white leading-tight">
                  {fullName}
                </p>
                <p className="text-xs font-mono text-cyan-400">
                  {info.role || PERSONAL_INFO.role}
                </p>
              </div>
            </a>
            <p className="text-sm text-zinc-400 max-w-sm leading-relaxed">
              {info.tagline || PERSONAL_INFO.tagline}
            </p>
          </div>

          {/* All Pages / Quick Navigation */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400 mb-4">
              Pages
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-zinc-300">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="hover:text-cyan-300 transition-colors inline-flex items-center gap-1"
                  >
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400 mb-4">
              Connect
            </h3>
            <div className="flex flex-col gap-2.5 text-sm text-zinc-300">
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <LinkedinIcon className="w-4 h-4 text-cyan-400" />
                <span>LinkedIn</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500" />
              </a>
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <GithubIcon className="w-4 h-4 text-violet-400" />
                <span>GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500" />
              </a>
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-2 hover:text-white transition-colors truncate"
              >
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="truncate">{email}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-zinc-500">
          <p>
            © 2026{" "}
            <span className="text-zinc-300 font-medium">{fullName}</span>. All
            rights reserved.
          </p>
          <p className="text-zinc-400">
            Designed &amp; Developed by{" "}
            <span className="font-display font-semibold text-gradient">
              Sai Kiran
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
