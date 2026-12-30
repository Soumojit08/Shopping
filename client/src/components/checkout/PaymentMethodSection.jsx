import {
  IconCheck,
  IconCreditCard,
  IconDeviceMobile,
  IconTruckDelivery,
} from "@tabler/icons-react";

const methods = [
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay when your order arrives at your doorstep.",
    icon: IconTruckDelivery,
  },
  {
    id: "upi",
    label: "UPI / QR",
    description: "Instant payment via UPI (order placed as pending payment).",
    icon: IconDeviceMobile,
  },
  {
    id: "card",
    label: "Credit / Debit Card",
    description: "Card payment integration ready (order placed as pending).",
    icon: IconCreditCard,
  },
];

const PaymentMethodSection = ({ value, onChange }) => {
  return (
    <section className="rounded-3xl border border-border bg-secondary/30 p-6">
      <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
        Step 02
      </p>
      <h2 className="mt-1 font-heading text-xl font-medium text-foreground">
        Payment method
      </h2>

      <div className="mt-5 grid gap-3">
        {methods.map((method) => {
          const Icon = method.icon;
          const isSelected = value === method.id;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onChange(method.id)}
              className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors duration-200 ${
                isSelected
                  ? "border-primary bg-background ring-1 ring-primary"
                  : "border-border bg-background/70 hover:bg-background"
              }`}
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl border border-border bg-secondary/60 text-foreground">
                <Icon stroke={1.4} className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  {method.label}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {method.description}
                </p>
              </div>
              {isSelected && (
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <IconCheck stroke={2} className="size-3" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default PaymentMethodSection;
