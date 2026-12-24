"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Swal from "sweetalert2";
import {
  Check,
  Copy,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Send,
  User,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/SocialIcons";
import { PERSONAL_INFO } from "@/data/portfolioData";

gsap.registerPlugin(ScrollTrigger);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9][0-9]{9}$/;

export default function Contact({ info = PERSONAL_INFO }) {
  const sectionRef = useRef(null);
  const phoneRef = useRef(null);
  const emailRef = useRef(null);
  const messageRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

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
            el.querySelectorAll(".contact-left"),
            { x: -24, opacity: 0.3 },
            {
              x: 0,
              opacity: 1,
              duration: 0.65,
              ease: "power3.out",
              clearProps: "opacity,transform",
            }
          );
          gsap.fromTo(
            el.querySelectorAll(".contact-right"),
            { x: 24, opacity: 0.3 },
            {
              x: 0,
              opacity: 1,
              duration: 0.65,
              delay: 0.1,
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

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(info.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${info.email}`;
    }
  };

  const handleEnterNext = (e, nextRef) => {
    if (e.key === "Enter") {
      e.preventDefault();
      nextRef.current?.focus();
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let nextValue = value;

    if (name === "phone") {
      // Allow digits only, max 10 digits, and first digit must be 6-9
      nextValue = value.replace(/\D/g, "").slice(0, 10);
      if (nextValue.length > 0 && !/^[6-9]/.test(nextValue)) {
        nextValue = nextValue.replace(/^[^6-9]+/, "");
      }
    }

    setFormData((prev) => ({ ...prev, [name]: nextValue }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (serverError) setServerError("");
  };

  const validateForm = () => {
    const nextErrors = {};
    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = "Please enter your full name (at least 2 characters).";
    }
    if (!PHONE_REGEX.test(trimmedPhone)) {
      nextErrors.phone =
        "Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.";
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (trimmedMessage.length < 10) {
      nextErrors.message =
        "Please describe your project (at least 10 characters).";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setServerError(data.message || "Failed to submit enquiry.");
        return;
      }

      setFormData({ name: "", email: "", phone: "", message: "" });
      setErrors({});

      await Swal.fire({
        icon: "success",
        title: "Submitted Successfully",
        text: "Your project enquiry has been received. I'll reach out to you soon!",
        confirmButtonColor: "#7c3aed",
      });
    } catch {
      setServerError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative py-8 sm:py-14 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        <div className="contact-reveal glass-card rounded-[1.5rem] sm:rounded-[2rem] p-5 sm:p-8 lg:p-12 border border-white/10 relative overflow-hidden">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Info Column */}
            <div className="contact-left lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400">
                <Send className="w-3.5 h-3.5" />
                <span>{info.contactLabel || "Get In Touch"}</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                {(() => {
                  const heading =
                    info.contactHeading || "Let's work together.";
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

              <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
                {info.contactSubtitle ||
                  "Looking to discuss a role, project, or collaboration? Send a message below or reach out directly."}
              </p>

              {/* Direct Email Copy Box */}
              <div className="pt-2 space-y-3">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="w-full flex items-center justify-between gap-3 rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 text-sm text-zinc-200 hover:bg-white/10 hover:border-cyan-400/40 transition-all cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5 truncate">
                    <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="truncate">{info.email}</span>
                  </span>
                  {copied ? (
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 shrink-0">
                      <Check className="w-3.5 h-3.5" />
                      Copied
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-zinc-400 shrink-0">
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </span>
                  )}
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={info.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <LinkedinIcon className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="truncate">{info.linkedinDisplay}</span>
                  </a>
                  <a
                    href={info.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <GithubIcon className="w-4 h-4 text-violet-400 shrink-0" />
                    <span>GitHub</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Interactive Contact Form */}
            <div className="contact-right lg:col-span-7">
              <form
                noValidate
                onSubmit={handleSubmit}
                className="rounded-3xl bg-white/[0.025] border border-white/10 p-6 sm:p-8 space-y-5"
              >
                  {serverError && (
                    <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs sm:text-sm text-rose-300">
                      {serverError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Name */}
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2"
                      >
                        Your Name *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          value={formData.name}
                          onChange={handleChange}
                          onKeyDown={(e) => handleEnterNext(e, phoneRef)}
                          placeholder="Enter your name"
                          className={`w-full rounded-xl bg-black/40 border pl-10 pr-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-all ${
                            errors.name
                              ? "border-rose-500/70 focus:border-rose-500"
                              : "border-white/10 focus:border-violet-500/70 focus:ring-1 focus:ring-violet-500/40"
                          }`}
                        />
                      </div>
                      {errors.name && (
                        <p className="text-xs text-rose-400 mt-1.5">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2"
                      >
                        Phone Number *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          ref={phoneRef}
                          id="contact-phone"
                          name="phone"
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={formData.phone}
                          onChange={handleChange}
                          onKeyDown={(e) => handleEnterNext(e, emailRef)}
                          placeholder="9876543210"
                          className={`w-full rounded-xl bg-black/40 border pl-10 pr-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-all ${
                            errors.phone
                              ? "border-rose-500/70 focus:border-rose-500"
                              : "border-white/10 focus:border-cyan-400/70 focus:ring-1 focus:ring-cyan-400/40"
                          }`}
                        />
                      </div>
                      {errors.phone && (
                        <p className="text-xs text-rose-400 mt-1.5">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2"
                    >
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={emailRef}
                        id="contact-email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        onKeyDown={(e) => handleEnterNext(e, messageRef)}
                        placeholder="you@example.com"
                        className={`w-full rounded-xl bg-black/40 border pl-10 pr-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-all ${
                          errors.email
                            ? "border-rose-500/70 focus:border-rose-500"
                            : "border-white/10 focus:border-violet-500/70 focus:ring-1 focus:ring-violet-500/40"
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-xs text-rose-400 mt-1.5">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Project Message */}
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2"
                    >
                      Project Details / Message *
                    </label>
                    <div className="relative">
                      <MessageSquare className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 pointer-events-none" />
                      <textarea
                        ref={messageRef}
                        id="contact-message"
                        name="message"
                        rows={4}
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Tell me about your project, timeline, or role..."
                        className={`w-full rounded-xl bg-black/40 border pl-10 pr-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-all resize-none ${
                          errors.message
                            ? "border-rose-500/70 focus:border-rose-500"
                            : "border-white/10 focus:border-cyan-400/70 focus:ring-1 focus:ring-cyan-400/40"
                        }`}
                      />
                    </div>
                    {errors.message && (
                      <p className="text-xs text-rose-400 mt-1.5">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white text-zinc-950 px-6 py-3.5 text-sm sm:text-base font-semibold shadow-lg shadow-black/25 hover:bg-zinc-200 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-65 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Project Inquiry</span>
                      </>
                    )}
                  </button>
                </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
