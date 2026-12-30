import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconSearch,
} from "@tabler/icons-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useUserProfile } from "@/context/user-context";
import api from "@/lib/axios";
import { formatPrice } from "@/lib/format";

const getInitials = (name, email) => {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
};

const formatDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const AdminCustomersPanel = ({ onUsersChange }) => {
  const { getToken } = useAuth();
  const { appUser } = useUserProfile();
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({ total: 0, admins: 0, customers: 0 });
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const fetchUsers = useCallback(async () => {
    const token = await getToken();
    if (!token) return null;

    const params = { page, limit: 20 };
    if (searchQuery) params.search = searchQuery;
    if (roleFilter !== "all") params.role = roleFilter;

    const response = await api.get("/admin/users", {
      params,
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  }, [getToken, page, searchQuery, roleFilter]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const result = await fetchUsers();
        if (!active || !result) return;
        setUsers(result.data || []);
        setSummary(result.summary || { total: 0, admins: 0, customers: 0 });
        setPagination(
          result.pagination || { page: 1, total: 0, totalPages: 1 },
        );
        setError("");
      } catch (err) {
        if (!active) return;
        console.error("Failed to fetch admin users:", err);
        setError("Could not load customers right now.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [fetchUsers]);

  const handleRoleChange = async (user, nextRole) => {
    if (user.role === nextRole) return;
    setUpdatingId(user.id);
    setFeedback("");
    setError("");

    try {
      const token = await getToken();
      if (!token) return;

      await api.patch(
        `/admin/users/${user.id}/role`,
        { role: nextRole },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setUsers((prev) =>
        prev.map((row) =>
          row.id === user.id ? { ...row, role: nextRole } : row,
        ),
      );
      setSummary((prev) => ({
        ...prev,
        admins: prev.admins + (nextRole === "admin" ? 1 : -1),
        customers: prev.customers + (nextRole === "user" ? 1 : -1),
      }));
      setFeedback(`Updated ${user.email} to ${nextRole}.`);
      if (onUsersChange) onUsersChange();
    } catch (err) {
      console.error("Failed to update user role:", err);
      setError(err.response?.data?.message || "Failed to update user role.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  return (
    <div className="space-y-5">
      {/* Compact divided summary band */}
      <div className="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[
          { label: "Total Accounts", value: summary.total },
          { label: "Administrators", value: summary.admins },
          { label: "Customers", value: summary.customers },
        ].map((item) => (
          <div key={item.label} className="space-y-1 p-5">
            <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
              {item.label}
            </p>
            {loading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="font-heading text-2xl font-medium tracking-tight text-foreground tabular-nums">
                {item.value.toLocaleString("en-IN")}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Main directory table */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-base font-medium tracking-tight text-foreground">
              Directory
            </h2>
            <Badge variant="secondary" className="text-xs tabular-nums">
              {pagination.total.toLocaleString("en-IN")}
            </Badge>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-64">
              <IconSearch
                stroke={1.5}
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name or email"
                aria-label="Search customers"
                className="h-9 bg-background pl-9 text-xs shadow-none"
              />
            </form>

            <select
              value={roleFilter}
              onChange={(e) => {
                setLoading(true);
                setPage(1);
                setRoleFilter(e.target.value);
              }}
              aria-label="Filter by role"
              className="h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground capitalize outline-none focus:border-ring"
            >
              <option value="all">All roles</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="border-b border-destructive/20 bg-destructive/10 px-5 py-2.5 text-xs text-destructive">
            {error}
          </div>
        )}
        {feedback && !error && (
          <div className="border-b border-border bg-secondary/40 px-5 py-2.5 text-xs text-foreground">
            {feedback}
          </div>
        )}

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/30 hover:bg-secondary/30">
                <TableHead className="px-5 text-xs font-medium tracking-widest uppercase">
                  Customer
                </TableHead>
                <TableHead className="text-xs font-medium tracking-widest uppercase">
                  Role
                </TableHead>
                <TableHead className="text-xs font-medium tracking-widest uppercase">
                  Orders
                </TableHead>
                <TableHead className="text-xs font-medium tracking-widest uppercase">
                  Spent
                </TableHead>
                <TableHead className="px-5 text-right text-xs font-medium tracking-widest uppercase">
                  Joined
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell colSpan={5} className="px-5 py-4">
                      <Skeleton className="h-8 w-full" />
                    </TableCell>
                  </TableRow>
                ))
              ) : users.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={5}
                    className="px-6 py-16 text-center text-sm text-muted-foreground"
                  >
                    No accounts matched your filters.
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => {
                  const isSelf = appUser?.id === user.id;
                  const isBusy = updatingId === user.id;
                  return (
                    <TableRow key={user.id} className="hover:bg-secondary/25">
                      <TableCell className="px-5">
                        <div className="flex min-w-52 items-center gap-3">
                          <Avatar className="size-9 rounded-full border border-border">
                            <AvatarImage
                              src={user.avatarUrl || ""}
                              alt={user.fullName || user.email}
                            />
                            <AvatarFallback className="text-xs font-medium">
                              {getInitials(user.fullName, user.email)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 leading-tight">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-medium text-foreground">
                                {user.fullName || "Spitty member"}
                              </p>
                              {isSelf && (
                                <Badge
                                  variant="outline"
                                  className="text-xs font-normal"
                                >
                                  You
                                </Badge>
                              )}
                            </div>
                            <p className="truncate text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <select
                          value={user.role}
                          disabled={isSelf || isBusy}
                          onChange={(e) =>
                            handleRoleChange(user, e.target.value)
                          }
                          aria-label={`Role for ${user.email}`}
                          className="h-8 rounded-md border border-border bg-background px-2 text-xs font-medium text-foreground capitalize outline-none focus:border-ring disabled:opacity-60"
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </TableCell>
                      <TableCell className="text-sm tabular-nums">
                        {user.orderCount}
                      </TableCell>
                      <TableCell className="text-sm font-medium tabular-nums">
                        {formatPrice(user.totalSpent)}
                      </TableCell>
                      <TableCell className="px-5 text-right text-xs whitespace-nowrap text-muted-foreground">
                        {formatDate(user.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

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
      </section>
    </div>
  );
};

export default AdminCustomersPanel;
