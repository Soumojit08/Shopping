import { Link } from "react-router-dom";
import { Separator } from "@/components/ui/separator";

const footerGroups = [
  {
    title: "Shop",
    links: [
      { label: "All Pieces", to: "/shop" },
      { label: "Most Popular", to: "/shop?sort=popular" },
      { label: "Jackets", to: "/shop?category=Jacket" },
      { label: "Tops", to: "/shop?category=Top" },
      { label: "Jeans", to: "/shop?category=Jeans" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Profile", to: "/profile" },
      { label: "Orders & Tracking", to: "/orders" },
      { label: "Wishlist", to: "/wishlist" },
      { label: "Shopping Bag", to: "/cart" },
    ],
  },
  {
    title: "The House",
    links: [
      { label: "About Spitty", to: "/#house" },
      { label: "Private List", to: "/#newsletter" },
      { label: "Top Rated", to: "/shop?minRating=4.5" },
    ],
  },
];

const Footer = () => {
  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-10 sm:py-20 lg:px-12">
        <div className="grid gap-10 md:grid-cols-12 md:gap-12">
          {/* Brand column */}
          <div className="md:col-span-5">
            <Link
              to="/"
              className="font-heading text-base font-semibold tracking-widest text-foreground uppercase transition-opacity duration-200 hover:opacity-75"
            >
              SPITTY
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Contemporary ready-to-wear grounded in quiet silhouettes, natural
              fibres, and lasting construction.
            </p>
            <p className="mt-6 text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Copenhagen · New York
            </p>
          </div>

          {/* Links columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {footerGroups.map((group) => (
              <div key={group.title}>
                <h3 className="text-xs font-medium tracking-widest text-foreground uppercase">
                  {group.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-sm text-muted-foreground transition-colors duration-300 ease-out hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <Separator className="my-10 sm:my-12" />

        <div className="flex flex-col items-center justify-between gap-4 text-center text-xs tracking-wider text-muted-foreground uppercase sm:flex-row sm:text-left">
          <span>&copy; {new Date().getFullYear()} SPITTY. All rights reserved.</span>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <span>INR ₹</span>
            <Link
              to="/#newsletter"
              className="transition-colors duration-300 ease-out hover:text-foreground"
            >
              Privacy
            </Link>
            <Link
              to="/#newsletter"
              className="transition-colors duration-300 ease-out hover:text-foreground"
            >
              Terms
            </Link>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors duration-300 ease-out hover:text-foreground"
            >
              Instagram
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
