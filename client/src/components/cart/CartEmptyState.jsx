import { Link } from "react-router-dom";
import { SignInButton } from "@clerk/react";
import { IconArrowRight, IconShoppingBag } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

const CartEmptyState = ({ isSignedIn }) => {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-border bg-secondary/30 px-6 py-20 text-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-border bg-background text-foreground">
        <IconShoppingBag stroke={1.4} className="size-5" />
      </div>

      <h2 className="mt-6 font-heading text-2xl font-medium tracking-tight text-foreground">
        {isSignedIn ? "Your bag is empty" : "Sign in to view your bag"}
      </h2>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {isSignedIn
          ? "Explore our latest silhouettes and add pieces you love to your bag."
          : "Keep your selected garments, sizes, and quantities synced across sessions."}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {isSignedIn ? (
          <Button
            size="lg"
            nativeButton={false}
            render={<Link to="/shop" />}
            className="px-6 text-xs font-medium tracking-widest uppercase"
          >
            Explore the archive
            <IconArrowRight stroke={1.5} data-icon="inline-end" />
          </Button>
        ) : (
          <SignInButton mode="modal">
            <Button
              size="lg"
              className="px-6 text-xs font-medium tracking-widest uppercase"
            >
              Sign in
              <IconArrowRight stroke={1.5} data-icon="inline-end" />
            </Button>
          </SignInButton>
        )}
      </div>
    </div>
  );
};

export default CartEmptyState;
