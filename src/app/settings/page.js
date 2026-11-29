"use client";

import { useEffect, useState } from "react";
import { Save, Globe, Mail, Sparkles, Upload } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { REGEX } from "@/lib/validators";

const DEFAULT_FORM = {
  brandName: "ATELIER NOIR",
  brandLogoUrl: "",
  brandTagline: "Redefining Modern Luxury.",
  contactEmail: "concierge@ateliernoir.com",
  contactPhone: "+91 22 4000 8899",
  contactAddress: "Kala Ghoda, Fort, Mumbai 400001",
  instagramUrl: "",
  announcementText: "Complimentary express shipping over ₹1,999 · Code",
  announcementCode: "WELCOME10",
  footerAbout:
    "Architectural silhouettes crafted in heavyweight organic cotton, Japanese poplin, and merino wool. Designed in Mumbai for global wardrobes.",
  copyrightText: "ATELIER NOIR. ALL RIGHTS RESERVED.",

  heroEyebrow: "Redefining Modern Luxury · Season 04",
  heroTitle: "AUTUMN / WINTER ARCHIVE",
  heroSubtitle:
    "Architectural silhouettes crafted in heavyweight organic cotton and Japanese wool.",
  heroImageUrl:
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80",
  heroCtaText: "Explore Collection",
  heroCtaLink: "/shop",
  heroSecondaryCtaText: "View Outerwear",
  heroSecondaryCtaLink: "/shop?category=OUTERWEAR",

  showCategories: true,
  showLookbook: true,
  showNewArrivals: true,
  showTrending: true,
  showMetrics: true,
  showTestimonials: true,
  showNewsletter: true,

  categoryEyebrow: "Featured Collections",
  categoryTitle: "Curated Departments",
  newArrivalsEyebrow: "Fresh Off The Loom",
  newArrivalsTitle: "New Arrivals",
  trendingEyebrow: "Most Coveted Pieces",
  trendingTitle: "Trending Silhouettes",
  testimonialsEyebrow: "Client Voices",
  testimonialsTitle: "Worn by the Discerning",

  lookbookCards: [
    {
      eyebrow: "Editorial Monograph",
      title: "Architectural Outerwear",
      subtitle: "Merino wool overcoats & structured silhouettes",
      link: "/shop?category=OUTERWEAR",
      imageUrl:
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80",
    },
    {
      eyebrow: "",
      title: "Japanese Selvedge",
      subtitle: "Shop Denim",
      link: "/shop?category=DENIM",
      imageUrl:
        "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80",
    },
    {
      eyebrow: "",
      title: "Fine-Gauge Knitwear",
      subtitle: "Shop Sweaters",
      link: "/shop?category=KNITWEAR",
      imageUrl:
        "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80",
    },
  ],

  metrics: [
    { value: "480 GSM", label: "Organic Combed Cotton" },
    { value: "100%", label: "Traceable Merino & Denim" },
    { value: "14-Day", label: "Effortless Exchanges" },
    { value: "24h", label: "Express Dispatch" },
  ],

  trustBadges: [
    "Complimentary express delivery over ₹1,999",
    "14-day returns & complimentary size exchanges",
    "Encrypted UPI, Cards, Netbanking & COD",
  ],

  testimonials: [
    { quote: "", author: "" },
    { quote: "", author: "" },
    { quote: "", author: "" },
  ],

  newsletterEyebrow: "Private Client Dispatch",
  newsletterTitle: "Early Access to Seasonal Archives",
  newsletterSubtitle:
    "Receive 48-hour priority invitations to limited-run drops, lookbook monographs, and private atelier privileges.",

  authLoginImageUrl:
    "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=85",
  authRegisterImageUrl:
    "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=85",

  smtpHost: "smtp.gmail.com",
  smtpPort: "587",
  smtpUser: "",
  smtpPass: "",
  smtpFrom: "ATELIER NOIR <noreply@ateliernoir.com>",
  adminNotificationEmail: "",
  welcomeEmailSubject: "Welcome to ATELIER NOIR",
  welcomeEmailBody:
    "Thank you for joining ATELIER NOIR. Your account is now active, giving you early access to seasonal archives, saved wishlists, and effortless order tracking.",
  orderConfirmSubject: "Order Confirmed",
  orderShippedSubject: "Your Order Has Shipped",
  orderDeliveredSubject: "Order Delivered",
  returnStatusSubject: "Return / Refund Update",
  emailFooterText: "Thank you for choosing ATELIER NOIR.",
};

const TABS = [
  { id: "brand", label: "Brand, Logo & Contact", icon: Globe },
  { id: "homepage", label: "Homepage & Auth CMS", icon: Sparkles },
  { id: "email", label: "Email & SMTP", icon: Mail },
];

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState("brand");
  const [form, setForm] = useState(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState("");
  const [testingEmail, setTestingEmail] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) {
          setErrorMsg(d.error || "Could not load saved settings from MongoDB.");
          return;
        }
        if (d?.settings) {
          setForm((prev) => ({
            ...prev,
            ...d.settings,
            lookbookCards:
              d.settings.lookbookCards?.length === 3
                ? d.settings.lookbookCards
                : prev.lookbookCards,
            metrics:
              d.settings.metrics?.length === 4 ? d.settings.metrics : prev.metrics,
            trustBadges:
              d.settings.trustBadges?.length === 3
                ? d.settings.trustBadges
                : prev.trustBadges,
            testimonials:
              d.settings.testimonials?.length > 0
                ? d.settings.testimonials
                : prev.testimonials,
          }));
        }
      })
      .catch(() => setErrorMsg("Could not reach /api/settings."));
  }, []);

  const uploadCmsImage = async (file, onDone, fieldKey) => {
    if (!file) return;
    setUploadingField(fieldKey);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "atelier-noir/cms");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      onDone(data.url);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setUploadingField("");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSavedMsg("");
    setErrorMsg("");

    if (form.contactEmail?.trim() && !REGEX.EMAIL.test(form.contactEmail.trim())) {
      setErrorMsg("Please enter a valid Contact Email address.");
      return;
    }
    if (form.contactPhone?.trim() && !REGEX.PHONE.test(form.contactPhone.trim())) {
      setErrorMsg("Please enter a valid 10–13 digit Contact Phone number.");
      return;
    }
    if (form.announcementCode?.trim() && !REGEX.COUPON.test(form.announcementCode.trim().toUpperCase())) {
      setErrorMsg("Announcement Promo Code must be 3–20 alphanumeric characters.");
      return;
    }
    if (form.smtpPort?.trim() && !REGEX.PORT.test(form.smtpPort.trim())) {
      setErrorMsg("SMTP Port must be a valid 2–5 digit port number.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.settings) setForm((prev) => ({ ...prev, ...data.settings }));
        setSavedMsg("CMS & Email settings saved successfully.");
        setTimeout(() => setSavedMsg(""), 3500);
      } else {
        setErrorMsg(data.error || "Failed to save settings.");
      }
    } catch {
      setErrorMsg("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    setTestingEmail(true);
    setSavedMsg("");
    setErrorMsg("");
    try {
      const res = await fetch("/api/settings/test-email", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setSavedMsg(`Test email sent to ${data.sentTo}. Check your inbox (and spam folder).`);
      } else {
        setErrorMsg(data.error || "Test email failed.");
      }
    } catch {
      setErrorMsg("Network error while sending test email.");
    } finally {
      setTestingEmail(false);
    }
  };

  return (
    <AdminShell
      title="Website CMS & Email Settings"
      subtitle="Full control over brand identity, logo, contact details, homepage sections, and SMTP."
      actions={
        <Button variant="brand" onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      }
    >
      {errorMsg && (
        <div className="mb-6 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B91C1C]">
          {errorMsg}
        </div>
      )}
      {savedMsg && (
        <div className="mb-6 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-sm font-medium text-[#047857]">
          {savedMsg}
        </div>
      )}

      {/* Tab Switcher */}
      <div className="mb-6 inline-flex flex-wrap gap-1 rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-2xs dark:border-[#1F2937] dark:bg-[#111827]">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#4F46E5] text-white shadow-xs"
                  : "text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-[#1F2937] dark:hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave}>
        {/* TAB 1: BRAND, LOGO & CONTACT */}
        {activeTab === "brand" && (
          <section className="space-y-6 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
            <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
              <Globe className="h-4 w-4 text-[#4F46E5]" />
              <h2 className="text-base font-semibold text-[#111827]">
                Brand Identity, Logo &amp; Contact Details
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Brand Name
                </label>
                <Input
                  value={form.brandName || ""}
                  onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Brand Tagline (Footer, Auth, Drawer)
                </label>
                <Input
                  value={form.brandTagline || ""}
                  onChange={(e) => setForm({ ...form, brandTagline: e.target.value })}
                />
              </div>
            </div>

            {/* Brand Logo Upload */}
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
              <label className="mb-2 block text-xs font-semibold text-[#374151]">
                Brand Logo Image (Optional — if empty, styled wordmark is shown)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {form.brandLogoUrl && (
                  <img
                    src={form.brandLogoUrl}
                    alt="Brand Logo"
                    className="h-10 max-w-[140px] rounded border bg-white object-contain p-1"
                  />
                )}
                <Input
                  className="flex-1 min-w-[220px]"
                  placeholder="https://... or upload logo"
                  value={form.brandLogoUrl || ""}
                  onChange={(e) => setForm({ ...form, brandLogoUrl: e.target.value })}
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-medium hover:bg-[#F3F4F6]">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingField === "logo" ? "Uploading..." : "Upload Logo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      uploadCmsImage(
                        e.target.files?.[0],
                        (url) => setForm((p) => ({ ...p, brandLogoUrl: url })),
                        "logo"
                      )
                    }
                  />
                </label>
              </div>
            </div>

            {/* Contact Details */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Contact Email
                </label>
                <Input
                  type="email"
                  value={form.contactEmail || ""}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Contact Phone
                </label>
                <Input
                  value={form.contactPhone || ""}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Atelier / Flagship Address
                </label>
                <Input
                  value={form.contactAddress || ""}
                  onChange={(e) => setForm({ ...form, contactAddress: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Instagram URL (Optional)
                </label>
                <Input
                  placeholder="https://instagram.com/ateliernoir"
                  value={form.instagramUrl || ""}
                  onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                />
              </div>
            </div>

            {/* Announcement & Footer */}
            <div className="grid grid-cols-1 gap-4 border-t border-[#E5E7EB] pt-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Top Announcement Bar Text
                </label>
                <Input
                  value={form.announcementText || ""}
                  onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Announcement Promo Code
                </label>
                <Input
                  value={form.announcementCode || ""}
                  onChange={(e) => setForm({ ...form, announcementCode: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Footer About Copy
                </label>
                <Textarea
                  value={form.footerAbout || ""}
                  onChange={(e) => setForm({ ...form, footerAbout: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Copyright Line
                </label>
                <Input
                  value={form.copyrightText || ""}
                  onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
                />
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: HOMEPAGE & AUTH CMS */}
        {activeTab === "homepage" && (
          <div className="space-y-6">
            {/* Hero Section */}
            <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
              <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
                <Sparkles className="h-4 w-4 text-[#4F46E5]" />
                <h2 className="text-base font-semibold text-[#111827]">
                  Hero Section (Fallback / Default when no Marketing Banner overrides)
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Hero Eyebrow</label>
                  <Input
                    value={form.heroEyebrow || ""}
                    onChange={(e) => setForm({ ...form, heroEyebrow: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Hero Title</label>
                  <Input
                    value={form.heroTitle || ""}
                    onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium">Hero Subtitle</label>
                  <Input
                    value={form.heroSubtitle || ""}
                    onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium">Hero Image</label>
                  <div className="flex flex-wrap items-center gap-3">
                    {form.heroImageUrl && (
                      <img
                        src={form.heroImageUrl}
                        alt="Hero"
                        className="h-14 w-24 rounded border object-cover"
                      />
                    )}
                    <Input
                      className="flex-1 min-w-[220px]"
                      value={form.heroImageUrl || ""}
                      onChange={(e) => setForm({ ...form, heroImageUrl: e.target.value })}
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-xs font-medium hover:bg-[#F3F4F6]">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingField === "hero" ? "Uploading..." : "Upload"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          uploadCmsImage(
                            e.target.files?.[0],
                            (url) => setForm((p) => ({ ...p, heroImageUrl: url })),
                            "hero"
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Primary CTA Text</label>
                  <Input
                    value={form.heroCtaText || ""}
                    onChange={(e) => setForm({ ...form, heroCtaText: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Primary CTA Link</label>
                  <Input
                    value={form.heroCtaLink || ""}
                    onChange={(e) => setForm({ ...form, heroCtaLink: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Secondary CTA Text</label>
                  <Input
                    value={form.heroSecondaryCtaText || ""}
                    onChange={(e) => setForm({ ...form, heroSecondaryCtaText: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Secondary CTA Link</label>
                  <Input
                    value={form.heroSecondaryCtaLink || ""}
                    onChange={(e) => setForm({ ...form, heroSecondaryCtaLink: e.target.value })}
                  />
                </div>
              </div>
            </section>

            {/* Section Visibility Toggles */}
            <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
              <h2 className="border-b border-[#E5E7EB] pb-3 text-base font-semibold text-[#111827]">
                Homepage Section Visibility &amp; Headings
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ["showCategories", "Categories Grid"],
                  ["showLookbook", "Lookbook Bento"],
                  ["showNewArrivals", "New Arrivals"],
                  ["showTrending", "Trending Section"],
                  ["showMetrics", "Craftsmanship Metrics"],
                  ["showTestimonials", "Client Testimonials"],
                  ["showNewsletter", "Newsletter Banner"],
                ].map(([key, label]) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-xs font-medium"
                  >
                    <input
                      type="checkbox"
                      checked={form[key] !== false}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Category Eyebrow</label>
                  <Input
                    value={form.categoryEyebrow || ""}
                    onChange={(e) => setForm({ ...form, categoryEyebrow: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Category Title</label>
                  <Input
                    value={form.categoryTitle || ""}
                    onChange={(e) => setForm({ ...form, categoryTitle: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">New Arrivals Eyebrow</label>
                  <Input
                    value={form.newArrivalsEyebrow || ""}
                    onChange={(e) => setForm({ ...form, newArrivalsEyebrow: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">New Arrivals Title</label>
                  <Input
                    value={form.newArrivalsTitle || ""}
                    onChange={(e) => setForm({ ...form, newArrivalsTitle: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Trending Eyebrow</label>
                  <Input
                    value={form.trendingEyebrow || ""}
                    onChange={(e) => setForm({ ...form, trendingEyebrow: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Trending Title</label>
                  <Input
                    value={form.trendingTitle || ""}
                    onChange={(e) => setForm({ ...form, trendingTitle: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Testimonials Eyebrow</label>
                  <Input
                    value={form.testimonialsEyebrow || ""}
                    onChange={(e) => setForm({ ...form, testimonialsEyebrow: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Testimonials Title</label>
                  <Input
                    value={form.testimonialsTitle || ""}
                    onChange={(e) => setForm({ ...form, testimonialsTitle: e.target.value })}
                  />
                </div>
              </div>
            </section>

            {/* Lookbook Bento Cards */}
            <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
              <h2 className="border-b border-[#E5E7EB] pb-3 text-base font-semibold text-[#111827]">
                Promotional Editorial Lookbook Cards (3 Cards)
              </h2>
              <div className="space-y-4">
                {(form.lookbookCards || []).map((card, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:grid-cols-2"
                  >
                    <Input
                      placeholder="Eyebrow (optional)"
                      value={card.eyebrow || ""}
                      onChange={(e) => {
                        const next = [...form.lookbookCards];
                        next[idx] = { ...next[idx], eyebrow: e.target.value };
                        setForm({ ...form, lookbookCards: next });
                      }}
                    />
                    <Input
                      placeholder="Card Title"
                      value={card.title || ""}
                      onChange={(e) => {
                        const next = [...form.lookbookCards];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setForm({ ...form, lookbookCards: next });
                      }}
                    />
                    <Input
                      placeholder="Subtitle / CTA"
                      value={card.subtitle || ""}
                      onChange={(e) => {
                        const next = [...form.lookbookCards];
                        next[idx] = { ...next[idx], subtitle: e.target.value };
                        setForm({ ...form, lookbookCards: next });
                      }}
                    />
                    <Input
                      placeholder="Link (e.g. /shop?category=OUTERWEAR)"
                      value={card.link || ""}
                      onChange={(e) => {
                        const next = [...form.lookbookCards];
                        next[idx] = { ...next[idx], link: e.target.value };
                        setForm({ ...form, lookbookCards: next });
                      }}
                    />
                    <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
                      {card.imageUrl && (
                        <img
                          src={card.imageUrl}
                          alt=""
                          className="h-12 w-16 rounded border object-cover"
                        />
                      )}
                      <Input
                        className="flex-1 min-w-[200px]"
                        placeholder="Image URL"
                        value={card.imageUrl || ""}
                        onChange={(e) => {
                          const next = [...form.lookbookCards];
                          next[idx] = { ...next[idx], imageUrl: e.target.value };
                          setForm({ ...form, lookbookCards: next });
                        }}
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-medium">
                        <Upload className="h-3.5 w-3.5" />
                        {uploadingField === `lb-${idx}` ? "Uploading..." : "Upload"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            uploadCmsImage(
                              e.target.files?.[0],
                              (url) => {
                                const next = [...form.lookbookCards];
                                next[idx] = { ...next[idx], imageUrl: url };
                                setForm((p) => ({ ...p, lookbookCards: next }));
                              },
                              `lb-${idx}`
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Metrics, Trust Badges, Newsletter & Auth Images */}
            <section className="space-y-5 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
              <h2 className="border-b border-[#E5E7EB] pb-3 text-base font-semibold text-[#111827]">
                Metrics, Trust Strip, Testimonials, Newsletter &amp; Auth Imagery
              </h2>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#374151]">
                  Craftsmanship Metrics (4 items)
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(form.metrics || []).map((m, idx) => (
                    <div key={idx} className="flex gap-2">
                      <Input
                        className="w-28"
                        placeholder="Value"
                        value={m.value || ""}
                        onChange={(e) => {
                          const next = [...form.metrics];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setForm({ ...form, metrics: next });
                        }}
                      />
                      <Input
                        className="flex-1"
                        placeholder="Label"
                        value={m.label || ""}
                        onChange={(e) => {
                          const next = [...form.metrics];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setForm({ ...form, metrics: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#374151]">
                  Trust Strip Badges (3 items)
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[0, 1, 2].map((idx) => (
                    <Input
                      key={idx}
                      value={form.trustBadges?.[idx] || ""}
                      onChange={(e) => {
                        const next = [...(form.trustBadges || ["", "", ""])];
                        next[idx] = e.target.value;
                        setForm({ ...form, trustBadges: next });
                      }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#374151]">
                  Client Testimonials
                </label>
                <div className="space-y-3">
                  {(form.testimonials || []).map((t, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-3 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3 sm:grid-cols-3"
                    >
                      <Input
                        className="sm:col-span-2"
                        placeholder="Quote"
                        value={t.quote}
                        onChange={(e) => {
                          const next = [...form.testimonials];
                          next[idx] = { ...next[idx], quote: e.target.value };
                          setForm({ ...form, testimonials: next });
                        }}
                      />
                      <Input
                        placeholder="Author"
                        value={t.author}
                        onChange={(e) => {
                          const next = [...form.testimonials];
                          next[idx] = { ...next[idx], author: e.target.value };
                          setForm({ ...form, testimonials: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-[#E5E7EB] pt-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Newsletter Eyebrow</label>
                  <Input
                    value={form.newsletterEyebrow || ""}
                    onChange={(e) => setForm({ ...form, newsletterEyebrow: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Newsletter Title</label>
                  <Input
                    value={form.newsletterTitle || ""}
                    onChange={(e) => setForm({ ...form, newsletterTitle: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium">Newsletter Subtitle</label>
                  <Input
                    value={form.newsletterSubtitle || ""}
                    onChange={(e) => setForm({ ...form, newsletterSubtitle: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Login Page Editorial Image</label>
                  <div className="flex gap-2">
                    <Input
                      value={form.authLoginImageUrl || ""}
                      onChange={(e) => setForm({ ...form, authLoginImageUrl: e.target.value })}
                    />
                    <label className="inline-flex cursor-pointer items-center rounded-lg border bg-[#F9FAFB] px-3 text-xs">
                      <Upload className="h-3.5 w-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          uploadCmsImage(
                            e.target.files?.[0],
                            (url) => setForm((p) => ({ ...p, authLoginImageUrl: url })),
                            "loginImg"
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Register Page Editorial Image</label>
                  <div className="flex gap-2">
                    <Input
                      value={form.authRegisterImageUrl || ""}
                      onChange={(e) => setForm({ ...form, authRegisterImageUrl: e.target.value })}
                    />
                    <label className="inline-flex cursor-pointer items-center rounded-lg border bg-[#F9FAFB] px-3 text-xs">
                      <Upload className="h-3.5 w-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          uploadCmsImage(
                            e.target.files?.[0],
                            (url) => setForm((p) => ({ ...p, authRegisterImageUrl: url })),
                            "regImg"
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: EMAIL & SMTP SETTINGS */}
        {activeTab === "email" && (
          <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#4F46E5]" />
                <h2 className="text-base font-semibold text-[#111827]">
                  Automated Email &amp; SMTP Configuration
                </h2>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleTestEmail}
                disabled={testingEmail}
              >
                <Mail className="h-3.5 w-3.5" />
                {testingEmail ? "Sending..." : "Send Test Email"}
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  SMTP Host
                </label>
                <Input
                  placeholder="smtp.gmail.com"
                  value={form.smtpHost || ""}
                  onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  SMTP Port
                </label>
                <Input
                  placeholder="587"
                  value={form.smtpPort || ""}
                  onChange={(e) => setForm({ ...form, smtpPort: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  SMTP Username / Email
                </label>
                <Input
                  placeholder="your-email@gmail.com"
                  value={form.smtpUser || ""}
                  onChange={(e) => setForm({ ...form, smtpUser: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  SMTP App Password
                </label>
                <Input
                  type="password"
                  placeholder="••••••••••••••••"
                  value={form.smtpPass || ""}
                  onChange={(e) => setForm({ ...form, smtpPass: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Sender Display Name &amp; Email (From)
                </label>
                <Input
                  placeholder="ATELIER NOIR <noreply@ateliernoir.com>"
                  value={form.smtpFrom || ""}
                  onChange={(e) => setForm({ ...form, smtpFrom: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Admin Order Alert Email
                </label>
                <Input
                  type="email"
                  placeholder="admin@store.com"
                  value={form.adminNotificationEmail || ""}
                  onChange={(e) => setForm({ ...form, adminNotificationEmail: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[#E5E7EB] pt-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Welcome Email Subject
                </label>
                <Input
                  value={form.welcomeEmailSubject || ""}
                  onChange={(e) => setForm({ ...form, welcomeEmailSubject: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Order Confirmation Subject Prefix
                </label>
                <Input
                  value={form.orderConfirmSubject || ""}
                  onChange={(e) => setForm({ ...form, orderConfirmSubject: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Order Shipped Subject Prefix
                </label>
                <Input
                  value={form.orderShippedSubject || ""}
                  onChange={(e) => setForm({ ...form, orderShippedSubject: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Order Delivered Subject Prefix
                </label>
                <Input
                  value={form.orderDeliveredSubject || ""}
                  onChange={(e) => setForm({ ...form, orderDeliveredSubject: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Welcome Email Body Message
                </label>
                <Textarea
                  value={form.welcomeEmailBody || ""}
                  onChange={(e) => setForm({ ...form, welcomeEmailBody: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Email Footer Note
                </label>
                <Input
                  value={form.emailFooterText || ""}
                  onChange={(e) => setForm({ ...form, emailFooterText: e.target.value })}
                />
              </div>
            </div>
          </section>
        )}
      </form>
    </AdminShell>
  );
}
