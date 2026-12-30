import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SignInButton, useAuth, useUser } from "@clerk/react";
import {
  IconCheck,
  IconPackage,
  IconStar,
  IconStarFilled,
  IconTrash,
} from "@tabler/icons-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useUserProfile } from "@/context/user-context";
import api from "@/lib/axios";

const EMPTY_SUMMARY = {
  totalReviews: 0,
  avgRating: 0,
  distribution: [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: 0,
    percent: 0,
  })),
};

const EMPTY_ELIGIBILITY = {
  canReview: false,
  hasDeliveredPurchase: false,
  activeOrderStatus: null,
  hasReviewed: false,
};

const getInitials = (name) => {
  const parts = String(name || "V")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0] || "V").slice(0, 2).toUpperCase();
};

const formatDate = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const StarRow = ({ rating, sizeClass = "size-4" }) => (
  <div
    className="flex items-center gap-0.5"
    aria-label={`${rating} out of 5 stars`}
  >
    {[1, 2, 3, 4, 5].map((star) =>
      star <= Math.round(rating) ? (
        <IconStarFilled key={star} className={`${sizeClass} text-foreground`} />
      ) : (
        <IconStar
          key={star}
          stroke={1.4}
          className={`${sizeClass} text-muted-foreground/50`}
        />
      ),
    )}
  </div>
);

const ReviewComposer = ({ productId, existingReview, onSaved }) => {
  const { getToken } = useAuth();
  const [rating, setRating] = useState(existingReview?.rating || 5);
  const [title, setTitle] = useState(existingReview?.title || "");
  const [comment, setComment] = useState(existingReview?.comment || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setFeedback("");

    try {
      const token = await getToken();
      if (!token) {
        setError("Please sign in again to submit your review.");
        return;
      }

      const response = await api.post(
        `/products/${productId}/reviews`,
        {
          rating,
          title: title.trim(),
          comment: comment.trim(),
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data?.data) {
        onSaved(response.data.data);
      }
      setFeedback(response.data?.message || "Review published.");
    } catch (err) {
      console.error("Failed to save review:", err);
      setError(
        err.response?.data?.message || "Could not submit your review right now.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-border bg-secondary/20 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-medium tracking-widest text-foreground uppercase">
            {existingReview ? "Update your review" : "Write a review"}
          </p>
          <Badge variant="secondary" className="gap-1 text-xs font-normal">
            <IconCheck stroke={1.7} className="size-3" />
            Verified purchase
          </Badge>
        </div>

        <div
          className="flex items-center gap-1"
          role="radiogroup"
          aria-label="Select rating"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              aria-checked={rating === star}
              role="radio"
              className="rounded-sm p-0.5 transition-transform hover:scale-110 focus:outline-none"
            >
              {star <= rating ? (
                <IconStarFilled className="size-5 text-foreground" />
              ) : (
                <IconStar
                  stroke={1.4}
                  className="size-5 text-muted-foreground/60"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="review-title" className="text-xs">
          Headline (optional)
        </Label>
        <Input
          id="review-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          placeholder="True to size and soft drape"
          className="bg-background shadow-none"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="review-comment" className="text-xs">
          Your thoughts
        </Label>
        <Textarea
          id="review-comment"
          required
          minLength={3}
          maxLength={1500}
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share how this piece fits, feels, and styles."
          className="bg-background shadow-none"
        />
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}
      {feedback && !error && (
        <p className="text-xs text-muted-foreground">{feedback}</p>
      )}

      <div className="flex justify-end">
        <Button
          type="submit"
          size="sm"
          disabled={submitting}
          className="px-5 text-xs font-medium tracking-widest uppercase shadow-none"
        >
          {submitting
            ? "Saving..."
            : existingReview
              ? "Update review"
              : "Publish review"}
        </Button>
      </div>
    </form>
  );
};

const ProductReviews = ({ productId }) => {
  const { isLoaded, isSignedIn } = useUser();
  const { getToken } = useAuth();
  const { appUser, isAdmin } = useUserProfile();

  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [eligibility, setEligibility] = useState(EMPTY_ELIGIBILITY);
  const [loading, setLoading] = useState(true);
  const [checkingEligibility, setCheckingEligibility] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadReviews = async () => {
      try {
        const response = await api.get(`/products/${productId}/reviews`);
        if (!active) return;
        const data = response.data?.data;
        setReviews(data?.reviews || []);
        setSummary(data?.summary || EMPTY_SUMMARY);
        setError("");
      } catch (err) {
        if (!active) return;
        console.error("Failed to fetch reviews:", err);
        setError("Could not load customer reviews right now.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadReviews();
    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let active = true;

    const loadEligibility = async () => {
      setCheckingEligibility(true);
      try {
        const token = await getToken();
        if (!token || !active) return;
        const response = await api.get(
          `/products/${productId}/reviews/eligibility`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (!active) return;
        setEligibility(response.data?.data || EMPTY_ELIGIBILITY);
      } catch (err) {
        if (!active) return;
        console.error("Failed to check review eligibility:", err);
        setEligibility(EMPTY_ELIGIBILITY);
      } finally {
        if (active) setCheckingEligibility(false);
      }
    };

    loadEligibility();
    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn, productId, getToken]);

  const applyPayload = (data) => {
    setReviews(data?.reviews || []);
    setSummary(data?.summary || EMPTY_SUMMARY);
  };

  const handleDelete = async (reviewId) => {
    setDeletingId(reviewId);
    setError("");
    try {
      const token = await getToken();
      if (!token) return;
      const response = await api.delete(`/reviews/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data?.data) {
        applyPayload(response.data.data);
      }
    } catch (err) {
      console.error("Failed to delete review:", err);
      setError(err.response?.data?.message || "Could not delete review.");
    } finally {
      setDeletingId(null);
    }
  };

  const existingUserReview = appUser
    ? reviews.find((item) => item.userId === appUser.id) || null
    : null;

  return (
    <section
      id="reviews"
      className="scroll-mt-20 border-t border-border bg-background"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-16 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: Summary breakdown */}
          <div className="space-y-6 lg:col-span-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                Verified Feedback
              </p>
              <h2 className="font-heading text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
                Reviews
              </h2>
            </div>

            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : (
              <>
                <div className="flex items-end gap-4">
                  <span className="font-heading text-4xl font-medium tracking-tight text-foreground tabular-nums">
                    {summary.totalReviews > 0
                      ? summary.avgRating.toFixed(1)
                      : "—"}
                  </span>
                  <div className="space-y-1 pb-1">
                    <StarRow rating={summary.avgRating} />
                    <p className="text-xs text-muted-foreground">
                      {summary.totalReviews === 0
                        ? "No reviews yet"
                        : `Based on ${summary.totalReviews} verified review${summary.totalReviews === 1 ? "" : "s"}`}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {summary.distribution.map((row) => (
                    <div
                      key={row.stars}
                      className="flex items-center gap-3 text-xs"
                    >
                      <span className="w-8 shrink-0 font-medium text-foreground tabular-nums">
                        {row.stars} ★
                      </span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-foreground transition-all"
                          style={{ width: `${row.percent}%` }}
                        />
                      </div>
                      <span className="w-7 shrink-0 text-right text-muted-foreground tabular-nums">
                        {row.count}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Right: Eligibility-gated composer + review list */}
          <div className="space-y-8 lg:col-span-8">
            {!isSignedIn ? (
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-secondary/20 p-5 sm:flex-row sm:items-center sm:p-6">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    Verified purchases only
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Sign in to check your delivery history and leave a review.
                  </p>
                </div>
                <SignInButton mode="modal">
                  <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0 text-xs font-medium tracking-widest uppercase shadow-none"
                  >
                    Sign in
                  </Button>
                </SignInButton>
              </div>
            ) : checkingEligibility ? (
              <Skeleton className="h-24 w-full rounded-2xl" />
            ) : eligibility.canReview ? (
              <ReviewComposer
                key={
                  existingUserReview
                    ? `edit-${existingUserReview.id}-${existingUserReview.updatedAt}`
                    : "new"
                }
                productId={productId}
                existingReview={existingUserReview}
                onSaved={applyPayload}
              />
            ) : (
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-secondary/20 p-5 sm:flex-row sm:items-center sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground">
                    <IconPackage stroke={1.5} className="size-4" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      {eligibility.activeOrderStatus
                        ? `Order in progress (${eligibility.activeOrderStatus})`
                        : "Verified buyers only"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {eligibility.activeOrderStatus
                        ? "You can publish a review once your order has been marked delivered."
                        : "Only customers who have purchased and received this piece can leave a review."}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<Link to="/orders" />}
                  className="shrink-0 text-xs font-medium tracking-widest uppercase shadow-none"
                >
                  {eligibility.activeOrderStatus ? "Track order" : "View orders"}
                </Button>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
                {error}
              </div>
            )}

            <Separator />

            {loading ? (
              <div className="space-y-6">
                {Array.from({ length: 2 }).map((_, idx) => (
                  <div key={idx} className="space-y-2">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-medium text-foreground">
                  No verified reviews yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Reviews appear here once customers receive this piece and
                  share their feedback.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {reviews.map((item) => {
                  const isOwner = appUser?.id === item.userId;
                  const canDelete = isOwner || isAdmin;
                  return (
                    <article key={item.id} className="space-y-3 py-6 first:pt-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-9 rounded-full border border-border">
                            <AvatarImage
                              src={item.authorAvatar}
                              alt={item.authorName}
                            />
                            <AvatarFallback className="text-xs font-medium">
                              {getInitials(item.authorName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-medium text-foreground">
                                {item.authorName}
                              </p>
                              <Badge
                                variant="secondary"
                                className="gap-1 text-xs font-normal"
                              >
                                <IconCheck stroke={1.7} className="size-3" />
                                Verified buyer
                              </Badge>
                              {isOwner && (
                                <Badge
                                  variant="outline"
                                  className="text-xs font-normal"
                                >
                                  You
                                </Badge>
                              )}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2">
                              <StarRow
                                rating={item.rating}
                                sizeClass="size-3.5"
                              />
                              <span className="text-xs text-muted-foreground">
                                {formatDate(item.updatedAt || item.createdAt)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {canDelete && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            disabled={deletingId === item.id}
                            onClick={() => handleDelete(item.id)}
                            aria-label="Delete review"
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <IconTrash stroke={1.5} className="size-4" />
                          </Button>
                        )}
                      </div>

                      {item.title && (
                        <h3 className="text-sm font-medium text-foreground">
                          {item.title}
                        </h3>
                      )}
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {item.comment}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductReviews;
