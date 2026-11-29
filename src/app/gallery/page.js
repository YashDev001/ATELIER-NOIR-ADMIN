"use client";

import { useEffect, useState } from "react";
import {
  Upload,
  Plus,
  Trash2,
  Edit3,
  Star,
  Eye,
  EyeOff,
  Save,
  Search,
  FolderTree,
  Sliders,
  Images,
} from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

export default function AdminGalleryPage() {
  const [tab, setTab] = useState("IMAGES"); // IMAGES | CATEGORIES | CONTROLS
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    draft: 0,
    featured: 0,
    totalCategories: 0,
  });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  // Upload & Create Modal
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingUploads, setPendingUploads] = useState([]);
  const [uploadCategory, setUploadCategory] = useState("");
  const [uploadStatus, setUploadStatus] = useState("PUBLISHED");
  const [uploadFeatured, setUploadFeatured] = useState(false);
  const [orderEdits, setOrderEdits] = useState({});

  // Edit Image Modal
  const [editingImage, setEditingImage] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    altText: "",
    categoryId: "",
    isFeatured: false,
    status: "PUBLISHED",
    displayOrder: 0,
  });

  // Category Form
  const [catForm, setCatForm] = useState({
    name: "",
    description: "",
    displayOrder: 0,
    isActive: true,
  });
  const [editingCatId, setEditingCatId] = useState(null);

  // Display Controls (SiteSettings)
  const [controls, setControls] = useState({
    galleryTitle: "The Atelier Lookbook",
    gallerySubtitle: "",
    allowReviewImagesInGallery: false,
    maxReviewImageSizeMb: 5,
  });
  const [controlsMsg, setControlsMsg] = useState("");

  const loadGallery = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        categoryId: categoryFilter,
        limit: "60",
      });
      if (search.trim()) params.set("search", search.trim());
      const res = await fetch(`/api/gallery?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setImages(data.images || []);
        setCategories(data.categories || []);
        setStats(data.stats || {});
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGallery();
  }, [statusFilter, categoryFilter]);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) {
          setControls({
            galleryTitle: d.settings.galleryTitle || "The Atelier Lookbook",
            gallerySubtitle: d.settings.gallerySubtitle || "",
            allowReviewImagesInGallery: Boolean(d.settings.allowReviewImagesInGallery),
            maxReviewImageSizeMb: d.settings.maxReviewImageSizeMb || 5,
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleFilesUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("folder", "atelier-noir/gallery");
      files.forEach((f) => fd.append("files", f));
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      const uploaded = data.images || (data.url ? [data] : []);
      setPendingUploads((prev) => [
        ...prev,
        ...uploaded.map((u, i) => ({
          imageUrl: u.url,
          publicId: u.publicId || "",
          title: "",
          description: "",
          altText: "ATELIER NOIR Lookbook",
          displayOrder: prev.length + i,
        })),
      ]);
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSaveUploads = async () => {
    if (pendingUploads.length === 0) return;
    setUploading(true);
    const items = pendingUploads.map((item) => ({
      ...item,
      categoryId: uploadCategory || null,
      status: uploadStatus,
      isFeatured: uploadFeatured,
    }));
    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    setUploading(false);
    if (res.ok) {
      setPendingUploads([]);
      setUploadModalOpen(false);
      loadGallery();
    }
  };

  const openEditImage = (img) => {
    setEditingImage(img);
    setEditForm({
      title: img.title || "",
      description: img.description || "",
      altText: img.altText || "",
      categoryId: img.categoryId?._id || img.categoryId || "",
      isFeatured: Boolean(img.isFeatured),
      status: img.status || "PUBLISHED",
      displayOrder: img.displayOrder || 0,
    });
  };

  const handleUpdateImage = async (e) => {
    e.preventDefault();
    if (!editingImage) return;
    const res = await fetch(`/api/gallery/${editingImage.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    if (res.ok) {
      setEditingImage(null);
      loadGallery();
    }
  };

  const toggleImageStatus = async (img) => {
    const next = img.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    await fetch(`/api/gallery/${img.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    loadGallery();
  };

  const toggleImageFeatured = async (img) => {
    await fetch(`/api/gallery/${img.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: !img.isFeatured }),
    });
    loadGallery();
  };

  const deleteImage = async (id) => {
    if (!confirm("Delete this gallery image permanently?")) return;
    const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
    if (res.ok) loadGallery();
  };

  const saveDisplayOrders = async () => {
    const orders = Object.entries(orderEdits).map(([id, displayOrder]) => ({
      id,
      displayOrder: Number(displayOrder) || 0,
    }));
    if (orders.length === 0) return;
    await fetch("/api/gallery", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orders }),
    });
    setOrderEdits({});
    loadGallery();
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    const url = editingCatId
      ? `/api/gallery-categories/${editingCatId}`
      : "/api/gallery-categories";
    const method = editingCatId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(catForm),
    });
    if (res.ok) {
      setCatForm({ name: "", description: "", displayOrder: 0, isActive: true });
      setEditingCatId(null);
      loadGallery();
    }
  };

  const toggleCategoryActive = async (cat) => {
    await fetch(`/api/gallery-categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    loadGallery();
  };

  const deleteCategory = async (id) => {
    if (!confirm("Delete this gallery category? Existing images will become uncategorized.")) return;
    await fetch(`/api/gallery-categories/${id}`, { method: "DELETE" });
    loadGallery();
  };

  const saveControls = async (e) => {
    e.preventDefault();
    setControlsMsg("");
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(controls),
    });
    if (res.ok) setControlsMsg("Gallery display controls saved.");
  };

  return (
    <AdminShell
      title="Gallery Management"
      subtitle="Curate editorial lookbook imagery, categories, and public display controls."
      actions={
        <Button variant="brand" onClick={() => setUploadModalOpen(true)}>
          <Plus className="h-4 w-4" /> Upload Images
        </Button>
      }
    >
      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
          <p className="text-xs text-[#6B7280]">Total Images</p>
          <p className="mt-1 tabular-nums text-2xl font-bold">{stats.total || 0}</p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
          <p className="text-xs text-[#6B7280]">Published</p>
          <p className="mt-1 tabular-nums text-2xl font-bold text-emerald-600">
            {stats.published || 0}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
          <p className="text-xs text-[#6B7280]">Drafts</p>
          <p className="mt-1 tabular-nums text-2xl font-bold text-amber-600">{stats.draft || 0}</p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
          <p className="text-xs text-[#6B7280]">Featured</p>
          <p className="mt-1 tabular-nums text-2xl font-bold text-[#4F46E5]">
            {stats.featured || 0}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
          <p className="text-xs text-[#6B7280]">Categories</p>
          <p className="mt-1 tabular-nums text-2xl font-bold">{stats.totalCategories || 0}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-[#E5E7EB] pb-3">
        <Button
          size="sm"
          variant={tab === "IMAGES" ? "brand" : "outline"}
          onClick={() => setTab("IMAGES")}
        >
          <Images className="h-4 w-4" /> Gallery Images
        </Button>
        <Button
          size="sm"
          variant={tab === "CATEGORIES" ? "brand" : "outline"}
          onClick={() => setTab("CATEGORIES")}
        >
          <FolderTree className="h-4 w-4" /> Categories
        </Button>
        <Button
          size="sm"
          variant={tab === "CONTROLS" ? "brand" : "outline"}
          onClick={() => setTab("CONTROLS")}
        >
          <Sliders className="h-4 w-4" /> Display Controls
        </Button>
      </div>

      {/* TAB 1: IMAGES */}
      {tab === "IMAGES" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadGallery();
              }}
              className="flex flex-1 flex-wrap gap-3"
            >
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search title, caption, alt text..."
                  className="pl-9"
                />
              </div>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-40"
              >
                <option value="ALL">All Statuses</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </Select>
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-44"
              >
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <Button type="submit" variant="outline">
                Search
              </Button>
            </form>

            {Object.keys(orderEdits).length > 0 && (
              <Button variant="brand" size="sm" onClick={saveDisplayOrders}>
                <Save className="h-3.5 w-3.5" /> Save Display Order
              </Button>
            )}
          </div>

          {loading ? (
            <p className="text-sm text-[#6B7280]">Loading gallery images...</p>
          ) : images.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-white p-12 text-center text-sm text-[#6B7280]">
              No gallery images yet. Click &ldquo;Upload Images&rdquo; to curate your lookbook.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white"
                >
                  <div className="relative aspect-[4/5] bg-[#F3F4F6]">
                    <img
                      src={img.imageUrl}
                      alt={img.altText || img.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute left-2.5 top-2.5 flex gap-1.5">
                      <Badge variant={img.status === "PUBLISHED" ? "success" : "warning"}>
                        {img.status}
                      </Badge>
                      {img.isFeatured && <Badge variant="brand">Featured</Badge>}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4F46E5]">
                        {img.categoryName}
                      </p>
                      <h3 className="mt-0.5 truncate text-sm font-semibold text-[#111827]">
                        {img.title || "Untitled Look"}
                      </h3>
                      {img.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-[#6B7280]">
                          {img.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3">
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-[#6B7280]">Order:</span>
                        <input
                          type="number"
                          className="w-14 rounded border border-[#E5E7EB] px-1.5 py-0.5 text-xs"
                          value={
                            orderEdits[img.id] !== undefined
                              ? orderEdits[img.id]
                              : img.displayOrder || 0
                          }
                          onChange={(e) =>
                            setOrderEdits((prev) => ({ ...prev, [img.id]: e.target.value }))
                          }
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleImageFeatured(img)}
                          title="Toggle Featured"
                          className={`rounded p-1.5 ${
                            img.isFeatured ? "text-[#4F46E5]" : "text-[#9CA3AF]"
                          } hover:bg-[#F3F4F6]`}
                        >
                          <Star className={`h-4 w-4 ${img.isFeatured ? "fill-current" : ""}`} />
                        </button>
                        <button
                          onClick={() => toggleImageStatus(img)}
                          title={img.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                          className="rounded p-1.5 text-[#4B5563] hover:bg-[#F3F4F6]"
                        >
                          {img.status === "PUBLISHED" ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <EyeOff className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          onClick={() => openEditImage(img)}
                          title="Edit"
                          className="rounded p-1.5 text-[#4B5563] hover:bg-[#F3F4F6]"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deleteImage(img.id)}
                          title="Delete"
                          className="rounded p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CATEGORIES */}
      {tab === "CATEGORIES" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveCategory}
            className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 lg:col-span-4"
          >
            <h3 className="text-base font-semibold">
              {editingCatId ? "Edit Gallery Category" : "Create Gallery Category"}
            </h3>
            <div>
              <label className="mb-1 block text-xs font-medium">Category Name</label>
              <Input
                value={catForm.name}
                onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                placeholder="e.g. Editorial, Streetwear, Customer Looks"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Description</label>
              <Textarea
                value={catForm.description}
                onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                placeholder="Optional category description..."
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Display Order</label>
              <Input
                type="number"
                value={catForm.displayOrder}
                onChange={(e) => setCatForm({ ...catForm, displayOrder: Number(e.target.value) })}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="brand" className="flex-1">
                {editingCatId ? "Update Category" : "Create Category"}
              </Button>
              {editingCatId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingCatId(null);
                    setCatForm({ name: "", description: "", displayOrder: 0, isActive: true });
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>

          <div className="overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white lg:col-span-8">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] uppercase text-[#6B7280]">
                <tr>
                  <th className="p-3.5">Name</th>
                  <th className="p-3.5">Slug</th>
                  <th className="p-3.5">Order</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="p-3.5 font-semibold text-[#111827]">{cat.name}</td>
                    <td className="p-3.5 text-[#6B7280]">{cat.slug}</td>
                    <td className="p-3.5 tabular-nums">{cat.displayOrder}</td>
                    <td className="p-3.5">
                      <Badge variant={cat.isActive ? "success" : "secondary"}>
                        {cat.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="p-3.5">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleCategoryActive(cat)}
                        >
                          {cat.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setCatForm({
                              name: cat.name,
                              description: cat.description || "",
                              displayOrder: cat.displayOrder || 0,
                              isActive: cat.isActive,
                            });
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteCategory(cat.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: DISPLAY CONTROLS */}
      {tab === "CONTROLS" && (
        <form
          onSubmit={saveControls}
          className="max-w-2xl space-y-5 rounded-xl border border-[#E5E7EB] bg-white p-6"
        >
          <h3 className="text-base font-semibold">Public Gallery &amp; Review Controls</h3>
          <div>
            <label className="mb-1 block text-xs font-medium">Gallery Page Title</label>
            <Input
              value={controls.galleryTitle}
              onChange={(e) => setControls({ ...controls, galleryTitle: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Gallery Page Subtitle</label>
            <Textarea
              value={controls.gallerySubtitle}
              onChange={(e) => setControls({ ...controls, gallerySubtitle: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">
              Max Customer Review Image Size (MB)
            </label>
            <Input
              type="number"
              min={1}
              max={15}
              value={controls.maxReviewImageSizeMb}
              onChange={(e) =>
                setControls({ ...controls, maxReviewImageSizeMb: Number(e.target.value) })
              }
            />
          </div>
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={controls.allowReviewImagesInGallery}
              onChange={(e) =>
                setControls({ ...controls, allowReviewImagesInGallery: e.target.checked })
              }
              className="h-4 w-4 rounded accent-[#4F46E5]"
            />
            <span>
              Allow consented customer review photos to be promoted to the public Lookbook Gallery
            </span>
          </label>

          {controlsMsg && (
            <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-xs text-[#047857]">
              {controlsMsg}
            </div>
          )}

          <Button type="submit" variant="brand">
            Save Display Controls
          </Button>
        </form>
      )}

      {/* UPLOAD MODAL */}
      <Modal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Upload Gallery Images"
        subtitle="Upload single or multiple fashion photographs to Cloudinary."
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D1D5DB] bg-[#F9FAFB] p-6 text-center transition hover:border-[#4F46E5]">
            <Upload className="h-6 w-6 text-[#4F46E5]" />
            <span className="mt-2 text-sm font-medium">
              {uploading ? "Uploading..." : "Click to select single or multiple images"}
            </span>
            <span className="mt-1 text-xs text-[#6B7280]">JPG, PNG, WebP up to 8MB each</span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFilesUpload}
              className="hidden"
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Select value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)}>
              <option value="">Uncategorized</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Select value={uploadStatus} onChange={(e) => setUploadStatus(e.target.value)}>
              <option value="PUBLISHED">Publish Immediately</option>
              <option value="DRAFT">Save as Draft</option>
            </Select>
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={uploadFeatured}
                onChange={(e) => setUploadFeatured(e.target.checked)}
              />
              Mark as Featured
            </label>
          </div>

          {pendingUploads.length > 0 && (
            <div className="max-h-64 space-y-3 overflow-y-auto">
              {pendingUploads.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-lg border border-[#E5E7EB] p-3"
                >
                  <img
                    src={item.imageUrl}
                    alt=""
                    className="h-16 w-14 shrink-0 rounded object-cover"
                  />
                  <div className="flex-1 space-y-2">
                    <Input
                      placeholder="Image title"
                      value={item.title}
                      onChange={(e) =>
                        setPendingUploads((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, title: e.target.value } : p))
                        )
                      }
                    />
                    <Input
                      placeholder="Caption / description (optional)"
                      value={item.description}
                      onChange={(e) =>
                        setPendingUploads((prev) =>
                          prev.map((p, i) =>
                            i === idx ? { ...p, description: e.target.value } : p
                          )
                        )
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setUploadModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="brand"
              disabled={uploading || pendingUploads.length === 0}
              onClick={handleSaveUploads}
            >
              Save {pendingUploads.length} Image(s)
            </Button>
          </div>
        </div>
      </Modal>

      {/* EDIT IMAGE MODAL */}
      <Modal
        open={Boolean(editingImage)}
        onClose={() => setEditingImage(null)}
        title="Edit Gallery Image"
      >
        <form onSubmit={handleUpdateImage} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Title</label>
            <Input
              value={editForm.title}
              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Description</label>
            <Textarea
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Alt Text</label>
            <Input
              value={editForm.altText}
              onChange={(e) => setEditForm({ ...editForm, altText: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Category</label>
              <Select
                value={editForm.categoryId}
                onChange={(e) => setEditForm({ ...editForm, categoryId: e.target.value })}
              >
                <option value="">Uncategorized</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Status</label>
              <Select
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
              >
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </Select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={editForm.isFeatured}
              onChange={(e) => setEditForm({ ...editForm, isFeatured: e.target.checked })}
            />
            Featured in Gallery
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditingImage(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
