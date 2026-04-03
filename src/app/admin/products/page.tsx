"use client";

import { useState, useEffect, useCallback } from "react";
import AdminTopbar from "@/components/layout/AdminTopbar";
import { formatPrice, slugify } from "@/lib/utils";
import type { Product, Category, FengShuiElement } from "@/types";

const ELEMENTS: FengShuiElement[] = ["Kim", "Moc", "Thuy", "Hoa", "Tho"];

const EMPTY_FORM = {
  name: "",
  slug: "",
  description: "",
  price: "",
  category_id: "",
  feng_shui_element: "" as FengShuiElement | "",
  color: "",
  stock: "",
  sku: "",
  images: "",
  size_options: "S,M,L",
  certification: "",
  is_active: true,
  is_featured: false,
};

type FormData = typeof EMPTY_FORM;

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const loadData = useCallback(() => {
    setLoading(true);
    Promise.all([
      fetch("/api/products?limit=50").then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
    ])
      .then(([productsRes, catsRes]) => {
        setProducts(productsRes.data ?? []);
        setTotal(productsRes.total ?? 0);
        setCategories(Array.isArray(catsRes) ? catsRes : []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Filtering ──
  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.sku ?? "").toLowerCase().includes(search.toLowerCase())
  );

  // ── Selection ──
  const toggleSelect = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  const toggleAll = () =>
    setSelected(
      selected.length === filtered.length ? [] : filtered.map((p) => p.id)
    );

  // ── Delete ──
  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    setSelected((prev) => prev.filter((x) => x !== id));
    loadData();
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Xóa ${selected.length} sản phẩm đã chọn?`)) return;
    await Promise.all(
      selected.map((id) => fetch(`/api/products/${id}`, { method: "DELETE" }))
    );
    setSelected([]);
    loadData();
  };

  // ── Status toggle ──
  const toggleStatus = async (product: Product) => {
    await fetch(`/api/products/${product.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !product.is_active }),
    });
    loadData();
  };

  // ── Modal helpers ──
  const openCreate = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setSaveError(null);
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      slug: product.slug,
      description: product.description ?? "",
      price: product.price.toString(),
      category_id: product.category_id ?? "",
      feng_shui_element: product.feng_shui_element ?? "",
      color: product.color ?? "",
      stock: product.stock.toString(),
      sku: product.sku ?? "",
      images: (product.images ?? []).join(", "),
      size_options: (product.size_options ?? ["S", "M", "L"]).join(","),
      certification: product.certification ?? "",
      is_active: product.is_active,
      is_featured: product.is_featured,
    });
    setSaveError(null);
    setModalOpen(true);
  };

  const handleFormChange = (
    field: keyof FormData,
    value: string | boolean
  ) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      // Auto-generate slug from name
      if (field === "name" && typeof value === "string" && !editingProduct) {
        next.slug = slugify(value);
      }
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);

    const payload = {
      name: form.name,
      slug: form.slug,
      description: form.description || undefined,
      price: parseInt(form.price, 10),
      category_id: form.category_id || undefined,
      feng_shui_element: form.feng_shui_element || undefined,
      color: form.color || undefined,
      stock: parseInt(form.stock, 10) || 0,
      sku: form.sku || undefined,
      images: form.images
        ? form.images.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
      size_options: form.size_options
        ? form.size_options.split(",").map((s) => s.trim()).filter(Boolean)
        : ["S", "M", "L"],
      certification: form.certification || undefined,
      is_active: form.is_active,
      is_featured: form.is_featured,
    };

    try {
      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : "/api/products";
      const method = editingProduct ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Lỗi không xác định");
      }

      setModalOpen(false);
      loadData();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Lỗi không xác định");
    } finally {
      setSaving(false);
    }
  };

  const lowStockCount = products.filter((p) => p.stock <= 3).length;

  return (
    <>
      <AdminTopbar placeholder="Tìm kiếm sản phẩm..." onSearch={setSearch} />

      <section className="p-12 space-y-10 relative">
        <div className="absolute inset-0 lingwen-pattern pointer-events-none" />

        {/* Header */}
        <div className="flex justify-between items-end relative z-10">
          <div className="space-y-1">
            <h2
              className="text-4xl font-bold text-on-surface tracking-tight"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              Danh Mục Sản Phẩm
            </h2>
            <p className="text-stone-500 text-sm">
              Quản lý và cập nhật các bảo vật trong bộ sưu tập Jade Narrative.
            </p>
          </div>
          <button
            onClick={openCreate}
            className="bg-gradient-to-br from-primary to-primary-container text-on-primary px-8 py-3 flex items-center gap-2 text-sm font-label uppercase tracking-widest hover:shadow-lg hover:shadow-primary/20 transition-all duration-300 group"
          >
            <span className="material-symbols-outlined group-hover:rotate-90 transition-transform duration-500">
              add
            </span>
            Thêm Sản Phẩm Mới
          </button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-12 gap-6 relative z-10">
          <div className="col-span-8 bg-surface-container-low p-8 relative overflow-hidden group">
            <div className="relative z-10">
              <span className="text-[10px] uppercase tracking-[0.2em] font-label text-primary font-bold">
                Tổng Sản Phẩm
              </span>
              <div className="mt-4">
                <span
                  className="text-5xl font-light"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {loading ? "—" : total.toLocaleString("vi-VN")}
                </span>
                <span className="text-xl ml-2 text-on-surface-variant">sản phẩm</span>
              </div>
            </div>
            <div className="absolute -right-4 -bottom-10 opacity-10 group-hover:opacity-20 transition-opacity duration-700">
              <span
                className="material-symbols-outlined text-[12rem] text-primary"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                diamond
              </span>
            </div>
          </div>

          <div className="col-span-4 bg-primary text-on-primary p-8 flex flex-col justify-between">
            <span className="text-[10px] uppercase tracking-[0.2em] font-label opacity-80">
              Sản phẩm sắp hết
            </span>
            <div
              className="text-6xl font-bold"
              style={{ fontFamily: "var(--font-headline)" }}
            >
              {loading ? "—" : lowStockCount}
            </div>
            <span className="text-xs opacity-70">Tồn kho ≤ 3 cái</span>
          </div>
        </div>

        {/* Table */}
        <div className="bg-surface-container-lowest relative z-10 shadow-sm">
          {loading ? (
            <div className="p-12 text-center text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl animate-spin block mb-2 text-primary">
                progress_activity
              </span>
              Đang tải...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container text-on-surface-variant/70">
                    <th className="p-6 w-12">
                      <input
                        className="border-outline accent-primary"
                        type="checkbox"
                        checked={
                          selected.length === filtered.length &&
                          filtered.length > 0
                        }
                        onChange={toggleAll}
                      />
                    </th>
                    <th className="p-6 font-label text-[10px] uppercase tracking-widest font-bold">
                      Hình ảnh
                    </th>
                    <th className="p-6 font-label text-[10px] uppercase tracking-widest font-bold">
                      Tên Sản Phẩm
                    </th>
                    <th className="p-6 font-label text-[10px] uppercase tracking-widest font-bold">
                      Danh Mục
                    </th>
                    <th className="p-6 font-label text-[10px] uppercase tracking-widest font-bold">
                      Tồn Kho
                    </th>
                    <th className="p-6 font-label text-[10px] uppercase tracking-widest font-bold">
                      Giá Niêm Yết
                    </th>
                    <th className="p-6 font-label text-[10px] uppercase tracking-widest font-bold">
                      Trạng Thái
                    </th>
                    <th className="p-6 font-label text-[10px] uppercase tracking-widest font-bold">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10">
                  {filtered.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-surface-container-low transition-colors duration-300"
                    >
                      <td className="p-6">
                        <input
                          className="border-outline accent-primary"
                          type="checkbox"
                          checked={selected.includes(product.id)}
                          onChange={() => toggleSelect(product.id)}
                        />
                      </td>
                      <td className="p-6">
                        <div className="w-16 h-20 bg-surface-container-highest overflow-hidden">
                          {product.images?.[0] ? (
                            <img
                              className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                              src={product.images[0]}
                              alt={product.name}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="material-symbols-outlined text-outline text-2xl">
                                image
                              </span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-6">
                        <div className="flex flex-col">
                          <span
                            className="font-bold text-emerald-900"
                            style={{ fontFamily: "var(--font-headline)" }}
                          >
                            {product.name}
                          </span>
                          <span className="text-[10px] text-stone-400 uppercase tracking-tighter">
                            SKU: {product.sku ?? "—"}
                          </span>
                        </div>
                      </td>
                      <td className="p-6">
                        <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest bg-emerald-50 text-emerald-800">
                          {(product as Product & { category?: { name: string } })
                            .category?.name ?? "—"}
                        </span>
                      </td>
                      <td className="p-6 text-sm text-stone-600">
                        <span
                          className={
                            product.stock <= 3 ? "text-error font-bold" : ""
                          }
                        >
                          {String(product.stock).padStart(2, "0")} cái
                        </span>
                      </td>
                      <td className="p-6 font-bold text-primary">
                        {formatPrice(product.price)}
                      </td>
                      <td className="p-6">
                        <button
                          onClick={() => toggleStatus(product)}
                          className="flex items-center gap-2"
                        >
                          <div
                            className={`w-1.5 h-1.5 rounded-full ${
                              product.is_active ? "bg-primary" : "bg-error"
                            }`}
                          />
                          <span
                            className={`text-xs font-medium ${
                              product.is_active ? "text-primary" : "text-error"
                            }`}
                          >
                            {product.is_active ? "Hoạt động" : "Tạm ngưng"}
                          </span>
                        </button>
                      </td>
                      <td className="p-6">
                        <div className="flex gap-4 text-stone-400">
                          <button
                            onClick={() => openEdit(product)}
                            className="hover:text-primary transition-colors"
                          >
                            <span className="material-symbols-outlined text-lg">
                              edit
                            </span>
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="hover:text-error transition-colors"
                          >
                            <span className="material-symbols-outlined text-lg">
                              delete
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="p-12 text-center text-on-surface-variant text-sm"
                      >
                        Không tìm thấy sản phẩm nào.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex justify-between items-center px-8 py-6 bg-surface-container-low border-t border-outline-variant/10">
            <span className="text-xs text-stone-500">
              Đang hiển thị{" "}
              <span className="font-bold text-emerald-900">{filtered.length}</span>{" "}
              của {total} sản phẩm
            </span>
          </div>
        </div>

        {/* Bulk action bar */}
        {selected.length > 0 && (
          <div className="fixed bottom-12 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md shadow-xl px-8 py-4 flex items-center gap-8 z-50">
            <span className="text-xs font-label uppercase tracking-widest text-emerald-900 font-bold">
              {String(selected.length).padStart(2, "0")} sản phẩm đã chọn
            </span>
            <div className="h-4 w-px bg-outline-variant/30" />
            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-2 text-xs font-label uppercase tracking-widest text-error hover:text-error/80 transition-colors"
            >
              <span className="material-symbols-outlined text-sm">delete</span>
              Xóa hàng loạt
            </button>
          </div>
        )}
      </section>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 overflow-y-auto py-8">
          <div className="bg-surface-container-lowest w-full max-w-2xl mx-4 shadow-2xl">
            {/* Modal header */}
            <div className="flex justify-between items-center px-8 py-6 border-b border-outline-variant/20">
              <h3
                className="text-xl font-bold"
                style={{ fontFamily: "var(--font-headline)" }}
              >
                {editingProduct ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="material-symbols-outlined text-outline hover:text-on-surface transition-colors"
              >
                close
              </button>
            </div>

            {/* Modal body */}
            <div className="px-8 py-6 space-y-6">
              {saveError && (
                <div className="bg-error-container text-on-error-container text-sm p-4 rounded-sm">
                  {saveError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-6">
                {/* Name */}
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    Tên sản phẩm *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleFormChange("name", e.target.value)}
                    className="w-full border border-outline-variant bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-primary"
                    placeholder="Vòng Ngọc Cẩm Thạch Loại A"
                  />
                </div>

                {/* Slug */}
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    Slug (URL)
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => handleFormChange("slug", e.target.value)}
                    className="w-full border border-outline-variant bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-primary font-mono"
                    placeholder="vong-ngoc-cam-thach-loai-a"
                  />
                </div>

                {/* Price */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    Giá (VND) *
                  </label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => handleFormChange("price", e.target.value)}
                    className="w-full border border-outline-variant bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-primary"
                    placeholder="12500000"
                  />
                </div>

                {/* Stock */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    Tồn kho
                  </label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) => handleFormChange("stock", e.target.value)}
                    className="w-full border border-outline-variant bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-primary"
                    placeholder="10"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    Danh mục
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) =>
                      handleFormChange("category_id", e.target.value)
                    }
                    className="w-full border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  >
                    <option value="">— Chọn danh mục —</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Feng shui element */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    Ngũ hành
                  </label>
                  <select
                    value={form.feng_shui_element}
                    onChange={(e) =>
                      handleFormChange(
                        "feng_shui_element",
                        e.target.value as FengShuiElement | ""
                      )
                    }
                    className="w-full border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  >
                    <option value="">— Chọn mệnh —</option>
                    {ELEMENTS.map((el) => (
                      <option key={el} value={el}>
                        {el}
                      </option>
                    ))}
                  </select>
                </div>

                {/* SKU */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => handleFormChange("sku", e.target.value)}
                    className="w-full border border-outline-variant bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-primary font-mono"
                    placeholder="JN-JAD-001"
                  />
                </div>

                {/* Color */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    Màu sắc
                  </label>
                  <input
                    type="text"
                    value={form.color}
                    onChange={(e) => handleFormChange("color", e.target.value)}
                    className="w-full border border-outline-variant bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-primary"
                    placeholder="Xanh ngọc"
                  />
                </div>

                {/* Size options */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    Kích cỡ (cách nhau bởi dấu phẩy)
                  </label>
                  <input
                    type="text"
                    value={form.size_options}
                    onChange={(e) =>
                      handleFormChange("size_options", e.target.value)
                    }
                    className="w-full border border-outline-variant bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-primary"
                    placeholder="S,M,L,XL"
                  />
                </div>

                {/* Images */}
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    URL hình ảnh (cách nhau bởi dấu phẩy)
                  </label>
                  <input
                    type="text"
                    value={form.images}
                    onChange={(e) => handleFormChange("images", e.target.value)}
                    className="w-full border border-outline-variant bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-primary"
                    placeholder="https://..., https://..."
                  />
                </div>

                {/* Description */}
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    Mô tả
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      handleFormChange("description", e.target.value)
                    }
                    rows={3}
                    className="w-full border border-outline-variant bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
                    placeholder="Mô tả chi tiết sản phẩm..."
                  />
                </div>

                {/* Certification */}
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    Chứng nhận
                  </label>
                  <input
                    type="text"
                    value={form.certification}
                    onChange={(e) =>
                      handleFormChange("certification", e.target.value)
                    }
                    className="w-full border border-outline-variant bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-primary"
                    placeholder="GIA, IGI, ..."
                  />
                </div>

                {/* Toggles */}
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={form.is_active}
                    onChange={(e) =>
                      handleFormChange("is_active", e.target.checked)
                    }
                    className="accent-primary"
                  />
                  <label
                    htmlFor="is_active"
                    className="text-sm font-medium cursor-pointer"
                  >
                    Đang hoạt động
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="is_featured"
                    checked={form.is_featured}
                    onChange={(e) =>
                      handleFormChange("is_featured", e.target.checked)
                    }
                    className="accent-primary"
                  />
                  <label
                    htmlFor="is_featured"
                    className="text-sm font-medium cursor-pointer"
                  >
                    Sản phẩm nổi bật
                  </label>
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div className="flex justify-end gap-4 px-8 py-5 border-t border-outline-variant/20">
              <button
                onClick={() => setModalOpen(false)}
                className="px-6 py-2 border border-outline-variant text-on-surface text-sm hover:border-primary transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.name || !form.price}
                className="px-8 py-2 bg-primary text-on-primary text-sm font-bold uppercase tracking-widest disabled:opacity-50 hover:bg-primary-container transition-colors"
              >
                {saving ? "Đang lưu..." : editingProduct ? "Cập nhật" : "Tạo mới"}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-12 p-12 bg-surface text-center">
        <div className="max-w-xs mx-auto space-y-4 opacity-40">
          <p className="italic text-emerald-900" style={{ fontFamily: "var(--font-headline)" }}>
            &ldquo;Nơi những mảnh ngọc kể câu chuyện vĩnh cửu.&rdquo;
          </p>
          <div className="w-12 h-px bg-emerald-900 mx-auto" />
          <p className="text-[10px] uppercase tracking-[0.3em] font-label">
            Jade Narrative Admin Suite
          </p>
        </div>
      </footer>
    </>
  );
}
