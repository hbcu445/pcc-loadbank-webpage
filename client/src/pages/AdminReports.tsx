import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Download, Eye, FileText, CheckCircle, XCircle, Calendar, TrendingUp } from "lucide-react";
import { toast } from "sonner";

export default function AdminReports() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");
  const [sortBy, setSortBy] = useState<string>("date-desc");
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  const { data: reports, isLoading } = trpc.reports.list.useQuery();
  const { data: units } = trpc.units.list.useQuery();

  // Filter and sort reports
  const filteredReports = useMemo(() => {
    if (!reports) return [];

    let filtered = [...reports];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(report => {
        const unit = units?.find(u => u.id === report.unitId);
        return (
          unit?.unitNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          unit?.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
          report.technicianName?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    }

    // Status filter
    if (filterStatus !== "all") {
      filtered = filtered.filter(report => report.testResult === filterStatus);
    }

    // Date range filter
    if (filterDateFrom) {
      filtered = filtered.filter(report => new Date(report.testDate) >= new Date(filterDateFrom));
    }
    if (filterDateTo) {
      filtered = filtered.filter(report => new Date(report.testDate) <= new Date(filterDateTo));
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date-desc":
          return new Date(b.testDate).getTime() - new Date(a.testDate).getTime();
        case "date-asc":
          return new Date(a.testDate).getTime() - new Date(b.testDate).getTime();
        case "unit":
          const unitA = units?.find(u => u.id === a.unitId);
          const unitB = units?.find(u => u.id === b.unitId);
          return (unitA?.unitNumber || "").localeCompare(unitB?.unitNumber || "");
        case "status":
          return a.testResult.localeCompare(b.testResult);
        default:
          return 0;
      }
    });

    return filtered;
  }, [reports, units, searchTerm, filterStatus, filterDateFrom, filterDateTo, sortBy]);

  // Statistics
  const stats = useMemo(() => {
    if (!reports) return { total: 0, passed: 0, failed: 0, thisMonth: 0 };

    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    return {
      total: reports.length,
      passed: reports.filter(r => r.testResult === "passed").length,
      failed: reports.filter(r => r.testResult === "failed").length,
      thisMonth: reports.filter(r => new Date(r.testDate) >= thisMonthStart).length,
    };
  }, [reports]);

  const handleViewReport = (report: any) => {
    setSelectedReport(report);
    setViewModalOpen(true);
  };

  const handleDownloadPDF = async (report: any) => {
    try {
      const unit = units?.find(u => u.id === report.unitId);
      
      // Create a simple text-based report for now
      const reportContent = `
LOAD BANK TEST REPORT
======================

Unit Information:
- Unit Number: ${unit?.unitNumber || "N/A"}
- Location: ${unit?.location || "N/A"}
- Manufacturer: ${unit?.manufacturer || "N/A"}
- Model: ${unit?.model || "N/A"}
- Serial Number: ${unit?.serialNumber || "N/A"}
- kW Rating: ${unit?.kw || "N/A"}
- Voltage: ${unit?.voltage || "N/A"}

Test Information:
- Test Date: ${new Date(report.testDate).toLocaleDateString()}
- Technician: ${report.technicianName || "N/A"}
- Test Result: ${report.testResult.toUpperCase()}

Load Test Data:
- No Load: Voltage=${report.noLoadVoltage || "N/A"}V, Frequency=${report.noLoadFrequency || "N/A"}Hz
- 20% Load: Voltage=${report.load25Voltage || "N/A"}V, Frequency=${report.load25Frequency || "N/A"}Hz, Amps=${report.load25Amps || "N/A"}A
- 40% Load: Voltage=${report.load50Voltage || "N/A"}V, Frequency=${report.load50Frequency || "N/A"}Hz, Amps=${report.load50Amps || "N/A"}A
- 60% Load: Voltage=${report.load75Voltage || "N/A"}V, Frequency=${report.load75Frequency || "N/A"}Hz, Amps=${report.load75Amps || "N/A"}A
- 80% Load: Voltage=${report.load100Voltage || "N/A"}V, Frequency=${report.load100Frequency || "N/A"}Hz, Amps=${report.load100Amps || "N/A"}A

Observations:
${report.observations || "None"}

Technical Notes:
${report.techNotes || "None"}
`;

      // Create and download as text file
      const blob = new Blob([reportContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `LoadBankReport_${unit?.unitNumber}_${new Date(report.testDate).toISOString().split('T')[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("Report downloaded successfully");
    } catch (error) {
      toast.error("Failed to download report");
      console.error(error);
    }
  };

  const handleDownloadAll = async () => {
    toast.info("Downloading all reports...");
    
    for (const report of filteredReports) {
      await handleDownloadPDF(report);
      // Small delay between downloads
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    toast.success(`Downloaded ${filteredReports.length} reports`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Loading reports...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Load Bank Test Reports</h1>
          <p className="text-muted-foreground">View and download all test reports</p>
        </div>
        <Button onClick={handleDownloadAll} disabled={filteredReports.length === 0}>
          <Download className="mr-2 h-4 w-4" />
          Download All ({filteredReports.length})
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Passed Tests</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.passed}</div>
            <p className="text-xs text-muted-foreground">
              {stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0}% pass rate
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed Tests</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
            <p className="text-xs text-muted-foreground">
              {stats.total > 0 ? Math.round((stats.failed / stats.total) * 100) : 0}% fail rate
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.thisMonth}</div>
            <p className="text-xs text-muted-foreground">
              {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="space-y-2">
              <Label>Search</Label>
              <Input
                placeholder="Unit, location, technician..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="passed">Passed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>From Date</Label>
              <Input
                type="date"
                value={filterDateFrom}
                onChange={(e) => setFilterDateFrom(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>To Date</Label>
              <Input
                type="date"
                value={filterDateTo}
                onChange={(e) => setFilterDateTo(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Sort By</Label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date-desc">Date (Newest)</SelectItem>
                  <SelectItem value="date-asc">Date (Oldest)</SelectItem>
                  <SelectItem value="unit">Unit Number</SelectItem>
                  <SelectItem value="status">Status</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Quick Filters */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFilterStatus("all");
                setFilterDateFrom("");
                setFilterDateTo("");
                setSearchTerm("");
              }}
            >
              Clear Filters
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                setFilterDateFrom(weekAgo.toISOString().split('T')[0]);
                setFilterDateTo(new Date().toISOString().split('T')[0]);
              }}
            >
              Recent (7 days)
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFilterStatus("failed")}
            >
              Failed Tests Only
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card>
        <CardHeader>
          <CardTitle>Reports ({filteredReports.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr className="text-left">
                  <th className="p-3 font-semibold">Test Date</th>
                  <th className="p-3 font-semibold">Unit Number</th>
                  <th className="p-3 font-semibold">Location</th>
                  <th className="p-3 font-semibold">Technician</th>
                  <th className="p-3 font-semibold">Status</th>
                  <th className="p-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      No reports found
                    </td>
                  </tr>
                ) : (
                  filteredReports.map((report) => {
                    const unit = units?.find(u => u.id === report.unitId);
                    return (
                      <tr key={report.id} className="border-b hover:bg-muted/50">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            {new Date(report.testDate).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="p-3 font-semibold">{unit?.unitNumber || "N/A"}</td>
                        <td className="p-3">{unit?.location || "N/A"}</td>
                        <td className="p-3">{report.technicianName || "N/A"}</td>
                        <td className="p-3">
                          {report.testResult === "passed" ? (
                            <Badge className="bg-green-600">
                              <CheckCircle className="mr-1 h-3 w-3" />
                              PASSED
                            </Badge>
                          ) : (
                            <Badge variant="destructive">
                              <XCircle className="mr-1 h-3 w-3" />
                              FAILED
                            </Badge>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleViewReport(report)}
                            >
                              <Eye className="mr-1 h-3 w-3" />
                              View
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleDownloadPDF(report)}
                            >
                              <Download className="mr-1 h-3 w-3" />
                              Download
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* View Report Modal */}
      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Load Bank Test Report</DialogTitle>
          </DialogHeader>
          {selectedReport && (
            <div className="space-y-4">
              {(() => {
                const unit = units?.find(u => u.id === selectedReport.unitId);
                return (
                  <>
                    {/* Unit Info */}
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h3 className="font-semibold mb-2">Unit Information</h3>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div><strong>Unit Number:</strong> {unit?.unitNumber}</div>
                        <div><strong>Location:</strong> {unit?.location}</div>
                        <div><strong>Manufacturer:</strong> {unit?.manufacturer}</div>
                        <div><strong>Model:</strong> {unit?.model}</div>
                        <div><strong>Serial Number:</strong> {unit?.serialNumber}</div>
                        <div><strong>kW Rating:</strong> {unit?.kw}</div>
                        <div><strong>Voltage:</strong> {unit?.voltage}</div>
                      </div>
                    </div>

                    {/* Test Info */}
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h3 className="font-semibold mb-2">Test Information</h3>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div><strong>Test Date:</strong> {new Date(selectedReport.testDate).toLocaleDateString()}</div>
                        <div><strong>Technician:</strong> {selectedReport.technicianName}</div>
                        <div>
                          <strong>Result:</strong>{" "}
                          {selectedReport.testResult === "passed" ? (
                            <Badge className="bg-green-600">PASSED</Badge>
                          ) : (
                            <Badge variant="destructive">FAILED</Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Load Test Data */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-semibold mb-2">Load Test Data</h3>
                      <div className="space-y-2 text-sm">
                        <div><strong>No Load:</strong> Voltage={selectedReport.noLoadVoltage}V, Frequency={selectedReport.noLoadFrequency}Hz</div>
                        <div><strong>20% Load:</strong> Voltage={selectedReport.load25Voltage}V, Frequency={selectedReport.load25Frequency}Hz, Amps={selectedReport.load25Amps}A</div>
                        <div><strong>40% Load:</strong> Voltage={selectedReport.load50Voltage}V, Frequency={selectedReport.load50Frequency}Hz, Amps={selectedReport.load50Amps}A</div>
                        <div><strong>60% Load:</strong> Voltage={selectedReport.load75Voltage}V, Frequency={selectedReport.load75Frequency}Hz, Amps={selectedReport.load75Amps}A</div>
                        <div><strong>80% Load:</strong> Voltage={selectedReport.load100Voltage}V, Frequency={selectedReport.load100Frequency}Hz, Amps={selectedReport.load100Amps}A</div>
                      </div>
                    </div>

                    {/* Observations */}
                    {selectedReport.observations && (
                      <div className="bg-yellow-50 p-4 rounded-lg">
                        <h3 className="font-semibold mb-2">Observations</h3>
                        <p className="text-sm whitespace-pre-wrap">{selectedReport.observations}</p>
                      </div>
                    )}

                    {/* Technical Notes */}
                    {selectedReport.techNotes && (
                      <div className="bg-orange-50 p-4 rounded-lg">
                        <h3 className="font-semibold mb-2">Technical Notes</h3>
                        <p className="text-sm whitespace-pre-wrap">{selectedReport.techNotes}</p>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
