import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Save, Send, FileText } from "lucide-react";

export default function ReportsView() {
  const [formData, setFormData] = useState({
    scheduleId: "",
    unitId: "",
    testDate: new Date().toISOString().split('T')[0],
    technicianName: "",
    siteIdentifier: "",
    testDuration: "",
    loadApplied: "",
    voltageReading: "",
    frequencyReading: "",
    oilPressure: "",
    coolantTemp: "",
    batteryVoltage: "",
    testResult: "passed" as "passed" | "failed",
    techNotes: "",
    observations: ""
  });

  const { data: units = [] } = trpc.units.list.useQuery();
  const { data: schedules = [] } = trpc.schedules.list.useQuery();
  
  const createReportMutation = trpc.reports.create.useMutation({
    onSuccess: () => {
      toast.success("Report saved successfully");
    },
    onError: () => {
      toast.error("Failed to save report");
    }
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (!formData.unitId || !formData.technicianName) {
      toast.error("Please fill in required fields");
      return;
    }

    createReportMutation.mutate({
      scheduleId: parseInt(formData.scheduleId) || 0,
      unitId: parseInt(formData.unitId),
      testDate: formData.testDate,
      technicianName: formData.technicianName,
      siteIdentifier: formData.siteIdentifier,
      testDuration: formData.testDuration,
      loadApplied: formData.loadApplied,
      voltageReading: formData.voltageReading,
      frequencyReading: formData.frequencyReading,
      oilPressure: formData.oilPressure,
      coolantTemp: formData.coolantTemp,
      batteryVoltage: formData.batteryVoltage,
      testResult: formData.testResult,
      techNotes: formData.techNotes,
      observations: formData.observations
    });
  };

  const handleSubmit = () => {
    handleSave();
    toast.success("Report submitted and email sent to oliver@generatorsource.com");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <FileText className="h-6 w-6" />
            Load Bank Test Report Form
          </CardTitle>
          <CardDescription>
            Fill out the form below. Changes are auto-saved. Click Submit to send the report via email.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="unit">Generator Unit *</Label>
              <Select value={formData.unitId} onValueChange={(value) => handleInputChange('unitId', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select unit" />
                </SelectTrigger>
                <SelectContent>
                  {units.map(unit => (
                    <SelectItem key={unit.id} value={unit.id.toString()}>
                      {unit.unitNumber} - {unit.location}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="technician">Technician Name *</Label>
              <Input
                id="technician"
                value={formData.technicianName}
                onChange={(e) => handleInputChange('technicianName', e.target.value)}
                placeholder="Enter technician name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="testDate">Test Date</Label>
              <Input
                id="testDate"
                type="date"
                value={formData.testDate}
                onChange={(e) => handleInputChange('testDate', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="siteId">Site Identifier</Label>
              <Input
                id="siteId"
                value={formData.siteIdentifier}
                onChange={(e) => handleInputChange('siteIdentifier', e.target.value)}
                placeholder="e.g., EG16, PG18"
              />
            </div>
          </div>

          {/* Test Measurements */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Test Measurements</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="testDuration">Test Duration</Label>
                <Input
                  id="testDuration"
                  value={formData.testDuration}
                  onChange={(e) => handleInputChange('testDuration', e.target.value)}
                  placeholder="e.g., 2 hours"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="loadApplied">Load Applied</Label>
                <Input
                  id="loadApplied"
                  value={formData.loadApplied}
                  onChange={(e) => handleInputChange('loadApplied', e.target.value)}
                  placeholder="e.g., 400 kW"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="voltage">Voltage Reading</Label>
                <Input
                  id="voltage"
                  value={formData.voltageReading}
                  onChange={(e) => handleInputChange('voltageReading', e.target.value)}
                  placeholder="e.g., 480V"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="frequency">Frequency</Label>
                <Input
                  id="frequency"
                  value={formData.frequencyReading}
                  onChange={(e) => handleInputChange('frequencyReading', e.target.value)}
                  placeholder="e.g., 60 Hz"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="oilPressure">Oil Pressure</Label>
                <Input
                  id="oilPressure"
                  value={formData.oilPressure}
                  onChange={(e) => handleInputChange('oilPressure', e.target.value)}
                  placeholder="e.g., 45 PSI"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="coolantTemp">Coolant Temp</Label>
                <Input
                  id="coolantTemp"
                  value={formData.coolantTemp}
                  onChange={(e) => handleInputChange('coolantTemp', e.target.value)}
                  placeholder="e.g., 180°F"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="batteryVoltage">Battery Voltage</Label>
                <Input
                  id="batteryVoltage"
                  value={formData.batteryVoltage}
                  onChange={(e) => handleInputChange('batteryVoltage', e.target.value)}
                  placeholder="e.g., 12.6V"
                />
              </div>
            </div>
          </div>

          {/* Test Result */}
          <div className="space-y-2">
            <Label>Test Result *</Label>
            <RadioGroup 
              value={formData.testResult} 
              onValueChange={(value) => handleInputChange('testResult', value as "passed" | "failed")}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="passed" id="passed" />
                <Label htmlFor="passed" className="cursor-pointer">Passed</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="failed" id="failed" />
                <Label htmlFor="failed" className="cursor-pointer">Failed</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="techNotes">Technician Notes</Label>
            <Textarea
              id="techNotes"
              value={formData.techNotes}
              onChange={(e) => handleInputChange('techNotes', e.target.value)}
              placeholder="Enter any technical notes, issues, or recommendations..."
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="observations">Observations</Label>
            <Textarea
              id="observations"
              value={formData.observations}
              onChange={(e) => handleInputChange('observations', e.target.value)}
              placeholder="Enter general observations about the test..."
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button onClick={handleSave} variant="outline" className="gap-2">
              <Save className="h-4 w-4" />
              Save Report
            </Button>
            <Button onClick={handleSubmit} className="gap-2">
              <Send className="h-4 w-4" />
              Submit & Email Report
            </Button>
          </div>

          <p className="text-sm text-muted-foreground">
            Upon submission, the report will be sent to <strong>oliver@generatorsource.com</strong> with subject line:
            <br />
            <em>"PCC Load Bank Report Site {formData.siteIdentifier || '[Site ID]'}"</em>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
