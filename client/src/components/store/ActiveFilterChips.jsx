import { IconX } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const ActiveFilterChips = ({ chips, onRemove, onClearAll }) => {
  if (chips.length === 0) return null;

  return (
    <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 pt-6 sm:px-8 lg:px-10">
      {chips.map((chip) => (
        <Badge
          key={chip.key}
          variant="secondary"
          className="gap-1.5 py-1 pr-1.5 pl-3 text-xs font-medium"
        >
          <span>{chip.label}</span>
          <button
            type="button"
            aria-label={`Remove filter ${chip.label}`}
            onClick={() => onRemove(chip.key)}
            className="rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <IconX stroke={1.8} className="size-3" />
          </button>
        </Badge>
      ))}
      <Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={onClearAll}
        className="text-xs font-medium tracking-wider text-muted-foreground uppercase hover:text-foreground"
      >
        Clear all
      </Button>
    </div>
  );
};

export default ActiveFilterChips;
