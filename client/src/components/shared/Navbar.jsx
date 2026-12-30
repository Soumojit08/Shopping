import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Show, SignInButton, UserButton, useUser } from "@clerk/react";
import {
  IconHeart,
  IconLayoutDashboard,
  IconMenu2,
  IconMoon,
  IconPackage,
  IconSearch,
  IconShoppingBag,
  IconSun,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/context/cart-context";
import { useTheme } from "@/context/theme-context";
import { useUserProfile } from "@/context/user-context";
import { useWishlist } from "@/context/wishlist-context";
import NavbarSearch from "@/components/shared/NavbarSearch";
import api from "@/lib/axios";

const navLinks = [
  { label: "Popular", to: "/shop?sort=popular" },
  { label: "Shop", to: "/shop" },
  { label: "Categories", to: "/#categories" },
];

const Navbar = () => {
  const { pathname } = useLocation();
  const { isLoaded, isSignedIn } = useUser();
  const { isDark, toggleTheme } = useTheme();
  const { isAdmin } = useUserProfile();
  const { itemCount, loading: cartLoading } = useCart();
  const { itemCount: wishlistCount, loading: wishlistLoading } = useWishlist();
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [announcement, setAnnouncement] = useState({
    enabled: true,
    text: "Complimentary express shipping over ₹2,000 · AW 26",
  });
  const isHome = pathname === "/";
  const showAdminLink = Boolean(isSignedIn && isAdmin);

  useEffect(() => {
    if (!isHome) return;
    let active = true;
    api
      .get("/settings")
      .then((res) => {
        if (!active || !res.data?.data) return;
        setAnnouncement({
          enabled: Boolean(res.data.data.announcementEnabled),
          text: res.data.data.announcementText || "",
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isHome]);

  return (
    <header className="sticky top-0 z-40 w-full">
      {isHome && showAnnouncement && announcement.enabled && announcement.text && (
        <div className="relative flex items-center justify-center bg-primary px-10 py-2 text-center text-xs font-medium tracking-wider text-primary-foreground uppercase">
          <p className="leading-snug">{announcement.text}</p>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
            className="absolute right-2 text-primary-foreground/80 transition-colors duration-200 hover:bg-primary-foreground/15 hover:text-primary-foreground sm:right-4"
          >
            <IconX stroke={1.6} />
          </Button>
        </div>
      )}

      <div className="border-b border-border bg-background/85 backdrop-blur-md">
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
          {/* Left: Desktop nav */}
          <nav className="hidden items-center gap-6 md:flex">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="relative py-1 text-xs font-medium tracking-widest text-muted-foreground uppercase transition-colors duration-300 ease-out after:absolute after:right-0 after:bottom-0 after:left-0 after:h-px after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-300 after:ease-out hover:text-foreground hover:after:scale-x-100"
              >
                {item.label}
              </Link>
            ))}
            {showAdminLink && (
              <Link
                to="/admin"
                className="relative py-1 text-xs font-medium tracking-widest text-foreground uppercase transition-colors duration-300 ease-out after:absolute after:right-0 after:bottom-0 after:left-0 after:h-px after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-300 after:ease-out hover:text-foreground hover:after:scale-x-100"
              >
                Admin
              </Link>
            )}
          </nav>

          {/* Left: Mobile menu trigger */}
          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="-ml-1 md:hidden"
                  aria-label="Open menu"
                />
              }
            >
              <IconMenu2 stroke={1.4} />
            </SheetTrigger>
            <SheetContent side="left" className="w-full max-w-xs">
              <SheetHeader className="pb-4">
                <SheetTitle className="font-heading text-sm font-semibold tracking-widest uppercase">
                  SPITTY
                </SheetTitle>
              </SheetHeader>
              <Separator />
              <div className="flex flex-col gap-1 p-4">
                {navLinks.map((item) => (
                  <SheetClose
                    key={item.label}
                    nativeButton={false}
                    render={
                      <Link
                        to={item.to}
                        className={buttonVariants({
                          variant: "ghost",
                          size: "lg",
                          className:
                            "justify-start text-xs font-medium tracking-widest text-foreground uppercase transition-colors duration-300 ease-out",
                        })}
                      />
                    }
                  >
                    {item.label}
                  </SheetClose>
                ))}
                <Separator className="my-4" />
                <SheetClose
                  nativeButton={false}
                  render={
                    <Link
                      to="/#newsletter"
                      className={buttonVariants({
                        variant: "ghost",
                        size: "lg",
                        className:
                          "justify-start text-xs font-medium tracking-widest text-muted-foreground uppercase transition-colors duration-300 ease-out hover:text-foreground",
                      })}
                    />
                  }
                >
                  Private List
                </SheetClose>
                <div className="mt-4 flex flex-col gap-2">
                  <Show when="signed-out">
                    <SignInButton mode="modal">
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full text-xs tracking-widest uppercase"
                      >
                        Sign in
                      </Button>
                    </SignInButton>
                  </Show>
                  <Show when="signed-in">
                    <div className="flex flex-col gap-1">
                      <SheetClose
                        nativeButton={false}
                        render={
                          <Link
                            to="/profile"
                            className={buttonVariants({
                              variant: "ghost",
                              size: "lg",
                              className:
                                "justify-start text-xs font-medium tracking-widest text-foreground uppercase",
                            })}
                          />
                        }
                      >
                        Profile
                      </SheetClose>
                      <SheetClose
                        nativeButton={false}
                        render={
                          <Link
                            to="/orders"
                            className={buttonVariants({
                              variant: "ghost",
                              size: "lg",
                              className:
                                "justify-start text-xs font-medium tracking-widest text-foreground uppercase",
                            })}
                          />
                        }
                      >
                        Orders
                      </SheetClose>
                      <SheetClose
                        nativeButton={false}
                        render={
                          <Link
                            to="/wishlist"
                            className={buttonVariants({
                              variant: "ghost",
                              size: "lg",
                              className:
                                "justify-start text-xs font-medium tracking-widest text-foreground uppercase",
                            })}
                          />
                        }
                      >
                        Wishlist
                      </SheetClose>
                      {showAdminLink && (
                        <SheetClose
                          nativeButton={false}
                          render={
                            <Link
                              to="/admin"
                              className={buttonVariants({
                                variant: "ghost",
                                size: "lg",
                                className:
                                  "justify-start text-xs font-medium tracking-widest text-foreground uppercase",
                              })}
                            />
                          }
                        >
                          Admin
                        </SheetClose>
                      )}
                      <div className="mt-2 flex items-center gap-3 px-2 py-1">
                        <UserButton showName />
                      </div>
                    </div>
                  </Show>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          {/* Center: Brand wordmark */}
          <Link
            to="/"
            className="absolute left-1/2 -translate-x-1/2 font-heading text-sm font-semibold tracking-widest text-foreground uppercase transition-opacity duration-200 hover:opacity-75 sm:text-base"
          >
            SPITTY
          </Link>

          {/* Right: Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={
                isDark ? "Switch to light mode" : "Switch to dark mode"
              }
              onClick={toggleTheme}
              className="transition-colors duration-200"
            >
              {isDark ? <IconSun stroke={1.4} /> : <IconMoon stroke={1.4} />}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={searchOpen ? "Close search" : "Search"}
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((prev) => !prev)}
              className="transition-colors duration-200"
            >
              {searchOpen ? (
                <IconX stroke={1.4} />
              ) : (
                <IconSearch stroke={1.4} />
              )}
            </Button>

            {!isLoaded ? (
              <div className="flex items-center gap-2">
                <Skeleton className="size-7 rounded-full" />
                <Skeleton className="size-8 rounded-full" />
              </div>
            ) : (
              <>
                <Show when="signed-out">
                  <SignInButton mode="modal">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs font-medium tracking-widest uppercase transition-colors duration-200"
                    >
                      Sign in
                    </Button>
                  </SignInButton>
                </Show>

                <Show when="signed-in">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <UserButton>
                      <UserButton.MenuItems>
                        <UserButton.Link
                          label="Profile"
                          labelIcon={<IconUser stroke={1.5} className="size-4" />}
                          href="/profile"
                        />
                        <UserButton.Link
                          label="Orders"
                          labelIcon={<IconPackage stroke={1.5} className="size-4" />}
                          href="/orders"
                        />
                        <UserButton.Link
                          label="Wishlist"
                          labelIcon={<IconHeart stroke={1.5} className="size-4" />}
                          href="/wishlist"
                        />
                        {showAdminLink && (
                          <UserButton.Link
                            label="Admin"
                            labelIcon={
                              <IconLayoutDashboard
                                stroke={1.5}
                                className="size-4"
                              />
                            }
                            href="/admin"
                          />
                        )}
                      </UserButton.MenuItems>
                    </UserButton>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Wishlist with ${wishlistCount} items`}
                      nativeButton={false}
                      render={<Link to="/wishlist" />}
                      className="relative transition-colors duration-200"
                    >
                      <IconHeart stroke={1.4} />
                      {wishlistLoading ? (
                        <Skeleton className="pointer-events-none absolute -top-1 -right-1 size-4 rounded-full" />
                      ) : (
                        wishlistCount > 0 && (
                          <Badge
                            variant="secondary"
                            className="pointer-events-none absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-border px-1 text-xs leading-none tabular-nums"
                          >
                            {wishlistCount}
                          </Badge>
                        )
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Shopping bag with ${itemCount} items`}
                      nativeButton={false}
                      render={<Link to="/cart" />}
                      className="relative transition-colors duration-200"
                    >
                      <IconShoppingBag stroke={1.4} />
                      {cartLoading ? (
                        <Skeleton className="pointer-events-none absolute -top-1 -right-1 size-4 rounded-full" />
                      ) : (
                        <Badge className="pointer-events-none absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-xs leading-none tabular-nums">
                          {itemCount}
                        </Badge>
                      )}
                    </Button>
                  </div>
                </Show>
              </>
            )}
          </div>
        </div>
      </div>

      <NavbarSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
};

export default Navbar;
