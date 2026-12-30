import { Link } from "react-router-dom";
import { SignInButton, useAuth } from "@clerk/react";
import {
  IconArrowLeft,
  IconArrowRight,
  IconLock,
  IconShieldLock,
} from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserProfile } from "@/context/user-context";

const ProtectedRoute = ({
  children,
  requireAdmin = false,
  title = "Sign in required",
  description = "Sign in to your Spitty account to continue.",
}) => {
  const { isLoaded, isSignedIn } = useAuth();
  const { isAdmin, loading: profileLoading } = useUserProfile();

  if (!isLoaded || (requireAdmin && isSignedIn && profileLoading)) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Navbar />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-12 sm:px-8 lg:px-10">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-72 w-full rounded-3xl" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-8">
          <div className="mx-auto flex w-full max-w-md flex-col items-center justify-center rounded-3xl border border-border bg-secondary/30 px-6 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-full border border-border bg-background text-foreground">
              <IconLock stroke={1.4} className="size-5" />
            </div>

            <p className="mt-6 text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Member Access
            </p>
            <h1 className="mt-2 font-heading text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>

            <div className="mt-8 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
              <SignInButton mode="modal">
                <Button
                  size="lg"
                  className="px-6 text-xs font-medium tracking-widest uppercase"
                >
                  Sign in
                  <IconArrowRight stroke={1.5} data-icon="inline-end" />
                </Button>
              </SignInButton>
              <Button
                variant="outline"
                size="lg"
                nativeButton={false}
                render={<Link to="/shop" />}
                className="px-6 text-xs font-medium tracking-widest uppercase"
              >
                <IconArrowLeft stroke={1.5} data-icon="inline-start" />
                Back to shop
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-8">
          <div className="mx-auto flex w-full max-w-md flex-col items-center justify-center rounded-3xl border border-border bg-secondary/30 px-6 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-full border border-border bg-background text-foreground">
              <IconShieldLock stroke={1.4} className="size-5" />
            </div>

            <p className="mt-6 text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Restricted Area
            </p>
            <h1 className="mt-2 font-heading text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              Admin access required
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Your account does not have permission to view the Spitty admin
              workspace.
            </p>

            <div className="mt-8 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
              <Button
                size="lg"
                nativeButton={false}
                render={<Link to="/" />}
                className="px-6 text-xs font-medium tracking-widest uppercase"
              >
                <IconArrowLeft stroke={1.5} data-icon="inline-start" />
                Back to home
              </Button>
              <Button
                variant="outline"
                size="lg"
                nativeButton={false}
                render={<Link to="/shop" />}
                className="px-6 text-xs font-medium tracking-widest uppercase"
              >
                Explore shop
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
