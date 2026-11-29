"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Upload, FolderTree } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { REGEX } from "@/lib/validators";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "", slug: "", image: "", sortOrder: "0" });
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const loadCategories = async () => {
    const res = await fetch("/api/categories");
    if (res.ok) setCategories((await res.json()).categories || []);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setForm((prev) => ({ ...prev, image: data.url }));
      }
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    if (!REGEX.NAME.test(form.name.trim())) {
      setError("Category name must be 2–60 letters.");
      return;
    }
    if (form.slug?.trim() && !REGEX.SLUG.test(form.slug.trim().toUpperCase())) {
      setError("Slug must contain only letters, numbers, and hyphens.");
      return;
    }
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to create category.");
      return;
    }
    setForm({ name: "", slug: "", image: "", sortOrder: "0" });
    loadCategories();
  };

  const toggleActive = async (c) => {
    await fetch("/api/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
    });
    loadCategories();
  };

  const deleteCategory = async (id) => {
    if (!confirm("Delete this category?")) return;
    await fetch(`/api/categories?id=${id}`, { method: "DELETE" });
    loadCategories();
  };

  return (
    <AdminShell title="Storefront Categories" subtitle="Catalog & Navigation">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Create Form */}
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs lg:col-span-5"
        >
          <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
            <FolderTree className="h-4 w-4 text-[#4F46E5]" />
            <h2 className="text-base font-semibold text-[#111827]">Add Category</h2>
          </div>

          {error && (
            <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#374151]">
              Display Name
            </label>
            <Input
              placeholder="e.g. Outerwear"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                Slug (auto if blank)
              </label>
              <Input
                placeholder="OUTERWEAR"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                Sort Order
              </label>
              <Input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#374151]">
              Category Cover Image
            </label>
            <Input
              placeholder="Paste image URL"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-xs font-semibold text-[#111827] hover:border-[#4F46E5]">
              <Upload className="h-3.5 w-3.5 text-[#4F46E5]" />
              {uploading ? "Uploading..." : "Upload Image"}
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
          </div>

          <Button type="submit" variant="brand" className="w-full">
            <Plus className="h-4 w-4" /> Create Category
          </Button>
        </form>

        {/* Category List */}
        <div className="space-y-3 lg:col-span-7">
          {categories.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-white py-16 text-center text-sm text-[#6B7280]">
              No categories yet. Add your first category on the left.
            </div>
          ) : (
            categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-2xs"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={
                      c.image ||
                      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=300"
                    }
                    alt={c.name}
                    className="h-12 w-12 shrink-0 rounded-lg border border-[#E5E7EB] object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#111827]">{c.name}</p>
                    <p className="truncate text-xs text-[#6B7280]">
                      Slug: <span className="font-mono">{c.slug}</span> &middot; Order:{" "}
                      <span className="tabular-nums">{c.sortOrder}</span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button onClick={() => toggleActive(c)}>
                    <Badge variant={c.isActive ? "success" : "secondary"}>
                      {c.isActive ? "ACTIVE" : "HIDDEN"}
                    </Badge>
                  </button>
                  <button
                    onClick={() => deleteCategory(c.id)}
                    className="rounded-lg p-2 text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                    aria-label="Delete category"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminShell>
  );
}
