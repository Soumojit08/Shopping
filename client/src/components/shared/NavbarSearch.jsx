import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  IconArrowRight,
  IconLoader2,
  IconSearch,
  IconX,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import api from "@/lib/axios";
import { formatPrice, normalizeImageUrl } from "@/lib/format";

const DEFAULT_SUGGESTIONS = ["Jacket", "Top", "Jeans", "Kurta", "Saree"];

const NavbarSearch = ({ open, onClose }) => {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [mode, setMode] = useState("popular");
  const [suggestions, setSuggestions] = useState(DEFAULT_SUGGESTIONS);
  const [loading, setLoading] = useState(false);

  // Focus input when opened
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 80);
    return () => clearTimeout(timer);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  // Debounced elastic/fuzzy search against backend
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const trimmed = query.trim();

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await api.get("/products/search", {
          params: { q: trimmed, limit: 6 },
          signal: controller.signal,
        });
        const data = response.data;
        setResults(data?.data || []);
        setMode(data?.mode || "popular");
        if (Array.isArray(data?.suggestions) && data.suggestions.length > 0) {
          setSuggestions(data.suggestions);
        }
      } catch (err) {
        if (err.code === "ERR_CANCELED" || err.name === "CanceledError") return;
        console.error("Navbar search error:", err);
      } finally {
        setLoading(false);
      }
    }, trimmed ? 180 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    onClose();
    if (trimmed) {
      navigate(`/shop?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/shop");
    }
  };

  const handleSelectSuggestion = (term) => {
    setQuery(term);
    inputRef.current?.focus();
  };

  const statusLabel = (() => {
    if (mode === "popular" || !query.trim()) return "Trending now";
    if (mode === "fuzzy") return `Closest matches for "${query.trim()}"`;
    if (mode === "fallback") {
      return `No exact match for "${query.trim()}" — showing popular pieces`;
    }
    return `Matches for "${query.trim()}"`;
  })();

  return (
    <div
      className={`overflow-hidden transition-all duration-300 ease-out ${
        open
          ? "max-h-screen border-b border-border opacity-100"
          : "pointer-events-none max-h-0 border-b-0 opacity-0"
      }`}
      aria-hidden={!open}
    >
      <div className="bg-background/95 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6 lg:px-10">
          {/* Search input row */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-3 border-b border-border pb-3"
          >
            {loading ? (
              <IconLoader2
                stroke={1.5}
                className="size-4 shrink-0 animate-spin text-muted-foreground"
              />
            ) : (
              <IconSearch
                stroke={1.5}
                className="size-4 shrink-0 text-muted-foreground"
              />
            )}
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search jackets, tops, brands, colours..."
              aria-label="Search products"
              tabIndex={open ? 0 : -1}
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none sm:text-base"
            />
            {query && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                tabIndex={open ? 0 : -1}
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search query"
                className="shrink-0 text-muted-foreground hover:text-foreground"
              >
                <IconX stroke={1.6} />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              tabIndex={open ? 0 : -1}
              onClick={onClose}
              className="shrink-0 text-xs font-medium tracking-widest text-muted-foreground uppercase hover:text-foreground"
            >
              Close
            </Button>
          </form>

          {/* Suggestions strip */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {suggestions.map((term) => (
              <button
                key={term}
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={() => handleSelectSuggestion(term)}
                className="rounded-full border border-border bg-secondary/40 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
              >
                {term}
              </button>
            ))}
          </div>

          {/* Results area */}
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                  {statusLabel}
                </p>
                {mode === "fuzzy" && (
                  <Badge variant="outline" className="text-xs font-normal">
                    Fuzzy match
                  </Badge>
                )}
                {mode === "fallback" && (
                  <Badge variant="secondary" className="text-xs font-normal">
                    Suggested
                  </Badge>
                )}
              </div>

              {query.trim() && (
                <Link
                  to={`/shop?search=${encodeURIComponent(query.trim())}`}
                  onClick={onClose}
                  tabIndex={open ? 0 : -1}
                  className="inline-flex items-center gap-1 text-xs font-medium tracking-widest text-foreground uppercase transition-opacity hover:opacity-70"
                >
                  View all in shop
                  <IconArrowRight stroke={1.5} className="size-3.5" />
                </Link>
              )}
            </div>

            {results.length > 0 && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((item) => {
                  const imageUrl = normalizeImageUrl(item.img);
                  return (
                    <Link
                      key={item.pId}
                      to={`/product/${item.pId}`}
                      onClick={onClose}
                      tabIndex={open ? 0 : -1}
                      className="group flex items-center gap-3 rounded-xl border border-transparent p-2 transition-colors hover:border-border hover:bg-secondary/40"
                    >
                      <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-muted">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={item.name}
                            loading="lazy"
                            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-secondary text-xs text-muted-foreground">
                            SP
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="truncate text-xs text-muted-foreground uppercase">
                          {item.brand || item.products || "SPITTY"}
                        </p>
                        <p className="line-clamp-1 text-sm font-medium text-foreground">
                          {item.name}
                        </p>
                        <p className="text-xs font-medium text-foreground tabular-nums">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NavbarSearch;
