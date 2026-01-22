import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface LoadBankTestFormProps {
  open: boolean;
  onClose: () => void;
  scheduleId: number;
  unitId: number;
  unitNumber: string;
}

export default function LoadBankTestForm({ open, onClose, scheduleId, unitId, unitNumber }: LoadBankTestFormProps) {
  const [formData, setFormData] = useState({
    // Test info
    testDate: new Date().toISOString().split('T')[0],
    technicianName: "",
    testResult: "passed" as "passed" | "failed",
    
    // Load test data
    noLoadVoltage: "",
    noLoadFrequency: "",
    load25Voltage: "",
    load25Frequency: "",
    load25Amps: "",
    load50Voltage: "",
    load50Frequency: "",
    load50Amps: "",
    load75Voltage: "",
    load75Frequency: "",
    load75Amps: "",
    load100Voltage: "",
    load100Frequency: "",
    load100Amps: "",
    
    // Environmental Conditions
    ambientTemperature: "",
    humidity: "",
    weather: "",
    
    // Observations
    observations: "",
    techNotes: "",
  });

  const saveReportMutation = trpc.reports.create.useMutation();
  const updateReportMutation = trpc.reports.update.useMutation();
  const [reportId, setReportId] = useState<number | null>(null);
  const [autoSaveTimer, setAutoSaveTimer] = useState<NodeJS.Timeout | null>(null);

  // Auto-save every 30 seconds
  useEffect(() => {
    if (open) {
      const timer = setInterval(() => {
        handleAutoSave();
      }, 30000); // 30 seconds
      setAutoSaveTimer(timer);
      
      return () => {
        if (timer) clearInterval(timer);
      };
    }
  }, [open, formData]);

  const handleAutoSave = () => {
    if (reportId) {
      // Update existing report
      updateReportMutation.mutate({
        id: reportId,
        ...formData,
      }, {
        onSuccess: () => {
          toast.success("Auto-saved", { duration: 1000 });
        },
      });
    } else {
      // Create new report
      saveReportMutation.mutate({
        scheduleId,
        unitId,
        ...formData,
      }, {
        onSuccess: (data) => {
          setReportId(data.id);
          toast.success("Auto-saved", { duration: 1000 });
        },
      });
    }
  };

  const handleSubmit = () => {
    if (reportId) {
      updateReportMutation.mutate({
        id: reportId,
        ...formData,
      }, {
        onSuccess: () => {
          toast.success("Report saved and submitted successfully!");
          onClose();
        },
      });
    } else {
      saveReportMutation.mutate({
        scheduleId,
        unitId,
        ...formData,
      }, {
        onSuccess: () => {
          toast.success("Report saved and submitted successfully!");
          onClose();
        },
      });
    }
  };

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Load Bank Test Form - Unit {unitNumber}</DialogTitle>
          <p className="text-sm text-muted-foreground">Form auto-saves every 30 seconds</p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Test Information */}
          <div className="bg-blue-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">Test Information</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Test Date</Label>
                <Input
                  type="date"
                  value={formData.testDate}
                  onChange={(e) => updateField('testDate', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Technician Name</Label>
                <Input
                  value={formData.technicianName}
                  onChange={(e) => updateField('technicianName', e.target.value)}
                  placeholder="Enter technician name"
                />
              </div>
              <div className="space-y-2">
                <Label>Test Result</Label>
                <Select value={formData.testResult} onValueChange={(val) => updateField('testResult', val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="passed">PASS</SelectItem>
                    <SelectItem value="failed">FAIL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* No Load Test */}
          <div className="bg-gray-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">No Load Test</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Voltage (V)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.noLoadVoltage}
                  onChange={(e) => updateField('noLoadVoltage', e.target.value)}
                  placeholder="e.g., 240.5"
                />
              </div>
              <div className="space-y-2">
                <Label>Frequency (Hz)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.noLoadFrequency}
                  onChange={(e) => updateField('noLoadFrequency', e.target.value)}
                  placeholder="e.g., 60.0"
                />
              </div>
            </div>
          </div>

          {/* 25% Load Test */}
          <div className="bg-yellow-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">25% Load Test</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Voltage (V)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.load25Voltage}
                  onChange={(e) => updateField('load25Voltage', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Frequency (Hz)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.load25Frequency}
                  onChange={(e) => updateField('load25Frequency', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Amps (A)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.load25Amps}
                  onChange={(e) => updateField('load25Amps', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* 50% Load Test */}
          <div className="bg-orange-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">50% Load Test</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Voltage (V)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.load50Voltage}
                  onChange={(e) => updateField('load50Voltage', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Frequency (Hz)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.load50Frequency}
                  onChange={(e) => updateField('load50Frequency', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Amps (A)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.load50Amps}
                  onChange={(e) => updateField('load50Amps', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* 75% Load Test */}
          <div className="bg-red-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">75% Load Test</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Voltage (V)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.load75Voltage}
                  onChange={(e) => updateField('load75Voltage', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Frequency (Hz)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.load75Frequency}
                  onChange={(e) => updateField('load75Frequency', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Amps (A)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.load75Amps}
                  onChange={(e) => updateField('load75Amps', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* 100% Load Test */}
          <div className="bg-green-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">100% Load Test</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Voltage (V)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.load100Voltage}
                  onChange={(e) => updateField('load100Voltage', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Frequency (Hz)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.load100Frequency}
                  onChange={(e) => updateField('load100Frequency', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Amps (A)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.load100Amps}
                  onChange={(e) => updateField('load100Amps', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Environmental Conditions */}
          <div className="bg-blue-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">Environmental Conditions</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Ambient Temperature (°F)</Label>
                <Input
                  type="number"
                  value={formData.ambientTemperature}
                  onChange={(e) => updateField('ambientTemperature', e.target.value)}
                  placeholder="e.g., 75"
                />
              </div>
              <div className="space-y-2">
                <Label>Humidity (%)</Label>
                <Input
                  type="number"
                  value={formData.humidity}
                  onChange={(e) => updateField('humidity', e.target.value)}
                  placeholder="e.g., 60"
                />
              </div>
              <div className="space-y-2">
                <Label>Weather Conditions</Label>
                <Input
                  value={formData.weather}
                  onChange={(e) => updateField('weather', e.target.value)}
                  placeholder="e.g., Clear, Cloudy, Rainy"
                />
              </div>
            </div>
          </div>

          {/* Observations and Notes */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Observations</Label>
              <Textarea
                value={formData.observations}
                onChange={(e) => updateField('observations', e.target.value)}
                placeholder="Enter any observations during the test..."
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Technical Notes</Label>
              <Textarea
                value={formData.techNotes}
                onChange={(e) => updateField('techNotes', e.target.value)}
                placeholder="Enter any technical notes or issues..."
                rows={3}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-end pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleAutoSave} variant="secondary">
              Save Draft
            </Button>
            <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
              Submit Report
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
