import { requireAdmin } from "@/lib/admin/auth";
import { connectDB } from "@/lib/db/mongoose";
import { MediaAsset } from "@/models";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { StatusBadge } from "@/components/admin/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";


export default async function Page() {
  await requireAdmin("media_library", "view");
  let items: any[] = [];
  try {
    await connectDB();
    items = await MediaAsset.find().sort({ createdAt: -1 }).limit(50).lean();
  } catch {
    items = [];
  }

  return (
    <div>
      <PageHeader title="Media library" description="Uploaded media assets." />
      <Card>
        <CardHeader>
          <CardTitle>Media library</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <EmptyState />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>File</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Folder</TableHead>
                  <TableHead>Size</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={String(item._id)}>

                    <TableCell className="font-medium">{item.originalFileName}</TableCell>
                    <TableCell className="capitalize">{item.provider}</TableCell>
                    <TableCell>{item.folder || "—"}</TableCell>
                    <TableCell>{item.fileSize ? Math.round(item.fileSize / 1024) + " KB" : "—"}</TableCell>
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
