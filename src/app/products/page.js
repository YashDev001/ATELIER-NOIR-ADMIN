"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Edit2, Upload, Search } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

const EMPTY_FORM = {
  name: "",
  description: "",
  fabric: "",
  careInstructions: "",
  category: "STREETWEAR",
  price: "",
  compareAtPrice: "",
  images: [],
  status: "ACTIVE",
  isTrending: false,
  variants: [{ size: "M", colorName: "Black", colorHex: "#111111", sku: "", stock: 10 }],
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([
    { slug: "MEN", name: "MEN" },
    { slug: "WOMEN", name: "WOMEN" },
    { slug: "STREETWEAR", name: "STREETWEAR" },
    { slug: "ACCESSORIES", name: "ACCESSORIES" },
  ]);
  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);

  const loadProducts = async (signal) => {
    const res = await fetch("/api/products", { signal });
    if (res.ok) setProducts((await res.json()).products || []);
  };

  useEffect(() => {
    const controller = new AbortController();
    loadProducts(controller.signal).catch(() => {});
    fetch("/api/categories", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.categories?.length) setCategories(d.categories);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setFormError("");
    setForm({
      name: p.name,
      description: p.description,
      fabric: p.fabric || "",
      careInstructions: p.careInstructions || "",
      category: p.category,
      price: String(p.price),
      compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : "",
      images: p.images || [],
      status: p.status,
      isTrending: p.isTrending,
      variants: p.variants.length
        ? p.variants.map((v) => ({
            size: v.size,
            colorName: v.colorName,
            colorHex: v.colorHex,
            sku: v.sku,
            stock: v.stock,
          }))
        : EMPTY_FORM.variants,
    });
    setModalOpen(true);
  };

  const handleCloudinaryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (res.ok && data.url) {
          setForm((prev) => ({ ...prev, images: [...prev.images, data.url] }));
        }
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim() || !form.price) {
      setFormError("Product name, description, and price are required.");
      return;
    }
    setFormError("");
    const url = editingId ? `/api/products/${editingId}` : "/api/products";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setModalOpen(false);
      loadProducts();
    } else {
      const data = await res.json();
      setFormError(data.error || "Failed to save product.");
    }
  };

  const toggleStatus = async (p) => {
    await fetch(`/api/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: p.status === "ACTIVE" ? "DRAFT" : "ACTIVE" }),
    });
    loadProducts();
  };

  const deleteProduct = async (id) => {
    if (!confirm("Delete this product permanently?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    loadProducts();
  };

  const filtered = products.filter((p) => {
    if (statusTab !== "ALL" && p.status !== statusTab) return false;
    if (search.trim() && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <AdminShell
      title="Products & Inventory"
      subtitle="Catalog Management"
      actions={
        <Button variant="brand" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Product
        </Button>
      }
    >
      {/* Top Action Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white p-1">
          {["ALL", "ACTIVE", "DRAFT"].map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusTab(tab)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                statusTab === tab
                  ? "bg-[#111827] text-white"
                  : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="pl-9"
          />
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {filtered.map((p) => {
          const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
          return (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white p-3.5 shadow-2xs"
            >
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={p.images?.[0] || "https://via.placeholder.com/48"}
                  alt=""
                  className="h-14 w-12 shrink-0 rounded-lg border border-[#E5E7EB] object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#111827]">{p.name}</p>
                  <p className="tabular-nums text-xs text-[#6B7280]">
                    {formatPrice(p.price)} &middot; {totalStock} in stock
                  </p>
                  <div className="mt-1">
                    <button onClick={() => toggleStatus(p)}>
                      <Badge variant={p.status === "ACTIVE" ? "success" : "secondary"}>
                        {p.status}
                      </Badge>
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  onClick={() => openEdit(p)}
                  className="rounded-lg p-2 text-[#4B5563] hover:bg-[#EEF2FF] hover:text-[#4F46E5]"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => deleteProduct(p.id)}
                  className="rounded-lg p-2 text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white shadow-2xs md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 border-b border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
            <tr>
              <th className="px-5 py-3.5">Product</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5 text-right">Price</th>
              <th className="px-5 py-3.5 text-right">Stock</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {filtered.map((p) => {
              const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
              return (
                <tr key={p.id} className="transition hover:bg-[#F9FAFB]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images?.[0] || "https://via.placeholder.com/48"}
                        alt=""
                        className="h-12 w-10 rounded-lg border border-[#E5E7EB] bg-[#F3F4F6] object-cover"
                      />
                      <div>
                        <p className="font-semibold text-[#111827]">{p.name}</p>
                        <p className="text-xs text-[#6B7280]">{p.variants.length} variants</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-[#4B5563]">
                    {p.category}
                  </td>
                  <td className="tabular-nums px-5 py-4 text-right font-semibold text-[#111827]">
                    {formatPrice(p.price)}
                  </td>
                  <td className="tabular-nums px-5 py-4 text-right text-[#374151]">
                    {totalStock}
                  </td>
                  <td className="px-5 py-4">
                    <button onClick={() => toggleStatus(p)}>
                      <Badge variant={p.status === "ACTIVE" ? "success" : "secondary"}>
                        {p.status}
                      </Badge>
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => openEdit(p)}
                        className="rounded-lg p-2 text-[#4B5563] transition hover:bg-[#EEF2FF] hover:text-[#4F46E5]"
                        title="Edit product"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="rounded-lg p-2 text-[#6B7280] transition hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                        title="Delete product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Grouped Form Modal with Sticky Footer */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Product" : "Create New Product"}
        subtitle="Fill in product details, media, pricing, and inventory variants."
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-6">
          {formError && (
            <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
              {formError}
            </div>
          )}

          {/* Card 1: Basic Details */}
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]/60 p-4 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111827]">
              1. Basic Details
            </h4>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Product Name
                </label>
                <Input
                  placeholder="Heavyweight Boxy Hoodie"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Category
                </label>
                <Select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name} ({c.slug})
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                Description
              </label>
              <Textarea
                placeholder="Editorial description..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                placeholder="Fabric (e.g. 100% Organic Cotton)"
                value={form.fabric}
                onChange={(e) => setForm({ ...form, fabric: e.target.value })}
              />
              <Input
                placeholder="Care instructions"
                value={form.careInstructions}
                onChange={(e) => setForm({ ...form, careInstructions: e.target.value })}
              />
            </div>
          </div>

          {/* Card 2: Pricing & Visibility */}
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]/60 p-4 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111827]">
              2. Pricing & Visibility
            </h4>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Selling Price (₹)
                </label>
                <Input
                  type="number"
                  placeholder="3499"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                  Compare At MRP (₹, optional)
                </label>
                <Input
                  type="number"
                  placeholder="4499"
                  value={form.compareAtPrice}
                  onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                />
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-[#374151]">
              <input
                type="checkbox"
                checked={form.isTrending}
                onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
                className="h-4 w-4 rounded accent-[#4F46E5]"
              />
              Feature in Trending Now section
            </label>
          </div>

          {/* Card 3: Media Upload */}
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]/60 p-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111827]">
              3. Media Upload
            </h4>
            <div className="flex flex-wrap gap-3">
              {form.images.map((img, i) => (
                <div
                  key={i}
                  className="relative h-20 w-16 overflow-hidden rounded-lg border border-[#E5E7EB] bg-white"
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        images: form.images.filter((_, idx) => idx !== i),
                      })
                    }
                    className="absolute right-1 top-1 rounded-full bg-[#111827]/80 px-1.5 text-[10px] text-white"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] shadow-2xs transition hover:border-[#4F46E5]">
                <Upload className="h-4 w-4 text-[#4F46E5]" />
                {uploading ? "Uploading..." : "Upload to Cloudinary"}
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleCloudinaryUpload}
                  className="hidden"
                />
              </label>
              <Input
                placeholder="Or paste image URL"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                className="h-9 flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!imageUrlInput.trim()) return;
                  setForm({ ...form, images: [...form.images, imageUrlInput.trim()] });
                  setImageUrlInput("");
                }}
              >
                Add URL
              </Button>
            </div>
          </div>

          {/* Card 4: Variants */}
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111827]">
                4. Variants (Size, Color, SKU & Stock)
              </h4>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setForm({
                    ...form,
                    variants: [
                      ...form.variants,
                      { size: "L", colorName: "Black", colorHex: "#111111", sku: "", stock: 10 },
                    ],
                  })
                }
              >
                + Add Variant
              </Button>
            </div>
            <div className="space-y-2">
              {form.variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  <Input
                    placeholder="Size"
                    value={v.size}
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx].size = e.target.value;
                      setForm({ ...form, variants: next });
                    }}
                  />
                  <Input
                    placeholder="Color"
                    value={v.colorName}
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx].colorName = e.target.value;
                      setForm({ ...form, variants: next });
                    }}
                  />
                  <Input
                    type="color"
                    value={v.colorHex}
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx].colorHex = e.target.value;
                      setForm({ ...form, variants: next });
                    }}
                    className="p-1"
                  />
                  <Input
                    placeholder="SKU"
                    value={v.sku}
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx].sku = e.target.value;
                      setForm({ ...form, variants: next });
                    }}
                  />
                  <Input
                    type="number"
                    placeholder="Stock"
                    value={v.stock}
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx].stock = Number(e.target.value);
                      setForm({ ...form, variants: next });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Sticky Discard / Save Bar */}
          <div className="sticky -bottom-6 -mx-6 flex items-center justify-end gap-3 border-t border-[#E5E7EB] bg-white px-6 py-4">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Discard
            </Button>
            <Button type="submit" variant="brand">
              {editingId ? "Save Changes" : "Publish Product"}
            </Button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
