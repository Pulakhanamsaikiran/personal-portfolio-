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
  { name: "RESTful APIs", category: "API Architecture" },
  { name: "CRUD Operations", category: "Database Ops" },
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

  const restCrudMigrated = await settingsCol.findOne({
    key: "skills_rest_crud_added",
  });
  if (!restCrudMigrated) {
    const now = new Date();
    const extraSkills = [
      { name: "RESTful APIs", category: "API Architecture" },
      { name: "CRUD Operations", category: "Database Ops" },
    ];
    for (const sk of extraSkills) {
      const exists = await itemsCol.findOne({
        section: "skills",
        name: sk.name,
      });
      if (!exists) {
        const count = await itemsCol.countDocuments({ section: "skills" });
        await itemsCol.insertOne({
          section: "skills",
          order: count + 1,
          name: sk.name,
          category: sk.category,
          createdAt: now,
          updatedAt: now,
        });
      }
    }
    await settingsCol.insertOne({
      key: "skills_rest_crud_added",
      done: true,
      createdAt: now,
    });
  }

  const profileSetting = await settingsCol.findOne({ key: "profile" });
  if (!profileSetting) {
    await settingsCol.insertOne({
      key: "profile",
      fullName: PERSONAL_INFO.fullName,
      role: PERSONAL_INFO.role,
      heroTitle: "Node.js & Full-Stack Developer",
      portraitLabel: "Software Developer",
      profileImage: PERSONAL_INFO.profileImage,
      tagline: PERSONAL_INFO.tagline,
      availability: PERSONAL_INFO.availability,
      aboutHeading: "Building reliable web systems.",
      stats: PERSONAL_INFO.stats,
      codeFileName: "pulakhanam.saikiran.js",
      codeStack: ["Next.js", "Three.js", "GSAP"],
      openToWork: true,
      codeFooterLeft: "JavaScript / JSX",
      codeFooterRight: "● Ready to Collaborate",
      skillsLabel: "Tech Stack",
      skillsHeading: "Tools & Technologies.",
      skillsSubtitle:
        "Core languages, frameworks, and tools I use in day-to-day development.",
      projectsLabel: "Selected Work",
      projectsHeading: "Projects.",
      experienceLabel: "Experience & Education",
      experienceHeading: "Work & Education.",
      experienceSubtitle:
        "Currently working as a Node.js Developer at Colourmoon after graduating in B.Tech EEE in 2025.",
      certificationsLabel: "Certifications",
      certificationsHeading: "Licenses & Certifications.",
      resumeLabel: "Resume",
      resumeHeading: "Curriculum Vitae.",
      resumeSubtitle:
        "View my resume covering my Node.js & Full-Stack experience at Colourmoon, B.Tech in EEE, and 10+ shipped projects.",
      resumeFile: "",
      resumeFileName: "Pulakhanam_Sai_Kiran_Resume.pdf",
      contactLabel: "Get In Touch",
      contactHeading: "Let's work together.",
      contactSubtitle:
        "Looking to discuss a role, project, or collaboration? Send a message below or reach out directly.",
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
