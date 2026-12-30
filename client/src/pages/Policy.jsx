import { Link } from "react-router-dom";
import { IconArrowLeft } from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const POLICIES = {
  privacy: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    updated: "Last updated: December 2026",
    sections: [
      {
        heading: "Information we collect",
        body: "When you sign in to Spitty, we store your name, email address, phone number, and profile image synced securely through Clerk, along with saved delivery addresses, wishlist items, shopping bag contents, and order history.",
      },
      {
        heading: "How we use your information",
        body: "We use this information solely to fulfill orders, save your shopping preferences across devices, provide order tracking, and send Private List updates if you explicitly subscribe.",
      },
      {
        heading: "Data protection",
        body: "Authentication tokens are verified cryptographically on every protected request. We never sell your personal information to third parties.",
      },
    ],
  },
  terms: {
    eyebrow: "Legal",
    title: "Terms & Conditions",
    updated: "Last updated: December 2026",
    sections: [
      {
        heading: "Orders & pricing",
        body: "All prices are listed in Indian Rupees (INR ₹) inclusive of applicable taxes. Order totals and complimentary shipping thresholds (orders of ₹2,000 or more) are verified server-side when placing an order.",
      },
      {
        heading: "Cancellations & returns",
        body: "Orders in pending or confirmed status may be cancelled directly from the Orders page. Unworn items with original tags are eligible for return or exchange within 30 days of delivery.",
      },
      {
        heading: "Account responsibility",
        body: "You are responsible for maintaining the confidentiality of your sign-in credentials and for keeping your delivery address details accurate.",
      },
    ],
  },
};

const Policy = ({ type = "privacy" }) => {
  const policy = POLICIES[type] || POLICIES.privacy;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-4 py-12 sm:px-8 sm:py-16 lg:px-10">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link to="/" />}
            className="mb-8 px-2 text-xs font-medium tracking-widest text-muted-foreground uppercase hover:text-foreground"
          >
            <IconArrowLeft stroke={1.5} data-icon="inline-start" />
            Back to home
          </Button>

          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            {policy.eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-5xl">
            {policy.title}
          </h1>
          <p className="mt-3 text-xs tracking-wider text-muted-foreground uppercase">
            {policy.updated}
          </p>

          <Separator className="my-8" />

          <div className="space-y-8">
            {policy.sections.map((section) => (
              <div key={section.heading}>
                <h2 className="font-heading text-lg font-medium tracking-tight text-foreground">
                  {section.heading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {section.body}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Policy;
