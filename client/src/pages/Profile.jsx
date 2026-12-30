import { Link } from "react-router-dom";
import { useUser } from "@clerk/react";
import {
  IconArrowRight,
  IconHeart,
  IconPackage,
  IconShoppingBag,
} from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useCart } from "@/context/cart-context";
import { useWishlist } from "@/context/wishlist-context";

const Profile = () => {
  const { user } = useUser();
  const { itemCount: cartCount } = useCart();
  const { itemCount: wishlistCount } = useWishlist();

  const fullName = user?.fullName || user?.firstName || "Spitty Member";
  const email = user?.primaryEmailAddress?.emailAddress || "";
  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const shortcuts = [
    {
      label: "Orders",
      description: "Track deliveries and view order history",
      to: "/orders",
      icon: IconPackage,
      meta: "View",
    },
    {
      label: "Wishlist",
      description: "Garments you saved for later",
      to: "/wishlist",
      icon: IconHeart,
      meta: `${wishlistCount} saved`,
    },
    {
      label: "Shopping Bag",
      description: "Review items ready for checkout",
      to: "/cart",
      icon: IconShoppingBag,
      meta: `${cartCount} in bag`,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 py-10 sm:px-8 sm:py-14 lg:px-10">
          <div className="mb-10 flex flex-col gap-6 border-b border-border pb-8 sm:flex-row sm:items-center">
            <Avatar className="size-16 border border-border">
              <AvatarImage src={user?.imageUrl} alt={fullName} />
              <AvatarFallback className="bg-secondary font-heading text-lg font-medium text-foreground">
                {initials || "S"}
              </AvatarFallback>
            </Avatar>

            <div>
              <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                Member Profile
              </p>
              <h1 className="mt-1 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                {fullName}
              </h1>
              {email && (
                <p className="mt-1 text-sm text-muted-foreground">{email}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {shortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className="group flex flex-col justify-between rounded-3xl border border-border bg-secondary/35 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:bg-secondary/60"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex size-10 items-center justify-center rounded-2xl border border-border bg-background text-foreground">
                      <Icon stroke={1.4} className="size-4" />
                    </div>
                    <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase tabular-nums">
                      {item.meta}
                    </span>
                  </div>

                  <div className="mt-8">
                    <h2 className="font-heading text-xl font-medium tracking-tight text-foreground">
                      {item.label}
                    </h2>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      {item.description}
                    </p>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium tracking-widest text-foreground uppercase">
                      <span>Open</span>
                      <IconArrowRight
                        stroke={1.5}
                        className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
