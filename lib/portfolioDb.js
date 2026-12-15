import { getDatabase } from "@/lib/mongodb";
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  PERSONAL_INFO,
  PROJECTS,
} from "@/data/portfolioData";

const INITIAL_SKILLS = [
  { name: "Next.js", category: "Framework" },
  { name: "React.js", category: "UI Library" },
  { name: "MongoDB", category: "Database" },
  { name: "JavaScript", category: "Core Language" },
  { name: "HTML5", category: "Markup" },
  { name: "CSS3", category: "Styling" },
  { name: "GitHub", category: "Version Control" },
  { name: "Prompt Engineering", category: "AI Workflows" },
  { name: "Tailwind CSS", category: "Design System" },
  { name: "Node.js", category: "Backend Runtime" },
  { name: "GSAP", category: "Motion" },
  { name: "Three.js", category: "3D WebGL" },
];

export async function ensureSeededContent() {
  const db = await getDatabase();
  const itemsCol = db.collection("portfolio_items");
  const settingsCol = db.collection("portfolio_settings");

  const existingCount = await itemsCol.countDocuments();
  if (existingCount === 0) {
    const now = new Date();
    const docs = [
      ...PROJECTS.map((p, idx) => ({
        section: "projects",
        order: idx + 1,
        title: p.title,
        category: p.category,
        subtitle: p.subtitle,
        description: p.description,
        projectUrl: p.projectUrl || "",
        supportTag: p.supportTag || "",
        tech: p.tech || [],
        createdAt: now,
        updatedAt: now,
      })),
      ...INITIAL_SKILLS.map((s, idx) => ({
        section: "skills",
        order: idx + 1,
        name: s.name,
        category: s.category,
        createdAt: now,
        updatedAt: now,
      })),
      ...EXPERIENCE.map((e, idx) => ({
        section: "experience",
        order: idx + 1,
        role: e.role,
        company: e.company,
        period: e.period,
        description: e.description,
        highlights: e.highlights || [],
        createdAt: now,
        updatedAt: now,
      })),
      ...EDUCATION.map((ed, idx) => ({
        section: "education",
        order: idx + 1,
        degree: ed.degree,
        subtitle: ed.subtitle,
        institution: ed.institution,
        period: ed.period,
        status: ed.status,
        createdAt: now,
        updatedAt: now,
      })),
      ...CERTIFICATIONS.map((c, idx) => ({
        section: "certifications",
        order: idx + 1,
        title: c.title,
        issuer: c.issuer,
        issued: c.issued,
        credentialUrl: c.credentialUrl || "",
        skills: c.skills || [],
        createdAt: now,
        updatedAt: now,
      })),
    ];

    if (docs.length > 0) {
      await itemsCol.insertMany(docs);
    }
  }

  const profileSetting = await settingsCol.findOne({ key: "profile" });
  if (!profileSetting) {
    await settingsCol.insertOne({
      key: "profile",
      fullName: PERSONAL_INFO.fullName,
      role: PERSONAL_INFO.role,
      heroTitle: "Full-Stack & 3D Web Builder",
      portraitLabel: "Creative Developer",
      profileImage: PERSONAL_INFO.profileImage,
      tagline: PERSONAL_INFO.tagline,
      availability: PERSONAL_INFO.availability,
      aboutHeading: "Engineering meets interactive craft.",
      stats: PERSONAL_INFO.stats,
      codeFileName: "pulakhanam.saikiran.js",
      codeStack: ["Next.js", "Three.js", "GSAP"],
      openToWork: true,
      codeFooterLeft: "JavaScript / JSX",
      codeFooterRight: "● Ready to Collaborate",
      skillsLabel: "02 // Core Tech Stack",
      skillsHeading: "Technologies & Capabilities.",
      skillsSubtitle:
        "Production-tested stack across full-stack JavaScript, modern databases, AI prompt engineering, and interactive UI motion.",
      projectsLabel: "03 // Selected Work",
      projectsHeading: "Projects.",
      experienceLabel: "04 // Experience & Education",
      experienceHeading: "Career & Education.",
      experienceSubtitle:
        "Currently building backend systems at Colourmoon, backed by a B.Tech in EEE and 10+ shipped web platforms.",
      certificationsLabel: "05 // Certifications",
      certificationsHeading: "Licenses & Certifications.",
      resumeLabel: "06 // Resume",
      resumeHeading: "Curriculum Vitae.",
      resumeSubtitle:
        "Explore or download my resume covering my Node.js & Full-Stack experience at Colourmoon, B.Tech in EEE, and 10+ shipped web platforms.",
      resumeFile: "",
      resumeFileName: "Pulakhanam_Sai_Kiran_Resume.pdf",
      contactLabel: "07 // Get In Touch",
      contactHeading: "Let's build something extraordinary.",
      contactSubtitle:
        "Have a project in mind, a full-time opportunity, or want to collaborate on Node.js, React, or Next.js? Fill out the form or reach out directly.",
      bio: PERSONAL_INFO.bio,
      email: PERSONAL_INFO.email,
      linkedinDisplay: PERSONAL_INFO.linkedinDisplay,
      linkedin: PERSONAL_INFO.linkedin,
      github: PERSONAL_INFO.github,
      updatedAt: new Date(),
    });
  }

  return { itemsCol, settingsCol };
}

export async function getPortfolioContent() {
  try {
    const { itemsCol, settingsCol } = await ensureSeededContent();
    const allItems = await itemsCol
      .find({})
      .sort({ order: 1, createdAt: 1 })
      .toArray();
    const profileDoc = await settingsCol.findOne({ key: "profile" });

    const serialize = (doc) => ({
      ...doc,
      _id: doc._id.toString(),
    });

    const items = allItems.map(serialize);
    const info = profileDoc
      ? { ...PERSONAL_INFO, ...serialize(profileDoc) }
      : PERSONAL_INFO;

    return {
      info,
      projects: items.filter((i) => i.section === "projects"),
      skills: items.filter((i) => i.section === "skills"),
      experience: items.filter((i) => i.section === "experience"),
      education: items.filter((i) => i.section === "education"),
      certifications: items.filter((i) => i.section === "certifications"),
    };
  } catch (error) {
    console.error("getPortfolioContent fallback:", error);
    return {
      info: PERSONAL_INFO,
      projects: PROJECTS,
      skills: INITIAL_SKILLS,
      experience: EXPERIENCE,
      education: EDUCATION,
      certifications: CERTIFICATIONS,
    };
  }
}
