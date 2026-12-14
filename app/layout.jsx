import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata = {
  title: "Pulakhanam Sai Kiran — Full-Stack Developer & Creative Technologist",
  description:
    "Personal portfolio of Pulakhanam Sai Kiran. Featuring 10+ production web projects, interactive 3D Three.js visuals, and GSAP animations.",
  keywords: [
    "Pulakhanam Sai Kiran",
    "Sai Kiran",
    "Portfolio",
    "Full-Stack Developer",
    "React",
    "Next.js",
    "Three.js",
    "GSAP",
  ],
  icons: {
    icon: "/assets/logo.png",
    shortcut: "/assets/logo.png",
    apple: "/assets/logo.png",
  },
  openGraph: {
    title: "Pulakhanam Sai Kiran — Creative Developer Portfolio",
    description:
      "Explore Pulakhanam Sai Kiran's 10+ web projects, skills, and interactive 3D web experiences.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} dark scroll-smooth`}
    >
      <body className="bg-[#050508] text-[#f4f4f6] font-sans antialiased selection:bg-violet-500/30 selection:text-violet-200 overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
