"use client";

import { useEffect, useState } from "react";
import { Trash2, Tag, Image as ImageIcon } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { REGEX } from "@/lib/validators";

export default function AdminMarketingPage() {
  const [coupons, setCoupons] = useState([]);
  const [banners, setBanners] = useState([]);

  const [couponForm, setCouponForm] = useState({
    code: "",
    discountType: "PERCENTAGE",
    discountValue: "",
    minCartValue: "999",
    maxUsage: "100",
    expiresAt: "",
  });

  const [bannerForm, setBannerForm] = useState({
    title: "",
    subtitle: "",
    ctaText: "Explore Collection",
    ctaLink: "/shop",
    imageUrl: "",
  });

  const loadAll = async () => {
    const [cRes, bRes] = await Promise.all([fetch("/api/coupons"), fetch("/api/banners")]);
    if (cRes.ok) setCoupons((await cRes.json()).coupons || []);
    if (bRes.ok) setBanners((await bRes.json()).banners || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const createCoupon = async (e) => {
    e.preventDefault();
    if (!REGEX.COUPON.test(couponForm.code.trim().toUpperCase())) {
      alert("Coupon code must be 3–20 alphanumeric characters (A–Z, 0–9, _, -).");
      return;
    }
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(couponForm),
    });
    if (res.ok) {
      setCouponForm({
        code: "",
        discountType: "PERCENTAGE",
        discountValue: "",
        minCartValue: "999",
        maxUsage: "100",
        expiresAt: "",
      });
      loadAll();
    }
  };

  const deleteCoupon = async (id) => {
    await fetch(`/api/coupons?id=${id}`, { method: "DELETE" });
    loadAll();
  };

  const createBanner = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bannerForm),
    });
    if (res.ok) {
      setBannerForm({
        title: "",
        subtitle: "",
        ctaText: "Explore Collection",
        ctaLink: "/shop",
        imageUrl: "",
      });
      loadAll();
    }
  };

  const toggleBanner = async (b) => {
    await fetch("/api/banners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: b.id, isActive: !b.isActive }),
    });
    loadAll();
  };

  const deleteBanner = async (id) => {
    await fetch(`/api/banners?id=${id}`, { method: "DELETE" });
    loadAll();
  };

  return (
    <AdminShell title="Coupons & Hero Banners" subtitle="Marketing">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section className="space-y-6">
          <form
            onSubmit={createCoupon}
            className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs"
          >
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-[#4F46E5]" />
              <h2 className="text-base font-semibold text-[#111827]">
                Create Discount Code
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                placeholder="Code (e.g. FESTIVE20)"
                value={couponForm.code}
                onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                required
              />
              <Select
                value={couponForm.discountType}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, discountType: e.target.value })
                }
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FLAT">Flat Amount (₹)</option>
              </Select>
              <Input
                type="number"
                placeholder="Discount Value"
                value={couponForm.discountValue}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, discountValue: e.target.value })
                }
                required
              />
              <Input
                type="number"
                placeholder="Min Cart Value (₹)"
                value={couponForm.minCartValue}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, minCartValue: e.target.value })
                }
              />
              <Input
                type="number"
                placeholder="Max Usage"
                value={couponForm.maxUsage}
                onChange={(e) => setCouponForm({ ...couponForm, maxUsage: e.target.value })}
              />
              <Input
                type="date"
                value={couponForm.expiresAt}
                onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })}
              />
            </div>
            <Button type="submit" variant="brand" className="w-full">
              Create Coupon
            </Button>
          </form>

          <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white shadow-2xs">
            {coupons.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-bold tracking-wide text-[#111827]">{c.code}</p>
                  <p className="tabular-nums text-xs text-[#6B7280]">
                    {c.discountType === "PERCENTAGE"
                      ? `${c.discountValue}% off`
                      : `₹${c.discountValue} off`}{" "}
                    &middot; Min ₹{c.minCartValue} &middot; Used {c.usedCount}/
                    {c.maxUsage || "∞"}
                  </p>
                </div>
                <button
                  onClick={() => deleteCoupon(c.id)}
                  className="rounded-lg p-2 text-[#9CA3AF] transition hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <form
            onSubmit={createBanner}
            className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs"
          >
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-[#4F46E5]" />
              <h2 className="text-base font-semibold text-[#111827]">
                Add Homepage Hero Banner
              </h2>
            </div>
            <Input
              placeholder="Headline Title"
              value={bannerForm.title}
              onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
              required
            />
            <Input
              placeholder="Subtitle"
              value={bannerForm.subtitle}
              onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
              required
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                placeholder="CTA Text"
                value={bannerForm.ctaText}
                onChange={(e) => setBannerForm({ ...bannerForm, ctaText: e.target.value })}
              />
              <Input
                placeholder="CTA Link (/shop)"
                value={bannerForm.ctaLink}
                onChange={(e) => setBannerForm({ ...bannerForm, ctaLink: e.target.value })}
              />
            </div>
            <Input
              placeholder="Hero Image URL"
              value={bannerForm.imageUrl}
              onChange={(e) => setBannerForm({ ...bannerForm, imageUrl: e.target.value })}
              required
            />
            <Button type="submit" variant="brand" className="w-full">
              Publish Banner
            </Button>
          </form>

          <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white shadow-2xs">
            {banners.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <img
                    src={b.imageUrl}
                    alt=""
                    className="h-12 w-20 rounded-lg border border-[#E5E7EB] object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#111827]">{b.title}</p>
                    <p className="text-xs text-[#6B7280]">{b.ctaLink}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => toggleBanner(b)}>
                    <Badge variant={b.isActive ? "success" : "secondary"}>
                      {b.isActive ? "ACTIVE" : "HIDDEN"}
                    </Badge>
                  </button>
                  <button
                    onClick={() => deleteBanner(b.id)}
                    className="rounded-lg p-2 text-[#9CA3AF] transition hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
