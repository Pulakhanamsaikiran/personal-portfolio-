"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Swal from "sweetalert2";
import {
  Award,
  Briefcase,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderGit2,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Layers,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Menu,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  User,
  X,
} from "lucide-react";

const SIDEBAR_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "Profile & Bio", icon: User },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "skills", label: "Skills", icon: Layers },
  { id: "experience", label: "Experience & Education", icon: Briefcase },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "resume", label: "Resume", icon: FileText },
  { id: "enquiries", label: "Enquiries", icon: Inbox },
  { id: "contact", label: "Contact Info", icon: Mail },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const mainRef = useRef(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminEmail, setAdminEmail] = useState("admin@gmail.com");

  const [content, setContent] = useState({
    profile: null,
    projects: [],
    skills: [],
    experience: [],
    education: [],
    certifications: [],
  });

  // Enquiries state & filters
  const [enquiries, setEnquiries] = useState([]);
  const [enquiryFilter, setEnquiryFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [enquirySearch, setEnquirySearch] = useState("");
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [viewEnquiry, setViewEnquiry] = useState(null);

  // Settings / Change Password state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Modal state for Add / Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" | "edit"
  const [modalSection, setModalSection] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState({});
  const [saving, setSaving] = useState(false);

  const loadEnquiries = useCallback(
    async (
      filterVal = "all",
      fromVal = "",
      toVal = "",
      searchVal = ""
    ) => {
      setLoadingEnquiries(true);
      try {
        const params = new URLSearchParams();
        params.set("filter", filterVal);
        if (filterVal === "custom") {
          if (fromVal) params.set("from", fromVal);
          if (toVal) params.set("to", toVal);
        }
        if (searchVal.trim()) {
          params.set("search", searchVal.trim());
        }
        const res = await fetch(`/api/admin/enquiries?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setEnquiries(data.enquiries || []);
        }
      } finally {
        setLoadingEnquiries(false);
      }
    },
    []
  );

  const loadContent = useCallback(async () => {
    const res = await fetch("/api/admin/content");
    if (res.ok) {
      const data = await res.json();
      setContent({
        profile: data.profile,
        projects: data.projects || [],
        skills: data.skills || [],
        experience: data.experience || [],
        education: data.education || [],
        certifications: data.certifications || [],
      });
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session")
      .then(async (res) => {
        if (!res.ok) {
          router.replace("/admin");
          return;
        }
        const data = await res.json();
        if (active) {
          setAdminEmail(data.email || "admin@gmail.com");
          await Promise.all([loadContent(), loadEnquiries("all", "", "", "")]);
          setCheckingAuth(false);
        }
      })
      .catch(() => {
        router.replace("/admin");
      });

    return () => {
      active = false;
    };
  }, [router, loadContent, loadEnquiries]);

  const handleLogout = async () => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Are you sure you want to logout?",
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No",
      confirmButtonColor: "#7c3aed",
      cancelButtonColor: "#64748b",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin");
  };

  const openAddModal = (section) => {
    setModalMode("add");
    setModalSection(section);
    setEditingId(null);

    if (section === "projects") {
      setFormState({
        title: "",
        category: "Tech & Growth",
        subtitle: "",
        description: "",
        projectUrl: "",
        supportTag: "",
        techText: "",
      });
    } else if (section === "skills") {
      setFormState({ name: "", category: "" });
    } else if (section === "experience") {
      setFormState({
        role: "",
        company: "",
        period: "",
        description: "",
        highlightsText: "",
      });
    } else if (section === "education") {
      setFormState({
        degree: "",
        subtitle: "",
        institution: "",
        period: "",
        status: "Completed",
      });
    } else if (section === "certifications") {
      setFormState({
        title: "",
        issuer: "",
        issued: "",
        credentialUrl: "",
        skillsText: "",
      });
    }
    setModalOpen(true);
  };

  const openEditModal = (section, item) => {
    setModalMode("edit");
    setModalSection(section);
    setEditingId(item?._id || null);

    if (section === "projects") {
      setFormState({
        title: item.title || "",
        category: item.category || "",
        subtitle: item.subtitle || "",
        description: item.description || "",
        projectUrl: item.projectUrl || "",
        supportTag: item.supportTag || "",
        techText: (item.tech || []).join(", "),
      });
    } else if (section === "skills") {
      setFormState({
        name: item.name || "",
        category: item.category || "",
      });
    } else if (section === "experience") {
      setFormState({
        role: item.role || "",
        company: item.company || "",
        period: item.period || "",
        description: item.description || "",
        highlightsText: (item.highlights || []).join(", "),
      });
    } else if (section === "education") {
      setFormState({
        degree: item.degree || "",
        subtitle: item.subtitle || "",
        institution: item.institution || "",
        period: item.period || "",
        status: item.status || "",
      });
    } else if (section === "certifications") {
      setFormState({
        title: item.title || "",
        issuer: item.issuer || "",
        issued: item.issued || "",
        credentialUrl: item.credentialUrl || "",
        skillsText: (item.skills || []).join(", "),
      });
    } else if (section === "profile") {
      const statsList = item?.stats || [
        { label: "Live Client & Brand Projects", value: "10+" },
        { label: "Industries Served", value: "6+" },
        { label: "Performance & Craft", value: "100%" },
      ];
      setFormState({
        fullName: item?.fullName || "",
        role: item?.role || "",
        heroTitle: item?.heroTitle || "Full-Stack & 3D Web Builder",
        portraitLabel: item?.portraitLabel || "Creative Developer",
        profileImage: item?.profileImage || "/assets/profile.png",
        tagline: item?.tagline || "",
        availability: item?.availability || "",
        aboutHeading:
          item?.aboutHeading || "Engineering meets interactive craft.",
        stat1Value: statsList[0]?.value || "10+",
        stat1Label: statsList[0]?.label || "Live Client & Brand Projects",
        stat2Value: statsList[1]?.value || "6+",
        stat2Label: statsList[1]?.label || "Industries Served",
        stat3Value: statsList[2]?.value || "100%",
        stat3Label: statsList[2]?.label || "Performance & Craft",
        codeFileName: item?.codeFileName || "pulakhanam.saikiran.js",
        codeStackText: (
          item?.codeStack || ["Next.js", "Three.js", "GSAP"]
        ).join(", "),
        openToWork: item?.openToWork !== undefined ? item.openToWork : true,
        codeFooterLeft: item?.codeFooterLeft || "JavaScript / JSX",
        codeFooterRight: item?.codeFooterRight || "● Ready to Collaborate",
        bioText: (item?.bio || []).join("\n\n"),
      });
    } else if (section === "contact") {
      setFormState({
        email: item?.email || "",
        linkedinDisplay: item?.linkedinDisplay || "",
        linkedin: item?.linkedin || "",
        github: item?.github || "",
        contactLabel: item?.contactLabel || "06 // Get In Touch",
        contactHeading:
          item?.contactHeading || "Let's build something extraordinary.",
        contactSubtitle:
          item?.contactSubtitle ||
          "Have a project in mind, a full-time opportunity, or want to collaborate on Node.js, React, or Next.js? Fill out the form or reach out directly.",
      });
    } else if (section === "resume") {
      setFormState({
        resumeLabel: item?.resumeLabel || "06 // Resume",
        resumeHeading: item?.resumeHeading || "Curriculum Vitae.",
        resumeSubtitle:
          item?.resumeSubtitle ||
          "Explore or download my resume covering my Node.js & Full-Stack experience at Colourmoon, B.Tech in EEE, and 10+ shipped web platforms.",
        resumeFile: item?.resumeFile || "",
        resumeFileName:
          item?.resumeFileName || "Pulakhanam_Sai_Kiran_Resume.pdf",
      });
    } else if (section === "headers") {
      setFormState({
        targetSection: item?.targetSection || "skills",
        label: item?.label || "",
        heading: item?.heading || "",
        subtitle: item?.subtitle || "",
      });
    }
    setModalOpen(true);
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let payloadData = {};

      if (modalSection === "projects") {
        payloadData = {
          title: formState.title,
          category: formState.category,
          subtitle: formState.subtitle,
          description: formState.description,
          projectUrl: (formState.projectUrl || "").trim(),
          supportTag: (formState.supportTag || "").trim(),
          tech: formState.techText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        };
      } else if (modalSection === "skills") {
        payloadData = {
          name: formState.name,
          category: formState.category,
        };
      } else if (modalSection === "experience") {
        payloadData = {
          role: formState.role,
          company: formState.company,
          period: formState.period,
          description: formState.description,
          highlights: formState.highlightsText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        };
      } else if (modalSection === "education") {
        payloadData = {
          degree: formState.degree,
          subtitle: formState.subtitle,
          institution: formState.institution,
          period: formState.period,
          status: formState.status,
        };
      } else if (modalSection === "certifications") {
        payloadData = {
          title: formState.title,
          issuer: formState.issuer,
          issued: formState.issued,
          credentialUrl: formState.credentialUrl,
          skills: formState.skillsText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        };
      } else if (modalSection === "profile") {
        payloadData = {
          fullName: formState.fullName,
          role: formState.role,
          heroTitle: formState.heroTitle,
          portraitLabel: formState.portraitLabel,
          profileImage: formState.profileImage,
          tagline: formState.tagline,
          availability: formState.availability,
          aboutHeading: formState.aboutHeading,
          stats: [
            { label: formState.stat1Label, value: formState.stat1Value },
            { label: formState.stat2Label, value: formState.stat2Value },
            { label: formState.stat3Label, value: formState.stat3Value },
          ],
          codeFileName: formState.codeFileName,
          codeStack: (formState.codeStackText || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          openToWork: Boolean(formState.openToWork),
          codeFooterLeft: formState.codeFooterLeft,
          codeFooterRight: formState.codeFooterRight,
          bio: formState.bioText
            .split(/\n\s*\n/)
            .map((s) => s.trim())
            .filter(Boolean),
        };
      } else if (modalSection === "contact") {
        payloadData = {
          email: formState.email,
          linkedinDisplay: formState.linkedinDisplay,
          linkedin: formState.linkedin,
          github: formState.github,
          contactLabel: formState.contactLabel,
          contactHeading: formState.contactHeading,
          contactSubtitle: formState.contactSubtitle,
        };
      } else if (modalSection === "resume") {
        payloadData = {
          resumeLabel: formState.resumeLabel,
          resumeHeading: formState.resumeHeading,
          resumeSubtitle: formState.resumeSubtitle,
          resumeFile: formState.resumeFile,
          resumeFileName: formState.resumeFileName,
        };
      } else if (modalSection === "headers") {
        const target = formState.targetSection;
        if (target === "skills") {
          payloadData = {
            skillsLabel: formState.label,
            skillsHeading: formState.heading,
            skillsSubtitle: formState.subtitle,
          };
        } else if (target === "projects") {
          payloadData = {
            projectsLabel: formState.label,
            projectsHeading: formState.heading,
          };
        } else if (target === "experience") {
          payloadData = {
            experienceLabel: formState.label,
            experienceHeading: formState.heading,
            experienceSubtitle: formState.subtitle,
          };
        } else if (target === "certifications") {
          payloadData = {
            certificationsLabel: formState.label,
            certificationsHeading: formState.heading,
          };
        }
      }

      const method = modalMode === "add" ? "POST" : "PUT";
      const res = await fetch("/api/admin/content", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: modalSection,
          id: editingId,
          data: payloadData,
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Save failed");
      }

      await loadContent();
      setModalOpen(false);

      await Swal.fire({
        icon: "success",
        title: modalMode === "add" ? "Added Successfully" : "Updated Successfully",
        confirmButtonColor: "#7c3aed",
      });
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Failed to save to database.",
        confirmButtonColor: "#7c3aed",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Are you sure you want to delete?",
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No",
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#64748b",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      const res = await fetch(`/api/admin/content?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Delete failed");
      }

      await loadContent();
      await Swal.fire({
        icon: "success",
        title: "Deleted Successfully",
        confirmButtonColor: "#7c3aed",
      });
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Failed to delete item.",
        confirmButtonColor: "#7c3aed",
      });
    }
  };

  const handleDeleteEnquiry = async (id) => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Are you sure you want to delete?",
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No",
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#64748b",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      const res = await fetch(
        `/api/admin/enquiries?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Delete failed");
      }
      await loadEnquiries(enquiryFilter, fromDate, toDate, enquirySearch);
      await Swal.fire({
        icon: "success",
        title: "Deleted Successfully",
        confirmButtonColor: "#7c3aed",
      });
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Failed to delete enquiry.",
        confirmButtonColor: "#7c3aed",
      });
    }
  };

  const handleDownloadExcel = () => {
    const headers = ["#", "Name", "Email", "Phone", "Message", "Date"];
    const escapeCsv = (val) =>
      `"${String(val ?? "").replace(/"/g, '""')}"`;

    const rows = enquiries.map((item, idx) => [
      idx + 1,
      item.name,
      item.email,
      item.phone,
      item.message,
      item.createdAt ? new Date(item.createdAt).toLocaleString() : "",
    ]);

    const csvContent =
      "\uFEFF" +
      [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `enquiries_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordForm.newPassword.length < 6) {
      await Swal.fire({
        icon: "error",
        title: "Invalid Password",
        text: "New password must be at least 6 characters.",
        confirmButtonColor: "#0f172a",
      });
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      await Swal.fire({
        icon: "error",
        title: "Mismatch",
        text: "New password and confirm password do not match.",
        confirmButtonColor: "#0f172a",
      });
      return;
    }

    setUpdatingPassword(true);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: adminEmail,
          ...passwordForm,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        await Swal.fire({
          icon: "error",
          title: "Update Failed",
          text: data.message || "Unable to update password.",
          confirmButtonColor: "#0f172a",
        });
        return;
      }

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      await Swal.fire({
        icon: "success",
        title: "Password Updated",
        text: data.message || "Your new password is saved in the database.",
        confirmButtonColor: "#0f172a",
      });
    } catch {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "Network error while updating password.",
        confirmButtonColor: "#0f172a",
      });
    } finally {
      setUpdatingPassword(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#f4f6f9] flex items-center justify-center">
        <div className="text-sm font-medium text-slate-500">
          Loading Admin Panel...
        </div>
      </div>
    );
  }

  const activeNav = SIDEBAR_ITEMS.find((item) => item.id === activeTab);
  const profile = content.profile || {};

  return (
    <div className="h-screen overflow-hidden bg-[#f4f6f9] text-slate-900 selection:bg-violet-600 selection:text-white flex">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
        />
      )}

      {/* Left Sidebar (Fixed, Non-Scrolling) */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 h-screen shrink-0 bg-[#0b0b14] text-white flex flex-col justify-between overflow-hidden transition-transform duration-200 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex-1 min-h-0 flex flex-col">
          <div className="shrink-0 px-6 py-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center">
                <Image
                  src="/assets/logo.png"
                  alt="Logo"
                  width={44}
                  height={44}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-white leading-tight">
                  Admin Panel
                </h2>
                <p className="text-xs text-slate-400 truncate max-w-[140px]">
                  {adminEmail}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              aria-label="Close Sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-4 space-y-1.5">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                    mainRef.current?.scrollTo({ top: 0 });
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? "bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-violet-600/20"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="shrink-0 p-4 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500 hover:text-white font-semibold text-sm transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Right Content Area (Scrollable) */}
      <div className="flex-1 h-screen flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="shrink-0 bg-white border-b border-slate-200 px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                {activeNav?.label}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Manage {profile.fullName || "Portfolio"} data in MongoDB
              </p>
            </div>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity shrink-0"
          >
            View Live Site
          </a>
        </header>

        {/* Main Right-Side Content */}
        <main ref={mainRef} className="flex-1 p-5 sm:p-8 overflow-y-auto">
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Total Projects
                  </p>
                  <p className="font-display text-3xl font-bold text-slate-900 mt-2">
                    {content.projects.length}
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Tech Skills
                  </p>
                  <p className="font-display text-3xl font-bold text-slate-900 mt-2">
                    {content.skills.length}
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Certifications
                  </p>
                  <p className="font-display text-3xl font-bold text-slate-900 mt-2">
                    {content.certifications.length}
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Current Company
                  </p>
                  <p className="font-display text-2xl font-bold text-violet-600 mt-2">
                    {content.experience[0]?.company || "Colourmoon"}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-6">
                <div className="h-20 w-20 rounded-2xl overflow-hidden bg-slate-900 shrink-0">
                  <Image
                    src={profile.profileImage || "/assets/profile.png"}
                    alt={profile.fullName || "Profile"}
                    width={80}
                    height={80}
                    unoptimized
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {profile.fullName}
                  </h3>
                  <p className="text-sm font-medium text-violet-600">
                    {profile.role}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    {profile.tagline}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 max-w-4xl">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div className="flex items-center gap-5">
                  <div className="h-20 w-20 rounded-2xl overflow-hidden bg-slate-900 shrink-0">
                    <Image
                      src={profile.profileImage || "/assets/profile.png"}
                      alt={profile.fullName || "Profile"}
                      width={80}
                      height={80}
                      unoptimized
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-bold text-slate-900">
                      {profile.fullName}
                    </h2>
                    <p className="text-sm font-medium text-violet-600 mt-0.5">
                      {profile.role}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {profile.availability}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openEditModal("profile", profile)}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                  <span>Edit Profile</span>
                </button>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-700">
                  About Bio
                </h3>
                {(profile.bio || []).map((line, i) => (
                  <p key={i} className="text-sm text-slate-600 leading-relaxed">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          )}

          {activeTab === "projects" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-500">
                  Showing {content.projects.length} projects
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      openEditModal("headers", {
                        targetSection: "projects",
                        label: profile.projectsLabel || "03 // Selected Work",
                        heading: profile.projectsHeading || "Projects.",
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Section Text</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openAddModal("projects")}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Project</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {content.projects.map((project, idx) => (
                  <div
                    key={project._id}
                    className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-mono text-xs font-semibold text-slate-400">
                          #{String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-medium text-violet-700 bg-violet-50 px-2.5 py-1 rounded-full">
                            {project.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => openEditModal("projects", project)}
                            aria-label="Edit Project"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-violet-600 hover:bg-violet-50 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(project._id)}
                            aria-label="Delete Project"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {project.title}
                      </h3>
                      <p className="text-xs font-medium text-cyan-600 mt-0.5 mb-3">
                        {project.subtitle}
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed mb-4">
                        {project.description}
                      </p>
                      {project.supportTag && (
                        <span className="inline-block text-[11px] font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full mb-3">
                          {project.supportTag}
                        </span>
                      )}
                      {project.projectUrl && (
                        <a
                          href={project.projectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block text-xs font-mono text-violet-600 hover:underline truncate max-w-full mb-3"
                        >
                          {project.projectUrl}
                        </a>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100">
                      {(project.tech || []).map((t) => (
                        <span
                          key={t}
                          className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "skills" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-500">
                  Showing {content.skills.length} skills
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      openEditModal("headers", {
                        targetSection: "skills",
                        label: profile.skillsLabel || "02 // Core Tech Stack",
                        heading:
                          profile.skillsHeading ||
                          "Technologies & Capabilities.",
                        subtitle:
                          profile.skillsSubtitle ||
                          "Production-tested stack across full-stack JavaScript, modern databases, AI prompt engineering, and interactive UI motion.",
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Section Text</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openAddModal("skills")}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Skill</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {content.skills.map((skill) => (
                  <div
                    key={skill._id}
                    className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-start justify-between gap-2"
                  >
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {skill.name}
                      </h3>
                      <p className="text-xs font-mono text-slate-500 mt-1">
                        {skill.category}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal("skills", skill)}
                        aria-label="Edit Skill"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(skill._id)}
                        aria-label="Delete Skill"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "experience" && (
            <div className="space-y-8">
              {/* Work Experience */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold text-slate-800">
                    Work Experience
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        openEditModal("headers", {
                          targetSection: "experience",
                          label:
                            profile.experienceLabel ||
                            "04 // Experience & Education",
                          heading:
                            profile.experienceHeading || "Career & Education.",
                          subtitle:
                            profile.experienceSubtitle ||
                            "Currently building backend systems at Colourmoon, backed by a B.Tech in EEE and 10+ shipped web platforms.",
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit Section Text</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openAddModal("experience")}
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Experience</span>
                    </button>
                  </div>
                </div>

                {content.experience.map((exp) => (
                  <div
                    key={exp._id}
                    className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <h3 className="font-display text-xl font-bold text-slate-900">
                        {exp.role} — {exp.company}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full">
                          {exp.period}
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditModal("experience", exp)}
                          aria-label="Edit Experience"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-violet-600 hover:bg-violet-50 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(exp._id)}
                          aria-label="Delete Experience"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">
                      {exp.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(exp.highlights || []).map((h) => (
                        <span
                          key={h}
                          className="text-xs font-mono bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Education */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-slate-800">
                    Education
                  </h2>
                  <button
                    type="button"
                    onClick={() => openAddModal("education")}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Education</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {content.education.map((edu) => (
                    <div
                      key={edu._id}
                      className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <GraduationCap className="w-5 h-5 text-violet-600" />
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-mono text-cyan-700 bg-cyan-50 px-2.5 py-1 rounded-full">
                              {edu.period}
                            </span>
                            <button
                              type="button"
                              onClick={() => openEditModal("education", edu)}
                              aria-label="Edit Education"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(edu._id)}
                              aria-label="Delete Education"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <h4 className="font-display text-lg font-bold text-slate-900">
                          {edu.degree}
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">
                          {edu.subtitle}
                        </p>
                      </div>
                      <p className="text-sm font-medium text-slate-700 mt-4 pt-3 border-t border-slate-100">
                        {edu.institution} ({edu.status})
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "certifications" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-500">
                  Showing {content.certifications.length} certifications
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      openEditModal("headers", {
                        targetSection: "certifications",
                        label:
                          profile.certificationsLabel ||
                          "05 // Certifications",
                        heading:
                          profile.certificationsHeading ||
                          "Licenses & Certifications.",
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Section Text</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openAddModal("certifications")}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Certification</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {content.certifications.map((cert) => (
                  <div
                    key={cert._id}
                    className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <Award className="w-5 h-5 text-violet-600" />
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-mono text-slate-500">
                            {cert.issued}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              openEditModal("certifications", cert)
                            }
                            aria-label="Edit Certification"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(cert._id)}
                            aria-label="Delete Certification"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900 mb-1">
                        {cert.title}
                      </h3>
                      <p className="text-xs text-slate-500 mb-4">
                        {cert.issuer}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100">
                      {(cert.skills || []).map((s) => (
                        <span
                          key={s}
                          className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "resume" && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm max-w-3xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {profile.resumeHeading || "Curriculum Vitae."}
                  </h2>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">
                    {profile.resumeLabel || "06 // Resume"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openEditModal("resume", profile)}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                  <span>Edit / Upload Resume</span>
                </button>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {profile.resumeSubtitle ||
                  "Explore or download my resume covering my Node.js & Full-Stack experience at Colourmoon, B.Tech in EEE, and 10+ shipped web platforms."}
              </p>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-violet-600 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {profile.resumeFile
                        ? profile.resumeFileName ||
                          "Pulakhanam_Sai_Kiran_Resume.pdf"
                        : "No resume PDF uploaded yet"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {profile.resumeFile
                        ? "Active on live website"
                        : "Click 'Edit / Upload Resume' to upload a PDF or paste a link"}
                    </p>
                  </div>
                </div>
                {profile.resumeFile && (
                  <a
                    href={profile.resumeFile}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Preview
                  </a>
                )}
              </div>
            </div>
          )}

          {activeTab === "enquiries" && (
            <div className="space-y-5">
              {/* Filter & Excel Bar */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: "all", label: "All" },
                      { id: "today", label: "Today" },
                      { id: "yesterday", label: "Yesterday" },
                      { id: "custom", label: "Custom Dates" },
                    ].map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => {
                          setEnquiryFilter(btn.id);
                          if (btn.id !== "custom") {
                            loadEnquiries(btn.id, "", "", enquirySearch);
                          }
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                          enquiryFilter === btn.id
                            ? "bg-slate-900 hover:bg-slate-800 text-white shadow-sm"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadExcel}
                    disabled={enquiries.length === 0}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Excel</span>
                  </button>
                </div>

                {/* Custom Date Inputs & Search */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    loadEnquiries(
                      enquiryFilter,
                      fromDate,
                      toDate,
                      enquirySearch
                    );
                  }}
                  className="flex flex-wrap items-end gap-3 pt-2 border-t border-slate-100"
                >
                  {enquiryFilter === "custom" && (
                    <>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          From Date
                        </label>
                        <input
                          type="date"
                          value={fromDate}
                          onChange={(e) => setFromDate(e.target.value)}
                          className="rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-violet-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          To Date
                        </label>
                        <input
                          type="date"
                          value={toDate}
                          onChange={(e) => setToDate(e.target.value)}
                          className="rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-violet-500"
                        />
                      </div>
                    </>
                  )}

                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Search Enquiries
                    </label>
                    <input
                      type="text"
                      value={enquirySearch}
                      onChange={(e) => setEnquirySearch(e.target.value)}
                      placeholder="Search by name, email, or phone..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    <span>Search</span>
                  </button>
                </form>
              </div>

              {/* Enquiries Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-4">#</th>
                        <th className="py-3.5 px-4">Name</th>
                        <th className="py-3.5 px-4">Email</th>
                        <th className="py-3.5 px-4">Phone</th>
                        <th className="py-3.5 px-4">Date</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {loadingEnquiries ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="py-10 text-center text-slate-400"
                          >
                            Loading enquiries...
                          </td>
                        </tr>
                      ) : enquiries.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="py-10 text-center text-slate-400"
                          >
                            No enquiries found for the selected filter.
                          </td>
                        </tr>
                      ) : (
                        enquiries.map((item, idx) => (
                          <tr
                            key={item._id}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="py-3.5 px-4 font-mono text-xs text-slate-400">
                              {idx + 1}
                            </td>
                            <td className="py-3.5 px-4 font-semibold text-slate-900">
                              {item.name}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600">
                              {item.email}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 font-mono text-xs">
                              {item.phone}
                            </td>
                            <td className="py-3.5 px-4 text-slate-500 text-xs">
                              {item.createdAt
                                ? new Date(item.createdAt).toLocaleString()
                                : "-"}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setViewEnquiry(item)}
                                  aria-label="View Enquiry"
                                  className="p-2 rounded-lg text-slate-500 hover:text-cyan-600 hover:bg-cyan-50 transition-colors cursor-pointer"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteEnquiry(item._id)}
                                  aria-label="Delete Enquiry"
                                  className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "contact" && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm max-w-2xl space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Contact Details
                </h2>
                <button
                  type="button"
                  onClick={() => openEditModal("contact", profile)}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition-colors cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                  <span>Edit Contact</span>
                </button>
              </div>
              <div>
                <p className="text-xs font-mono uppercase text-slate-400">
                  Email Address
                </p>
                <p className="text-base font-semibold text-slate-900 mt-1">
                  {profile.email}
                </p>
              </div>
              <div>
                <p className="text-xs font-mono uppercase text-slate-400">
                  LinkedIn Profile
                </p>
                <p className="text-base font-semibold text-slate-900 mt-1">
                  {profile.linkedinDisplay} ({profile.linkedin})
                </p>
              </div>
              <div>
                <p className="text-xs font-mono uppercase text-slate-400">
                  GitHub
                </p>
                <p className="text-base font-semibold text-slate-900 mt-1">
                  {profile.github}
                </p>
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm max-w-xl space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="h-10 w-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Change Admin Password
                  </h2>
                  <p className="text-xs text-slate-500">
                    Account: {adminEmail}
                  </p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Current Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.current ? "text" : "password"}
                      required
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          currentPassword: e.target.value,
                        })
                      }
                      placeholder="Enter current password"
                      className="w-full rounded-xl border border-slate-200 pl-3.5 pr-10 py-2.5 text-sm focus:outline-none focus:border-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPasswords((p) => ({ ...p, current: !p.current }))
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label="Toggle current password"
                    >
                      {showPasswords.current ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    New Password * (min 6 characters)
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.next ? "text" : "password"}
                      required
                      minLength={6}
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          newPassword: e.target.value,
                        })
                      }
                      placeholder="Enter new password"
                      className="w-full rounded-xl border border-slate-200 pl-3.5 pr-10 py-2.5 text-sm focus:outline-none focus:border-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPasswords((p) => ({ ...p, next: !p.next }))
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label="Toggle new password"
                    >
                      {showPasswords.next ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Confirm New Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.confirm ? "text" : "password"}
                      required
                      minLength={6}
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          confirmPassword: e.target.value,
                        })
                      }
                      placeholder="Re-enter new password"
                      className="w-full rounded-xl border border-slate-200 pl-3.5 pr-10 py-2.5 text-sm focus:outline-none focus:border-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPasswords((p) => ({ ...p, confirm: !p.confirm }))
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label="Toggle confirm password"
                    >
                      {showPasswords.confirm ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={updatingPassword}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-60 cursor-pointer"
                  >
                    {updatingPassword && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                    <span>Save New Password</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* View Enquiry Details Modal */}
      {viewEnquiry && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Enquiry Details
              </h3>
              <button
                type="button"
                onClick={() => setViewEnquiry(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Close Enquiry Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Name
                  </p>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {viewEnquiry.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Phone
                  </p>
                  <p className="font-mono text-slate-800 mt-0.5">
                    {viewEnquiry.phone}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Email
                  </p>
                  <p className="text-slate-800 mt-0.5 break-all">
                    {viewEnquiry.email}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Submitted On
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    {viewEnquiry.createdAt
                      ? new Date(viewEnquiry.createdAt).toLocaleString()
                      : "-"}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-400 mb-1">
                  Project Details / Message
                </p>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {viewEnquiry.message}
                </div>
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setViewEnquiry(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal Popup */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900 capitalize">
                {modalMode === "add" ? "Add" : "Edit"} {modalSection}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Close Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {modalSection === "projects" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Project Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.title || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, title: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Category *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.category || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, category: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Subtitle *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.subtitle || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, subtitle: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Description *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={formState.description || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          description: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Role / Support Tag (optional)
                    </label>
                    <input
                      type="text"
                      value={formState.supportTag || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          supportTag: e.target.value,
                        })
                      }
                      placeholder="e.g. Supported from Backend"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Project Link (URL)
                    </label>
                    <input
                      type="url"
                      value={formState.projectUrl || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          projectUrl: e.target.value,
                        })
                      }
                      placeholder="https://example.com"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Tech Stack (comma separated)
                    </label>
                    <input
                      type="text"
                      value={formState.techText || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, techText: e.target.value })
                      }
                      placeholder="Next.js, React, MongoDB"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </>
              )}

              {modalSection === "skills" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Skill Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.name || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, name: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Category *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.category || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, category: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </>
              )}

              {modalSection === "experience" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Role *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.role || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, role: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Company *
                      </label>
                      <input
                        type="text"
                        required
                        value={formState.company || ""}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            company: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Period *
                      </label>
                      <input
                        type="text"
                        required
                        value={formState.period || ""}
                        onChange={(e) =>
                          setFormState({ ...formState, period: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Description *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={formState.description || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          description: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Highlights (comma separated)
                    </label>
                    <input
                      type="text"
                      value={formState.highlightsText || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          highlightsText: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </>
              )}

              {modalSection === "education" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Degree *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.degree || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, degree: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Stream / Subtitle *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.subtitle || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, subtitle: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Institution *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.institution || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          institution: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Period *
                      </label>
                      <input
                        type="text"
                        required
                        value={formState.period || ""}
                        onChange={(e) =>
                          setFormState({ ...formState, period: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Status *
                      </label>
                      <input
                        type="text"
                        required
                        value={formState.status || ""}
                        onChange={(e) =>
                          setFormState({ ...formState, status: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>
                </>
              )}

              {modalSection === "certifications" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Certificate Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.title || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, title: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Issuer *
                      </label>
                      <input
                        type="text"
                        required
                        value={formState.issuer || ""}
                        onChange={(e) =>
                          setFormState({ ...formState, issuer: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Year *
                      </label>
                      <input
                        type="text"
                        required
                        value={formState.issued || ""}
                        onChange={(e) =>
                          setFormState({ ...formState, issued: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Credential URL
                    </label>
                    <input
                      type="url"
                      value={formState.credentialUrl || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          credentialUrl: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Skills (comma separated)
                    </label>
                    <input
                      type="text"
                      value={formState.skillsText || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          skillsText: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </>
              )}

              {modalSection === "profile" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.fullName || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, fullName: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Role *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.role || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, role: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Hero Subtitle *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.heroTitle || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          heroTitle: e.target.value,
                        })
                      }
                      placeholder="Full-Stack & 3D Web Builder"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Portrait Label *
                      </label>
                      <input
                        type="text"
                        required
                        value={formState.portraitLabel || ""}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            portraitLabel: e.target.value,
                          })
                        }
                        placeholder="Creative Developer"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Upload New Photo
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === "string") {
                              setFormState((prev) => ({
                                ...prev,
                                profileImage: reader.result,
                              }));
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Availability *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.availability || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          availability: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Tagline *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.tagline || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, tagline: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      About Section Heading *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.aboutHeading || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          aboutHeading: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Stat 1 Value
                      </label>
                      <input
                        type="text"
                        value={formState.stat1Value || ""}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            stat1Value: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Stat 1 Label
                      </label>
                      <input
                        type="text"
                        value={formState.stat1Label || ""}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            stat1Label: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Stat 2 Value
                      </label>
                      <input
                        type="text"
                        value={formState.stat2Value || ""}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            stat2Value: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Stat 2 Label
                      </label>
                      <input
                        type="text"
                        value={formState.stat2Label || ""}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            stat2Label: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Stat 3 Value
                      </label>
                      <input
                        type="text"
                        value={formState.stat3Value || ""}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            stat3Value: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Stat 3 Label
                      </label>
                      <input
                        type="text"
                        value={formState.stat3Label || ""}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            stat3Label: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Code Card Filename
                      </label>
                      <input
                        type="text"
                        value={formState.codeFileName || ""}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            codeFileName: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Code Stack (comma separated)
                      </label>
                      <input
                        type="text"
                        value={formState.codeStackText || ""}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            codeStackText: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Code Footer Left
                      </label>
                      <input
                        type="text"
                        value={formState.codeFooterLeft || ""}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            codeFooterLeft: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Code Footer Right
                      </label>
                      <input
                        type="text"
                        value={formState.codeFooterRight || ""}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            codeFooterRight: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Bio Paragraphs (separate with blank line)
                    </label>
                    <textarea
                      rows={4}
                      value={formState.bioText || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, bioText: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </>
              )}

              {modalSection === "contact" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formState.email || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, email: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      LinkedIn Display Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.linkedinDisplay || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          linkedinDisplay: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      LinkedIn URL *
                    </label>
                    <input
                      type="url"
                      required
                      value={formState.linkedin || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, linkedin: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      GitHub URL *
                    </label>
                    <input
                      type="url"
                      required
                      value={formState.github || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, github: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Contact Section Label
                    </label>
                    <input
                      type="text"
                      value={formState.contactLabel || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          contactLabel: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Contact Heading
                    </label>
                    <input
                      type="text"
                      value={formState.contactHeading || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          contactHeading: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Contact Subtitle
                    </label>
                    <textarea
                      rows={2}
                      value={formState.contactSubtitle || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          contactSubtitle: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </>
              )}

              {modalSection === "resume" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Section Label *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.resumeLabel || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          resumeLabel: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Section Heading *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.resumeHeading || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          resumeHeading: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Subtitle
                    </label>
                    <textarea
                      rows={3}
                      value={formState.resumeSubtitle || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          resumeSubtitle: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Upload Resume PDF
                    </label>
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === "string") {
                            setFormState((prev) => ({
                              ...prev,
                              resumeFile: reader.result,
                              resumeFileName: file.name,
                            }));
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                      className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Or Paste Resume PDF / Google Drive Link
                    </label>
                    <input
                      type="text"
                      value={formState.resumeFile || ""}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          resumeFile: e.target.value,
                        })
                      }
                      placeholder="https://drive.google.com/..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </>
              )}

              {modalSection === "headers" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Section Label *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.label || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, label: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Section Heading *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.heading || ""}
                      onChange={(e) =>
                        setFormState({ ...formState, heading: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  {(formState.targetSection === "skills" ||
                    formState.targetSection === "experience") && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Section Subtitle
                      </label>
                      <textarea
                        rows={3}
                        value={formState.subtitle || ""}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            subtitle: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
                      />
                    </div>
                  )}
                </>
              )}

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
