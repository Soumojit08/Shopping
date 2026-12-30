import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const NewsletterBand = () => {
  return (
    <section
      id="newsletter"
      className="border-t border-border bg-secondary/45"
    >
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center sm:px-10 sm:py-24">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Private List
        </p>
        <h2 className="mt-3 font-heading text-2xl font-medium tracking-tight text-foreground sm:text-4xl">
          First access to new releases
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          Receive seasonal lookbooks, archive invitations, and notes from the
          studio. No noise.
        </p>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:gap-2.5"
        >
          <Input
            type="email"
            placeholder="Email address"
            aria-label="Email address"
            className="bg-background px-4"
          />
          <Button
            type="submit"
            className="w-full shrink-0 px-6 text-xs font-medium tracking-widest uppercase transition-colors duration-300 sm:w-auto"
          >
            Subscribe
          </Button>
        </form>
      </div>
    </section>
  );
};

export default NewsletterBand;
