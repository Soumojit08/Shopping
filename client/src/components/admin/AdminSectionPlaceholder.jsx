import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <Card className="rounded-2xl border-border">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            {Icon && (
              <div className="flex size-8 items-center justify-center rounded-full border border-border bg-secondary/50 text-foreground">
                <Icon stroke={1.5} className="size-4" />
              </div>
            )}
            <CardTitle className="font-heading text-xl font-medium tracking-tight">
              {title}
            </CardTitle>
          </div>
          <CardDescription className="text-sm">{description}</CardDescription>
        </div>
        <Badge
          variant="outline"
          className="w-fit text-xs font-medium tracking-wider uppercase"
        >
          Structure Ready
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="overflow-x-auto rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/30">
                {columns.map((column) => (
                  <TableHead
                    key={column}
                    className="text-xs font-medium tracking-widest uppercase"
                  >
                    {column}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-16 text-center"
                >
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
      </CardContent>
    </Card>
  );
};

export default AdminSectionPlaceholder;
