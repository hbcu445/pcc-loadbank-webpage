import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function UnitsView() {
  const { data: units = [], isLoading, refetch } = trpc.units.list.useQuery();
  const seedMutation = trpc.units.seed.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetch();
    },
    onError: () => {
      toast.error("Failed to seed units");
    }
  });

  // Auto-seed units if empty
  useEffect(() => {
    if (!isLoading && units.length === 0) {
      seedMutation.mutate();
    }
  }, [isLoading, units.length]);

  if (isLoading || seedMutation.isPending) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Generator Units</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {units.length} units • Load bank assignments and technical specifications
              </p>
            </div>
            <div className="flex gap-2">
              <Badge className="load-bank-blue px-3 py-1">
                1250 Avtron Trailer
              </Badge>
              <Badge className="load-bank-orange px-3 py-1">
                100 Simplex Suitcase
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Unit #</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Manufacturer</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>Serial Number</TableHead>
                  <TableHead className="text-right">kW</TableHead>
                  <TableHead>Voltage</TableHead>
                  <TableHead className="text-right">Distance (ft)</TableHead>
                  <TableHead>Load Bank</TableHead>
                  <TableHead className="w-32">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {units.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                      No units found
                    </TableCell>
                  </TableRow>
                ) : (
                  units.map((unit) => (
                    <TableRow key={unit.id}>
                      <TableCell className="font-medium">{unit.unitNumber}</TableCell>
                      <TableCell>{unit.location}</TableCell>
                      <TableCell>{unit.manufacturer || '—'}</TableCell>
                      <TableCell className="font-mono text-sm">{unit.model || '—'}</TableCell>
                      <TableCell className="font-mono text-xs">{unit.serialNumber || '—'}</TableCell>
                      <TableCell className="text-right font-semibold">{unit.kw}</TableCell>
                      <TableCell>{unit.voltage || 'TBD'}</TableCell>
                      <TableCell className="text-right">{unit.distance || 'TBD'}</TableCell>
                      <TableCell>
                        <Badge 
                          className={unit.colorCode === 'blue' ? 'load-bank-blue' : 'load-bank-orange'}
                        >
                          {unit.loadBank}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => toast.info("Schedule feature coming soon")}
                        >
                          Schedule
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Summary */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">{units.length}</div>
                  <div className="text-sm text-muted-foreground mt-1">Total Units</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">
                    {units.filter(u => u.colorCode === 'blue').length}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">1250 Avtron Trailer</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600">
                    {units.filter(u => u.colorCode === 'orange').length}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">100 Simplex Suitcase</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
