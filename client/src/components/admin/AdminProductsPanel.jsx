import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconPencil,
  IconPlus,
  IconSearch,
  IconStarFilled,
  IconTrash,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import api from "@/lib/axios";
import { formatPrice, formatRating, normalizeImageUrl } from "@/lib/format";

const EMPTY_FORM = {
  name: "",
  products: "",
  brand: "",
  price: "",
  colour: "",
  img: "",
  description: "",
};

const AdminProductsPanel = ({ onProductsChange }) => {
  const { getToken } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [error, setError] = useState("");

  const fetchProducts = useCallback(async () => {
    const token = await getToken();
    if (!token) return null;

    const params = { page, limit: 15, sort: sortBy };
    if (searchQuery) params.search = searchQuery;
    if (categoryFilter !== "all") params.category = categoryFilter;

    const response = await api.get("/admin/products", {
      params,
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  }, [getToken, page, searchQuery, categoryFilter, sortBy]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const result = await fetchProducts();
        if (!active || !result) return;
        setProducts(result.data || []);
        setCategories(result.categories || []);
        setPagination(
          result.pagination || { page: 1, total: 0, totalPages: 1 },
        );
        setError("");
      } catch (err) {
        if (!active) return;
        console.error("Failed to fetch admin products:", err);
        setError("Could not load products right now.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [fetchProducts]);

  const reloadCurrent = async () => {
    setLoading(true);
    try {
      const result = await fetchProducts();
      if (!result) return;
      setProducts(result.data || []);
      setCategories(result.categories || []);
      setPagination(result.pagination || { page: 1, total: 0, totalPages: 1 });
      setError("");
    } catch (err) {
      console.error("Failed to reload products:", err);
      setError("Could not reload products right now.");
    } finally {
      setLoading(false);
    }
  };

  const openCreateDialog = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setDialogOpen(true);
  };

  const openEditDialog = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || "",
      products: product.category || "",
      brand: product.brand || "",
      price: product.price ?? "",
      colour: product.colour || "",
      img: product.img || "",
      description: product.description || "",
    });
    setFormError("");
    setDialogOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");

    try {
      const token = await getToken();
      if (!token) return;
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const payload = {
        name: form.name.trim(),
        products: form.products.trim(),
        brand: form.brand.trim(),
        price: Number(form.price),
        colour: form.colour.trim(),
        img: form.img.trim(),
        description: form.description.trim(),
      };

      if (editingProduct) {
        await api.patch(`/admin/products/${editingProduct.pId}`, payload, config);
      } else {
        await api.post("/admin/products", payload, config);
      }

      setDialogOpen(false);
      await reloadCurrent();
      if (onProductsChange) onProductsChange();
    } catch (err) {
      console.error("Failed to save product:", err);
      setFormError(
        err.response?.data?.message || "Could not save product. Check inputs.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Delete "${product.name}" from the catalog?`,
    );
    if (!confirmed) return;

    setDeletingId(product.pId);
    try {
      const token = await getToken();
      if (!token) return;
      await api.delete(`/admin/products/${product.pId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await reloadCurrent();
      if (onProductsChange) onProductsChange();
    } catch (err) {
      console.error("Failed to delete product:", err);
      setError(err.response?.data?.message || "Failed to delete product.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-border px-5 py-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-heading text-base font-medium tracking-tight text-foreground">
            Catalog
          </h2>
          <Badge variant="secondary" className="text-xs tabular-nums">
            {pagination.total.toLocaleString("en-IN")}
          </Badge>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-60">
            <IconSearch
              stroke={1.5}
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, brand, colour"
              aria-label="Search products"
              className="h-9 bg-background pl-9 text-xs shadow-none"
            />
          </form>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setLoading(true);
              setPage(1);
              setCategoryFilter(e.target.value);
            }}
            aria-label="Filter by category"
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground outline-none focus:border-ring"
          >
            <option value="all">All categories</option>
            {categories.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name} ({cat.count})
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => {
              setLoading(true);
              setPage(1);
              setSortBy(e.target.value);
            }}
            aria-label="Sort products"
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground outline-none focus:border-ring"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating_desc">Top Rated</option>
          </select>

          <Button
            type="button"
            size="sm"
            onClick={openCreateDialog}
            className="h-9 text-xs font-medium tracking-wider uppercase shadow-none"
          >
            <IconPlus stroke={1.6} data-icon="inline-start" />
            Add product
          </Button>
        </div>
      </div>

      {error && (
        <div className="border-b border-destructive/20 bg-destructive/10 px-5 py-2.5 text-xs text-destructive">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/30 hover:bg-secondary/30">
              <TableHead className="px-5 text-xs font-medium tracking-widest uppercase">
                Product
              </TableHead>
              <TableHead className="text-xs font-medium tracking-widest uppercase">
                Category
              </TableHead>
              <TableHead className="text-xs font-medium tracking-widest uppercase">
                Brand
              </TableHead>
              <TableHead className="text-xs font-medium tracking-widest uppercase">
                Price
              </TableHead>
              <TableHead className="text-xs font-medium tracking-widest uppercase">
                Rating
              </TableHead>
              <TableHead className="px-5 text-right text-xs font-medium tracking-widest uppercase">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell colSpan={6} className="px-5 py-4">
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : products.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="px-6 py-16 text-center text-sm text-muted-foreground"
                >
                  No products matched your filters.
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => {
                const rating = formatRating(product.avgRating);
                return (
                  <TableRow key={product.pId} className="hover:bg-secondary/25">
                    <TableCell className="px-5">
                      <div className="flex min-w-56 items-center gap-3">
                        {product.img ? (
                          <img
                            src={normalizeImageUrl(product.img)}
                            alt={product.name}
                            className="size-10 shrink-0 rounded-lg border border-border object-cover"
                          />
                        ) : (
                          <div className="size-10 shrink-0 rounded-lg border border-border bg-secondary" />
                        )}
                        <div className="min-w-0 leading-tight">
                          <p className="max-w-xs truncate text-sm font-medium text-foreground">
                            {product.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            #{product.pId}
                            {product.colour ? ` · ${product.colour}` : ""}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs font-normal">
                        {product.category || "—"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {product.brand || "—"}
                    </TableCell>
                    <TableCell className="text-sm font-medium tabular-nums">
                      {formatPrice(product.price)}
                    </TableCell>
                    <TableCell className="text-xs tabular-nums">
                      {rating ? (
                        <span className="inline-flex items-center gap-1 text-foreground">
                          <IconStarFilled className="size-3.5 text-chart-2" />
                          {rating}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="px-5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Edit ${product.name}`}
                          onClick={() => openEditDialog(product)}
                        >
                          <IconPencil stroke={1.5} className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={deletingId === product.pId}
                          aria-label={`Delete ${product.name}`}
                          onClick={() => handleDelete(product)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <IconTrash stroke={1.5} className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border px-5 py-3 text-xs text-muted-foreground">
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={page <= 1 || loading}
              onClick={() => {
                setLoading(true);
                setPage((p) => Math.max(1, p - 1));
              }}
              aria-label="Previous page"
              className="shadow-none"
            >
              <IconChevronLeft stroke={1.5} className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={page >= pagination.totalPages || loading}
              onClick={() => {
                setLoading(true);
                setPage((p) => Math.min(pagination.totalPages, p + 1));
              }}
              aria-label="Next page"
              className="shadow-none"
            >
              <IconChevronRight stroke={1.5} className="size-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Create / Edit product modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg rounded-2xl border border-border bg-background shadow-none">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-medium">
              {editingProduct ? "Edit product" : "Add product"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {editingProduct
                ? `Updating catalog item #${editingProduct.pId}`
                : "Create a new garment entry in the SPITTY catalog."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="prod-name" className="text-xs">
                Product name
              </Label>
              <Input
                id="prod-name"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Structured Wool Overcoat"
                className="shadow-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prod-category" className="text-xs">
                  Category
                </Label>
                <Input
                  id="prod-category"
                  required
                  value={form.products}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, products: e.target.value }))
                  }
                  placeholder="Jacket"
                  className="shadow-none"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-brand" className="text-xs">
                  Brand
                </Label>
                <Input
                  id="prod-brand"
                  required
                  value={form.brand}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, brand: e.target.value }))
                  }
                  placeholder="SPITTY"
                  className="shadow-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prod-price" className="text-xs">
                  Price (INR)
                </Label>
                <Input
                  id="prod-price"
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={form.price}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, price: e.target.value }))
                  }
                  placeholder="2499"
                  className="shadow-none"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-colour" className="text-xs">
                  Colour
                </Label>
                <Input
                  id="prod-colour"
                  value={form.colour}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, colour: e.target.value }))
                  }
                  placeholder="Charcoal"
                  className="shadow-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-img" className="text-xs">
                Image URL
              </Label>
              <Input
                id="prod-img"
                type="url"
                value={form.img}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, img: e.target.value }))
                }
                placeholder="https://..."
                className="shadow-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-desc" className="text-xs">
                Description
              </Label>
              <Textarea
                id="prod-desc"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Fabric details, fit, and care notes"
                className="shadow-none"
              />
            </div>

            {formError && (
              <p className="text-xs text-destructive">{formError}</p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="text-xs tracking-wider uppercase shadow-none"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="text-xs tracking-wider uppercase shadow-none"
              >
                {saving
                  ? "Saving..."
                  : editingProduct
                    ? "Save changes"
                    : "Create product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default AdminProductsPanel;
