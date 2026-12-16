import { requireAdmin } from "@/lib/admin/auth";
import { connectDB } from "@/lib/db/mongoose";
import { NavigationMenu } from "@/models";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { StatusBadge } from "@/components/admin/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";


export default async function Page() {
  await requireAdmin("navigation", "view");
  let items: any[] = [];
  try {
    await connectDB();
    items = await NavigationMenu.find().sort({ location: 1 }).limit(50).lean();
  } catch {
    items = [];
  }

  return (
    <div>
      <PageHeader title="Navigation" description="Header and footer menus." />
      <Card>
        <CardHeader>
          <CardTitle>Navigation</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <EmptyState />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Location</TableHead>
                  <TableHead>Items</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={String(item._id)}>

                    <TableCell className="font-medium capitalize">{item.location}</TableCell>
                    <TableCell>{Array.isArray(item.items) ? item.items.length : 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
