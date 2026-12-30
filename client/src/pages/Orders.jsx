import { Link } from "react-router-dom";
import { IconArrowRight, IconPackage } from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { Button } from "@/components/ui/button";

const Orders = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14 lg:px-10">
          <div className="mb-8 border-b border-border pb-6 sm:mb-10">
            <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Account History
            </p>
            <h1 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-5xl">
              Orders
            </h1>
          </div>

          <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-border bg-secondary/30 px-6 py-20 text-center">
            <div className="flex size-12 items-center justify-center rounded-full border border-border bg-background text-foreground">
              <IconPackage stroke={1.4} className="size-5" />
            </div>
            <h2 className="mt-6 font-heading text-2xl font-medium tracking-tight text-foreground">
              No orders yet
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Completed purchases and shipment tracking will appear here.
            </p>
            <Button
              size="lg"
              nativeButton={false}
              render={<Link to="/shop" />}
              className="mt-8 px-6 text-xs font-medium tracking-widest uppercase"
            >
              Explore the archive
              <IconArrowRight stroke={1.5} data-icon="inline-end" />
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Orders;
