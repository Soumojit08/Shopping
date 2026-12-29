import { Link } from "react-router-dom";
import { Separator } from "@/components/ui/separator";

const footerGroups = [
  {
    title: "Shop",
    links: [
      { label: "All Pieces", to: "/shop" },
      { label: "New Arrivals", to: "/shop?filter=new-in" },
      { label: "Outerwear", to: "/shop?category=outerwear" },
      { label: "Knitwear", to: "/shop?category=knitwear" },
      { label: "Tailoring", to: "/shop?category=tailoring" },
    ],
  },
  {
    title: "The House",
    links: [
      { label: "About Savana", to: "/#house" },
      { label: "Materials", to: "/#house" },
      { label: "Private List", to: "/#newsletter" },
    ],
  },
  {
    title: "Client Care",
    links: [
      { label: "Shipping & Returns", to: "/#house" },
      { label: "Size Guide", to: "/shop" },
      { label: "Garment Care", to: "/#house" },
      { label: "Contact", to: "/#newsletter" },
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
              SAVANA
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
          <span>&copy; {new Date().getFullYear()} SAVANA. All rights reserved.</span>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <span>USD $</span>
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
