import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, XCircle, Clock, Calendar, FileText, ClipboardCheck, Search, AlertCircle } from "lucide-react";
import ScheduleDetailPanel from "@/components/ScheduleDetailPanel";
import LoadBankTestForm from "@/components/LoadBankTestForm";
import UnitSetupForm from "@/components/UnitSetupForm";

export default function UnitsView() {
  const { data: units = [], isLoading: unitsLoading } = trpc.units.list.useQuery();
  const { data: schedules = [] } = trpc.schedules.list.useQuery();
  const { data: reports = [] } = trpc.reports.list.useQuery();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loadBankFilter, setLoadBankFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"unitNumber" | "status" | "lastTest">("unitNumber");
  
  const [selectedSchedule, setSelectedSchedule] = useState<any>(null);
  const [selectedUnit, setSelectedUnit] = useState<any>(null);
  const [showScheduleDetail, setShowScheduleDetail] = useState(false);
  const [showLoadBankForm, setShowLoadBankForm] = useState(false);
  const [showSetupForm, setShowSetupForm] = useState(false);

  // Enrich units with schedule and report data
  const enrichedUnits = useMemo(() => {
    return units.map(unit => {
      const unitSchedules = schedules.filter((s: any) => s.unitId === unit.id);
      const latestSchedule = unitSchedules.sort((a: any, b: any) => 
        new Date(b.scheduleDate).getTime() - new Date(a.scheduleDate).getTime()
      )[0];
      
      const unitReports = reports.filter((r: any) => r.unitId === unit.id);
      const hasSetupSheet = unitReports.some((r: any) => r.testType === 'setup');
      const hasLoadBankReport = unitReports.some((r: any) => r.testType === 'loadbank');
      
      let status = "not_scheduled";
      if (latestSchedule) {
        status = latestSchedule.status || "scheduled";
      }
      
      return {
        ...unit,
        status,
        latestSchedule,
        hasSetupSheet,
        hasLoadBankReport,
        lastTestDate: latestSchedule?.scheduleDate || null,
      };
    });
  }, [units, schedules, reports]);

  // Filter and sort
  const filteredUnits = useMemo(() => {
    let filtered = enrichedUnits;
    
    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(unit => 
        unit.unitNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        unit.manufacturer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        unit.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        unit.location?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(unit => unit.status === statusFilter);
    }
    
    // Load bank filter
    if (loadBankFilter !== "all") {
      filtered = filtered.filter(unit => unit.loadBank === loadBankFilter);
    }
    
    // Sort
    filtered.sort((a, b) => {
      let aVal, bVal;
      
      if (sortBy === "unitNumber") {
        aVal = a.unitNumber || "";
        bVal = b.unitNumber || "";
        return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      } else if (sortBy === "status") {
        const statusOrder = { "passed": 1, "passed_with_issues": 2, "scheduled": 3, "confirmed": 4, "issues": 5, "failed": 6, "not_scheduled": 7 };
        aVal = statusOrder[a.status as keyof typeof statusOrder] || 99;
        bVal = statusOrder[b.status as keyof typeof statusOrder] || 99;
        return aVal - bVal;
      } else if (sortBy === "lastTest") {
        aVal = a.lastTestDate ? new Date(a.lastTestDate).getTime() : 0;
        bVal = b.lastTestDate ? new Date(b.lastTestDate).getTime() : 0;
        return bVal - aVal; // Most recent first
      }
      return 0;
    });
    
    return filtered;
  }, [enrichedUnits, searchTerm, statusFilter, loadBankFilter, sortBy]);

  // Calculate stats
  const stats = useMemo(() => {
    const passed = enrichedUnits.filter(u => u.status === "passed").length;
    const passedWithIssues = enrichedUnits.filter(u => u.status === "passed_with_issues").length;
    const needAttention = enrichedUnits.filter(u => u.status === "issues" || u.status === "failed").length;
    const notScheduled = enrichedUnits.filter(u => u.status === "not_scheduled").length;
    const scheduled = enrichedUnits.filter(u => u.status === "scheduled" || u.status === "confirmed").length;
    
    return { passed, passedWithIssues, needAttention, notScheduled, scheduled };
  }, [enrichedUnits]);

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      "not_scheduled": { label: "Not Scheduled", color: "bg-gray-500", icon: Clock },
      "scheduled": { label: "Scheduled", color: "bg-blue-500", icon: Calendar },
      "confirmed": { label: "Confirmed", color: "bg-blue-600", icon: CheckCircle2 },
      "passed": { label: "Passed", color: "bg-green-500", icon: CheckCircle2 },
      "passed_with_issues": { label: "Passed with Issues", color: "bg-orange-500", icon: AlertCircle },
      "issues": { label: "Issues/Follow-up", color: "bg-red-400", icon: AlertCircle },
      "failed": { label: "Failed/Aborted", color: "bg-red-600", icon: XCircle },
      "finished": { label: "Finished", color: "bg-green-600", icon: CheckCircle2 },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.not_scheduled;
    const Icon = config.icon;
    
    return (
      <Badge className={`${config.color} text-white flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  const handleViewDetails = (unit: any) => {
    if (unit.latestSchedule) {
      setSelectedSchedule(unit.latestSchedule);
      setSelectedUnit(unit);
      setShowScheduleDetail(true);
    }
  };

  const handleViewSetupSheet = (unit: any) => {
    setSelectedUnit(unit);
    setSelectedSchedule(unit.latestSchedule);
    setShowSetupForm(true);
  };

  const handleViewLoadBankReport = (unit: any) => {
    setSelectedUnit(unit);
    setSelectedSchedule(unit.latestSchedule);
    setShowLoadBankForm(true);
  };

  if (unitsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading units...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">{stats.passed}</div>
            <div className="text-sm text-muted-foreground">Passed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-orange-600">{stats.passedWithIssues}</div>
            <div className="text-sm text-muted-foreground">Passed w/ Issues</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-red-600">{stats.needAttention}</div>
            <div className="text-sm text-muted-foreground">Need Attention</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-600">{stats.scheduled}</div>
            <div className="text-sm text-muted-foreground">Scheduled</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-gray-600">{stats.notScheduled}</div>
            <div className="text-sm text-muted-foreground">Not Scheduled</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Unit Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search units..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="not_scheduled">Not Scheduled</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="passed">Passed</SelectItem>
                <SelectItem value="passed_with_issues">Passed with Issues</SelectItem>
                <SelectItem value="issues">Issues/Follow-up</SelectItem>
                <SelectItem value="failed">Failed/Aborted</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={loadBankFilter} onValueChange={setLoadBankFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by load bank" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Load Banks</SelectItem>
                <SelectItem value="1250 Avtron Trailer">1250 Avtron Trailer</SelectItem>
                <SelectItem value="100 Simplex Suitcase">100 Simplex Suitcase</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unitNumber">Unit Number</SelectItem>
                <SelectItem value="status">Status</SelectItem>
                <SelectItem value="lastTest">Last Test Date</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Units Table */}
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Unit #</TableHead>
                  <TableHead>Manufacturer</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>kW</TableHead>
                  <TableHead>Load Bank</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Forms</TableHead>
                  <TableHead>Last Test</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUnits.map((unit) => (
                  <TableRow key={unit.id}>
                    <TableCell>
                      <span className="font-bold text-blue-600 text-lg">{unit.unitNumber}</span>
                    </TableCell>
                    <TableCell>{unit.manufacturer}</TableCell>
                    <TableCell>{unit.model}</TableCell>
                    <TableCell>{unit.kw} kW</TableCell>
                    <TableCell>
                      <Badge className={unit.loadBank === "1250 Avtron Trailer" ? "bg-blue-500" : "bg-orange-500"}>
                        {unit.loadBank}
                      </Badge>
                    </TableCell>
                    <TableCell>{getStatusBadge(unit.status)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {unit.hasSetupSheet && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0"
                            onClick={() => handleViewSetupSheet(unit)}
                            title="View Setup Sheet"
                          >
                            <ClipboardCheck className="h-4 w-4 text-green-600" />
                          </Button>
                        )}
                        {unit.hasLoadBankReport && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0"
                            onClick={() => handleViewLoadBankReport(unit)}
                            title="View Load Bank Report"
                          >
                            <FileText className="h-4 w-4 text-green-600" />
                          </Button>
                        )}
                        {!unit.hasSetupSheet && !unit.hasLoadBankReport && (
                          <span className="text-xs text-muted-foreground">No forms</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {unit.lastTestDate ? new Date(unit.lastTestDate).toLocaleDateString() : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {unit.latestSchedule ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewDetails(unit)}
                          >
                            View Details
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="default"
                            disabled
                          >
                            Not Scheduled
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {filteredUnits.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No units found matching your filters.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Schedule Detail Dialog */}
      {showScheduleDetail && selectedSchedule && selectedUnit && (
        <ScheduleDetailPanel
          schedule={selectedSchedule}
          unit={selectedUnit}
          open={showScheduleDetail}
          onClose={() => {
            setShowScheduleDetail(false);
            setSelectedSchedule(null);
            setSelectedUnit(null);
          }}
          onUpdate={() => {
            // Refetch data when schedule is updated
          }}
        />
      )}

      {/* Load Bank Form Dialog */}
      {showLoadBankForm && selectedUnit && selectedSchedule && (
        <LoadBankTestForm
          open={showLoadBankForm}
          onClose={() => {
            setShowLoadBankForm(false);
            setSelectedUnit(null);
            setSelectedSchedule(null);
          }}
          scheduleId={selectedSchedule.id}
          unitId={selectedUnit.id}
          unitNumber={selectedUnit.unitNumber}
        />
      )}

      {/* Setup Form Dialog */}
      {showSetupForm && selectedUnit && selectedSchedule && (
        <UnitSetupForm
          open={showSetupForm}
          onClose={() => {
            setShowSetupForm(false);
            setSelectedUnit(null);
            setSelectedSchedule(null);
          }}
          scheduleId={selectedSchedule.id}
          unitId={selectedUnit.id}
          unitNumber={selectedUnit.unitNumber}
        />
      )}
    </div>
  );
}
