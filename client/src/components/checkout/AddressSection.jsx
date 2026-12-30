import {
  IconCheck,
  IconEdit,
  IconMapPin,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const AddressSection = ({
  addresses,
  loading,
  selectedId,
  deletingId,
  onSelect,
  onAddNew,
  onEdit,
  onDelete,
}) => {
  return (
    <section className="rounded-3xl border border-border bg-secondary/30 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Step 01
          </p>
          <h2 className="mt-1 font-heading text-xl font-medium text-foreground">
            Shipping address
          </h2>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAddNew}
          className="text-xs font-medium tracking-widest uppercase"
        >
          <IconPlus stroke={1.6} data-icon="inline-start" />
          Add address
        </Button>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-36 w-full rounded-2xl" />
          <Skeleton className="h-36 w-full rounded-2xl" />
        </div>
      ) : addresses.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background/60 px-6 py-10 text-center">
          <IconMapPin stroke={1.4} className="size-6 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium text-foreground">
            No saved addresses yet
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Add a delivery address to complete your order.
          </p>
          <Button
            type="button"
            size="sm"
            onClick={onAddNew}
            className="mt-4 text-xs font-medium tracking-widest uppercase"
          >
            <IconPlus stroke={1.6} data-icon="inline-start" />
            Add shipping address
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {addresses.map((address) => {
            const isSelected = Number(selectedId) === Number(address.id);
            const isDeleting = deletingId === address.id;
            return (
              <div
                key={address.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelect(address.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(address.id);
                  }
                }}
                className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-colors duration-200 ${
                  isSelected
                    ? "border-primary bg-background ring-1 ring-primary"
                    : "border-border bg-background/70 hover:bg-background"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium tracking-widest text-foreground uppercase">
                        {address.label || "Home"}
                      </span>
                      {address.isDefault && (
                        <Badge variant="secondary" className="text-xs">
                          Default
                        </Badge>
                      )}
                    </div>
                    {isSelected && (
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <IconCheck stroke={2} className="size-3" />
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm font-medium text-foreground">
                    {address.recipientName}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ""}
                    <br />
                    {address.city}, {address.state} {address.postalCode}
                    <br />
                    {address.country}
                  </p>
                  <p className="mt-2 text-xs tabular-nums text-muted-foreground">
                    {address.phone}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-border/70 pt-3">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(address);
                    }}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    <IconEdit stroke={1.5} data-icon="inline-start" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    disabled={isDeleting}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(address.id);
                    }}
                    className="text-xs text-muted-foreground hover:text-destructive"
                  >
                    <IconTrash stroke={1.5} data-icon="inline-start" />
                    Remove
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default AddressSection;
