import { IconSearch } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const AdminSectionPlaceholder = ({
  title,
  description,
  columns,
  emptyTitle,
  emptyDescription,
  icon: Icon,
}) => {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-col gap-4 border-b border-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            {Icon && (
              <Icon stroke={1.5} className="size-5 text-foreground/80" />
            )}
            <h2 className="font-heading text-lg font-medium tracking-tight text-foreground">
              {title}
            </h2>
            <Badge
              variant="outline"
              className="text-xs font-medium tracking-wider uppercase"
            >
              Ready
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>

        <div className="relative w-full sm:w-64">
          <IconSearch
            stroke={1.5}
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            disabled
            placeholder={`Search ${title.toLowerCase()}...`}
            aria-label={`Search ${title}`}
            className="h-9 bg-background pl-9 text-xs shadow-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/30 hover:bg-secondary/30">
              {columns.map((column) => (
                <TableHead
                  key={column}
                  className="px-5 text-xs font-medium tracking-widest uppercase"
                >
                  {column}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length} className="px-6 py-20 text-center">
                <p className="text-sm font-medium text-foreground">
                  {emptyTitle}
                </p>
                <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground">
                  {emptyDescription}
                </p>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </section>
  );
};

export default AdminSectionPlaceholder;
