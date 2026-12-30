import { useState } from "react";
import { IconCheck, IconLoader2 } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/axios";

const NewsletterBand = () => {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim()) return;

    setSubmitting(true);
    setStatus({ type: "", message: "" });
    try {
      const response = await api.post("/subscribers", { email: email.trim() });
      setStatus({
        type: "success",
        message: response.data?.message || "Welcome to the Private List.",
      });
      if (!response.data?.alreadySubscribed) {
        setEmail("");
      }
    } catch (err) {
      setStatus({
        type: "error",
        message:
          err.response?.data?.message || "Please enter a valid email address.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="newsletter"
      className="scroll-mt-20 border-t border-border bg-secondary/45"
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
          onSubmit={handleSubmit}
          className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:gap-2.5"
        >
          <Input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            aria-label="Email address"
            className="bg-background px-4"
          />
          <Button
            type="submit"
            disabled={submitting}
            className="w-full shrink-0 px-6 text-xs font-medium tracking-widest uppercase transition-colors duration-300 sm:w-auto"
          >
            {submitting ? (
              <IconLoader2
                stroke={1.6}
                data-icon="inline-start"
                className="animate-spin"
              />
            ) : status.type === "success" ? (
              <IconCheck stroke={1.8} data-icon="inline-start" />
            ) : null}
            {status.type === "success" ? "Joined" : "Subscribe"}
          </Button>
        </form>

        {status.message && (
          <p
            className={`mt-3 text-xs ${
              status.type === "error"
                ? "text-destructive"
                : "text-muted-foreground"
            }`}
          >
            {status.message}
          </p>
        )}
      </div>
    </section>
  );
};

export default NewsletterBand;
