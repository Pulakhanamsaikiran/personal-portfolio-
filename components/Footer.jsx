import Image from "next/image";
import { PERSONAL_INFO } from "@/data/portfolioData";

export default function Footer({ info = PERSONAL_INFO }) {
  return (
    <footer className="relative border-t border-white/10 py-8 px-4 sm:px-6 text-sm text-zinc-500">
      <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Image
            src={info.logoImage || PERSONAL_INFO.logoImage}
            alt={`${info.name || PERSONAL_INFO.name} Logo`}
            width={24}
            height={24}
            className="h-6 w-6 rounded-md object-contain bg-white/5 p-0.5 border border-white/10"
          />
          <p>
            © 2026{" "}
            <span className="text-zinc-300 font-medium">
              {info.name || PERSONAL_INFO.name}
            </span>
            . Crafted with Next.js, Three.js &amp; GSAP.
          </p>
        </div>
        <div className="flex items-center gap-6">
          <a
            href={info.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            GitHub
          </a>
          <a
            href={info.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            LinkedIn
          </a>
          <a href="#" className="hover:text-white transition-colors">
            Back to Top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
