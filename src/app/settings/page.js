"use client";

import { useEffect, useState } from "react";
import { Save, Globe, Mail, Sparkles } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";

const DEFAULT_FORM = {
  brandName: "ATELIER NOIR",
  announcementText: "Free express shipping on orders over ₹1,999 · Use code",
  announcementCode: "WELCOME10",
  footerAbout:
    "Architectural silhouettes crafted in heavyweight organic cotton, Japanese poplin, and merino wool. Designed in Mumbai for global wardrobes.",
  copyrightText: "ATELIER NOIR. ALL RIGHTS RESERVED.",
  heroEyebrow: "Season 04 Editorial",
  categoryTitle: "Shop by Category",
  newArrivalsTitle: "New Arrivals",
  trendingTitle: "Trending Now",
  testimonialsTitle: "Worn by the Discerning",
  trustBadges: [
    "Free express delivery on orders above ₹1,999",
    "14-day hassle-free returns & size exchanges",
    "Secure UPI, Cards, Netbanking & Cash on Delivery",
  ],
  testimonials: [
    { quote: "", author: "" },
    { quote: "", author: "" },
    { quote: "", author: "" },
  ],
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
  { id: "brand", label: "Brand & Chrome", icon: Globe },
  { id: "homepage", label: "Homepage CMS", icon: Sparkles },
  { id: "email", label: "Email & SMTP", icon: Mail },
];

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState("brand");
  const [form, setForm] = useState(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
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
          setForm((prev) => ({ ...prev, ...d.settings }));
        }
      })
      .catch(() => setErrorMsg("Could not reach /api/settings."));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    setErrorMsg("");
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
      subtitle="Global Content & SMTP"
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
        {/* Tab 1: Brand & Announcement Bar */}
        {activeTab === "brand" && (
          <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
            <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
              <Globe className="h-4 w-4 text-[#4F46E5]" />
              <h2 className="text-base font-semibold text-[#111827]">
                Brand & Storefront Chrome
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
                  Announcement Promo Code
                </label>
                <Input
                  value={form.announcementCode || ""}
                  onChange={(e) => setForm({ ...form, announcementCode: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                Top Announcement Bar Text
              </label>
              <Input
                value={form.announcementText || ""}
                onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

        {/* Tab 2: Homepage CMS */}
        {activeTab === "homepage" && (
          <section className="space-y-5 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
            <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
              <Sparkles className="h-4 w-4 text-[#4F46E5]" />
              <h2 className="text-base font-semibold text-[#111827]">
                Homepage Sections & Testimonials
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Hero Eyebrow Badge
                </label>
                <Input
                  value={form.heroEyebrow || ""}
                  onChange={(e) => setForm({ ...form, heroEyebrow: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Category Section Title
                </label>
                <Input
                  value={form.categoryTitle || ""}
                  onChange={(e) => setForm({ ...form, categoryTitle: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  New Arrivals Title
                </label>
                <Input
                  value={form.newArrivalsTitle || ""}
                  onChange={(e) => setForm({ ...form, newArrivalsTitle: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Trending Section Title
                </label>
                <Input
                  value={form.trendingTitle || ""}
                  onChange={(e) => setForm({ ...form, trendingTitle: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Testimonials Title
                </label>
                <Input
                  value={form.testimonialsTitle || ""}
                  onChange={(e) => setForm({ ...form, testimonialsTitle: e.target.value })}
                />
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
                      placeholder="Author (e.g. Rohan K., Mumbai)"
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
          </section>
        )}

        {/* Tab 3: Email & SMTP Settings */}
        {activeTab === "email" && (
          <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#4F46E5]" />
                <h2 className="text-base font-semibold text-[#111827]">
                  Automated Email & SMTP Configuration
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
                  Sender Display Name & Email (From)
                </label>
                <Input
                  placeholder="ATELIER NOIR <noreply@ateliernoir.com>"
                  value={form.smtpFrom || ""}
                  onChange={(e) => setForm({ ...form, smtpFrom: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Admin Order Alert Email (Receives new order &amp; return notifications; defaults to SMTP Username)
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
