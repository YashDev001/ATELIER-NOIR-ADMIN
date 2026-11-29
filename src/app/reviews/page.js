"use client";

import { useEffect, useState } from "react";
import {
  Star,
  Eye,
  Check,
  X,
  EyeOff,
  Trash2,
  ShieldCheck,
  Image as ImageIcon,
  Search,
  Sparkles,
} from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

const STATUS_BADGE = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  HIDDEN: "secondary",
};

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    withImages: 0,
  });
  const [products, setProducts] = useState([]);
  const [galleryCategories, setGalleryCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [rating, setRating] = useState("ALL");
  const [productId, setProductId] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Selection & Detail Modal
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeReview, setActiveReview] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editComment, setEditComment] = useState("");
  const [editNote, setEditNote] = useState("");
  const [promoteCatId, setPromoteCatId] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const loadReviews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "15",
        status,
        rating,
        productId,
      });
      if (search.trim()) params.set("search", search.trim());
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);

      const res = await fetch(`/api/reviews?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews || []);
        setStats(data.stats || {});
        setProducts(data.products || []);
        setTotalPages(data.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [page, status, rating, productId, dateFrom, dateTo]);

  useEffect(() => {
    fetch("/api/gallery-categories")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.categories) setGalleryCategories(d.categories);
      })
      .catch(() => {});
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadReviews();
  };

  const quickStatus = async (id, nextStatus) => {
    const res = await fetch(`/api/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) loadReviews();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this review and its uploaded images permanently?")) return;
    const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSelectedIds((prev) => prev.filter((x) => x !== id));
      if (activeReview?.id === id) setActiveReview(null);
      loadReviews();
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedIds.length === 0) return;
    if (action === "DELETE" && !confirm(`Delete ${selectedIds.length} selected reviews?`)) return;
    const res = await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, action }),
    });
    if (res.ok) {
      setSelectedIds([]);
      loadReviews();
    }
  };

  const openModal = (review) => {
    setActiveReview(review);
    setEditTitle(review.title || "");
    setEditComment(review.comment || "");
    setEditNote(review.moderationNote || "");
    setFeedback("");
  };

  const handleSaveModal = async (nextStatus) => {
    if (!activeReview) return;
    setSaving(true);
    setFeedback("");
    const res = await fetch(`/api/reviews/${activeReview.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: nextStatus || activeReview.status,
        title: editTitle,
        comment: editComment,
        moderationNote: editNote,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setActiveReview(null);
      loadReviews();
    } else {
      const data = await res.json();
      setFeedback(data.error || "Update failed.");
    }
  };

  const handlePromoteToGallery = async () => {
    if (!activeReview) return;
    setSaving(true);
    setFeedback("");
    const res = await fetch(`/api/reviews/${activeReview.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        promoteToGallery: true,
        galleryCategoryId: promoteCatId || null,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      setFeedback("Customer photos added to the public Lookbook Gallery.");
      setActiveReview((prev) => ({ ...prev, addedToGallery: true }));
      loadReviews();
    } else {
      setFeedback(data.error || "Could not add to gallery.");
    }
  };

  const toggleAll = (checked) => {
    setSelectedIds(checked ? reviews.map((r) => r.id) : []);
  };

  return (
    <AdminShell
      title="Customer Reviews"
      subtitle="Moderate verified customer reviews, photo uploads, and gallery promotions."
    >
      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
          <p className="text-xs text-[#6B7280]">Total Reviews</p>
          <p className="mt-1 tabular-nums text-2xl font-bold text-[#111827] dark:text-white">
            {stats.total || 0}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
          <p className="text-xs text-[#6B7280]">Pending</p>
          <p className="mt-1 tabular-nums text-2xl font-bold text-amber-600">
            {stats.pending || 0}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
          <p className="text-xs text-[#6B7280]">Approved</p>
          <p className="mt-1 tabular-nums text-2xl font-bold text-emerald-600">
            {stats.approved || 0}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
          <p className="text-xs text-[#6B7280]">Rejected</p>
          <p className="mt-1 tabular-nums text-2xl font-bold text-rose-600">
            {stats.rejected || 0}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
          <p className="text-xs text-[#6B7280]">With Photos</p>
          <p className="mt-1 tabular-nums text-2xl font-bold text-[#4F46E5]">
            {stats.withImages || 0}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-5 rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 gap-3 md:grid-cols-6">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, product, title..."
              className="pl-9"
            />
          </div>
          <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="HIDDEN">Hidden</option>
          </Select>
          <Select value={rating} onChange={(e) => { setRating(e.target.value); setPage(1); }}>
            <option value="ALL">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </Select>
          <Select value={productId} onChange={(e) => { setProductId(e.target.value); setPage(1); }}>
            <option value="ALL">All Products</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <Button type="submit" variant="brand">
            Apply
          </Button>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
          <span className="text-[#6B7280]">Date Range:</span>
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
            className="w-40"
          />
          <span className="text-[#6B7280]">to</span>
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
            className="w-40"
          />
        </div>
      </div>

      {/* Bulk Bar */}
      {selectedIds.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-3 text-xs">
          <span className="font-semibold text-[#4338CA]">
            {selectedIds.length} review(s) selected
          </span>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="brand" onClick={() => handleBulkAction("APPROVED")}>
              Approve Selected
            </Button>
            <Button size="sm" variant="outline" onClick={() => handleBulkAction("HIDDEN")}>
              Hide Selected
            </Button>
            <Button size="sm" variant="outline" onClick={() => handleBulkAction("REJECTED")}>
              Reject Selected
            </Button>
            <Button size="sm" variant="destructive" onClick={() => handleBulkAction("DELETE")}>
              Delete Selected
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white dark:border-[#1F2937] dark:bg-[#111827]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] uppercase tracking-wider text-[#6B7280] dark:border-[#1F2937] dark:bg-[#0B1120]">
            <tr>
              <th className="p-3.5">
                <input
                  type="checkbox"
                  checked={reviews.length > 0 && selectedIds.length === reviews.length}
                  onChange={(e) => toggleAll(e.target.checked)}
                />
              </th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Product</th>
              <th className="p-3.5">Rating</th>
              <th className="p-3.5">Title</th>
              <th className="p-3.5">Photos</th>
              <th className="p-3.5">Verified</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Date</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1F2937]">
            {loading ? (
              <tr>
                <td colSpan={10} className="p-8 text-center text-[#6B7280]">
                  Loading reviews...
                </td>
              </tr>
            ) : reviews.length === 0 ? (
              <tr>
                <td colSpan={10} className="p-8 text-center text-[#6B7280]">
                  No reviews match the current filters.
                </td>
              </tr>
            ) : (
              reviews.map((r) => (
                <tr key={r.id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937]/40">
                  <td className="p-3.5">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(r.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked ? [...prev, r.id] : prev.filter((x) => x !== r.id)
                        )
                      }
                    />
                  </td>
                  <td className="p-3.5 font-medium text-[#111827] dark:text-white">
                    {r.customerName}
                  </td>
                  <td className="max-w-[160px] truncate p-3.5 text-[#4B5563] dark:text-[#D1D5DB]">
                    {r.productName}
                  </td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      {r.rating} <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    </span>
                  </td>
                  <td className="max-w-[180px] truncate p-3.5">{r.title || "—"}</td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <ImageIcon className="h-3.5 w-3.5 text-[#6B7280]" />
                      {r.images?.length || 0}
                    </span>
                  </td>
                  <td className="p-3.5">
                    {r.isVerifiedPurchase ? (
                      <Badge variant="success">
                        <ShieldCheck className="h-3 w-3" /> Verified
                      </Badge>
                    ) : (
                      <span className="text-[#9CA3AF]">Unverified</span>
                    )}
                  </td>
                  <td className="p-3.5">
                    <Badge variant={STATUS_BADGE[r.status] || "secondary"}>{r.status}</Badge>
                  </td>
                  <td className="p-3.5 tabular-nums text-[#6B7280]">
                    {new Date(r.createdAt).toLocaleDateString("en-IN")}
                  </td>
                  <td className="p-3.5">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => openModal(r)}
                        title="View & Edit"
                        className="rounded-md p-1.5 text-[#4B5563] hover:bg-[#F3F4F6]"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => quickStatus(r.id, "APPROVED")}
                        title="Approve"
                        className="rounded-md p-1.5 text-emerald-600 hover:bg-emerald-50"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => quickStatus(r.id, "HIDDEN")}
                        title="Hide"
                        className="rounded-md p-1.5 text-amber-600 hover:bg-amber-50"
                      >
                        <EyeOff className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => quickStatus(r.id, "REJECTED")}
                        title="Reject"
                        className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(r.id)}
                        title="Delete"
                        className="rounded-md p-1.5 text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-xs">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-[#6B7280]">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* Review Moderation Modal */}
      <Modal
        open={Boolean(activeReview)}
        onClose={() => setActiveReview(null)}
        title="Review Details & Moderation"
        subtitle={activeReview ? `${activeReview.productName} · by ${activeReview.customerName}` : ""}
        maxWidth="max-w-2xl"
      >
        {activeReview && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <Badge variant={STATUS_BADGE[activeReview.status] || "secondary"}>
                  {activeReview.status}
                </Badge>
                {activeReview.isVerifiedPurchase && (
                  <Badge variant="success">Verified Purchase</Badge>
                )}
                {activeReview.galleryConsent && (
                  <Badge variant="brand">Gallery Consent Given</Badge>
                )}
              </div>
              <span className="text-[#6B7280]">
                {new Date(activeReview.createdAt).toLocaleString("en-IN")}
              </span>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Review Title</label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Review Description</label>
              <Textarea value={editComment} onChange={(e) => setEditComment(e.target.value)} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Internal Moderation Note</label>
              <Input
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                placeholder="Optional internal note..."
              />
            </div>

            {activeReview.images?.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-medium">
                  Uploaded Customer Photos ({activeReview.images.length})
                </p>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {activeReview.images.map((img, i) => (
                    <a
                      key={i}
                      href={img.url}
                      target="_blank"
                      rel="noreferrer"
                      className="aspect-square overflow-hidden rounded-lg border border-[#E5E7EB]"
                    >
                      <img src={img.url} alt="" className="h-full w-full object-cover" />
                    </a>
                  ))}
                </div>

                {activeReview.galleryConsent && !activeReview.addedToGallery && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3">
                    <Select
                      value={promoteCatId}
                      onChange={(e) => setPromoteCatId(e.target.value)}
                      className="w-48"
                    >
                      <option value="">Uncategorized</option>
                      {galleryCategories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </Select>
                    <Button
                      size="sm"
                      variant="brand"
                      disabled={saving}
                      onClick={handlePromoteToGallery}
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Add Photos to Public Gallery
                    </Button>
                  </div>
                )}
              </div>
            )}

            {feedback && (
              <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-xs">
                {feedback}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 border-t border-[#E5E7EB] pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={saving}
                onClick={() => handleSaveModal("HIDDEN")}
              >
                Hide
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={saving}
                onClick={() => handleSaveModal("REJECTED")}
              >
                Reject
              </Button>
              <Button
                variant="brand"
                size="sm"
                disabled={saving}
                onClick={() => handleSaveModal("APPROVED")}
              >
                Approve &amp; Save
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </AdminShell>
  );
}
