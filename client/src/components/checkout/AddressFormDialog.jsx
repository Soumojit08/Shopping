import { useState } from "react";
import { IconLoader2 } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

const EMPTY_FORM = {
  label: "Home",
  recipientName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  isDefault: false,
};

const AddressFormContent = ({ initialAddress, saving, onSave, onCancel }) => {
  const [form, setForm] = useState(
    initialAddress
      ? {
          label: initialAddress.label || "Home",
          recipientName: initialAddress.recipientName || "",
          phone: initialAddress.phone || "",
          line1: initialAddress.line1 || "",
          line2: initialAddress.line2 || "",
          city: initialAddress.city || "",
          state: initialAddress.state || "",
          postalCode: initialAddress.postalCode || "",
          country: initialAddress.country || "India",
          isDefault: Boolean(initialAddress.isDefault),
        }
      : EMPTY_FORM,
  );
  const [error, setError] = useState("");

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const result = await onSave(form);
    if (!result?.ok) {
      setError(result?.message || "Please check all required fields.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
            Label
          </label>
          <Input
            value={form.label}
            onChange={handleChange("label")}
            placeholder="Home / Work"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
            Phone *
          </label>
          <Input
            required
            value={form.phone}
            onChange={handleChange("phone")}
            placeholder="+91 98765 43210"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Recipient name *
        </label>
        <Input
          required
          value={form.recipientName}
          onChange={handleChange("recipientName")}
          placeholder="Full name"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Address line 1 *
        </label>
        <Input
          required
          value={form.line1}
          onChange={handleChange("line1")}
          placeholder="House / flat number, street"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Address line 2
        </label>
        <Input
          value={form.line2}
          onChange={handleChange("line2")}
          placeholder="Landmark, area (optional)"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
            City *
          </label>
          <Input
            required
            value={form.city}
            onChange={handleChange("city")}
            placeholder="City"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
            State *
          </label>
          <Input
            required
            value={form.state}
            onChange={handleChange("state")}
            placeholder="State"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
            PIN code *
          </label>
          <Input
            required
            value={form.postalCode}
            onChange={handleChange("postalCode")}
            placeholder="700001"
          />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-2xl border border-border bg-secondary/40 px-4 py-3">
        <span className="text-sm text-foreground">Set as default address</span>
        <Switch
          checked={form.isDefault}
          onCheckedChange={(checked) =>
            setForm((prev) => ({ ...prev, isDefault: Boolean(checked) }))
          }
        />
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          disabled={saving}
          onClick={onCancel}
          className="text-xs font-medium tracking-widest uppercase"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={saving}
          className="text-xs font-medium tracking-widest uppercase"
        >
          {saving && (
            <IconLoader2
              stroke={1.6}
              data-icon="inline-start"
              className="animate-spin"
            />
          )}
          {initialAddress ? "Save changes" : "Save address"}
        </Button>
      </DialogFooter>
    </form>
  );
};

const AddressFormDialog = ({
  open,
  onOpenChange,
  initialAddress,
  saving,
  onSave,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg">
            {initialAddress ? "Edit address" : "Add shipping address"}
          </DialogTitle>
          <DialogDescription>
            Enter where you would like your Spitty order delivered.
          </DialogDescription>
        </DialogHeader>

        <AddressFormContent
          key={initialAddress?.id ?? "new"}
          initialAddress={initialAddress}
          saving={saving}
          onSave={onSave}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default AddressFormDialog;
