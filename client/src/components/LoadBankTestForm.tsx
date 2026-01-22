import { useState, useEffect } from "react";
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

interface LoadStepData {
  time: string;
  coolantTemp: string;
  oilPress: string;
  ambTemp: string;
  phaseNeutral: string;
  phasePhase: string;
  phaseA: string;
  phaseB: string;
  phaseC: string;
  freqHz: string;
  kwApplied: string;
  percentCapacity: string;
  comments: string;
}

export default function LoadBankTestForm({ open, onClose, scheduleId, unitId, unitNumber }: LoadBankTestFormProps) {
  // Fetch unit data to get setup info
  const { data: units } = trpc.units.list.useQuery();
  const unit = units?.find(u => u.id === unitId);
  
  const [formData, setFormData] = useState({
    // Test info
    testDate: new Date().toISOString().split('T')[0],
    technicianName: "",
    testResult: "passed" as "passed" | "failed",
    
    // Setup info (pulled from unit data)
    manufacturer: unit?.manufacturer || "",
    model: unit?.model || "",
    kwRating: unit?.kw?.toString() || "",
    voltage: unit?.voltage || "",
    amperageAt1PF: "", // New field
    
    // Load step data for each load level
    noLoad: {
      time: "",
      coolantTemp: "",
      oilPress: "",
      ambTemp: "",
      phaseNeutral: "",
      phasePhase: "",
      phaseA: "",
      phaseB: "",
      phaseC: "",
      freqHz: "",
      kwApplied: "0",
      percentCapacity: "0",
      comments: "",
    } as LoadStepData,
    load25: {
      time: "",
      coolantTemp: "",
      oilPress: "",
      ambTemp: "",
      phaseNeutral: "",
      phasePhase: "",
      phaseA: "",
      phaseB: "",
      phaseC: "",
      freqHz: "",
      kwApplied: "",
      percentCapacity: "25",
      comments: "",
    } as LoadStepData,
    load50: {
      time: "",
      coolantTemp: "",
      oilPress: "",
      ambTemp: "",
      phaseNeutral: "",
      phasePhase: "",
      phaseA: "",
      phaseB: "",
      phaseC: "",
      freqHz: "",
      kwApplied: "",
      percentCapacity: "50",
      comments: "",
    } as LoadStepData,
    load75: {
      time: "",
      coolantTemp: "",
      oilPress: "",
      ambTemp: "",
      phaseNeutral: "",
      phasePhase: "",
      phaseA: "",
      phaseB: "",
      phaseC: "",
      freqHz: "",
      kwApplied: "",
      percentCapacity: "75",
      comments: "",
    } as LoadStepData,
    load100: {
      time: "",
      coolantTemp: "",
      oilPress: "",
      ambTemp: "",
      phaseNeutral: "",
      phasePhase: "",
      phaseA: "",
      phaseB: "",
      phaseC: "",
      freqHz: "",
      kwApplied: "",
      percentCapacity: "100",
      comments: "",
    } as LoadStepData,
    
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
      }, 30000);
      setAutoSaveTimer(timer);
      
      return () => {
        if (timer) clearInterval(timer);
      };
    }
  }, [open, formData]);

  const handleAutoSave = () => {
    // Flatten the data for saving
    const dataToSave = {
      scheduleId,
      unitId,
      testDate: formData.testDate,
      technicianName: formData.technicianName,
      testResult: formData.testResult,
      // Store load step data as JSON strings in existing fields
      noLoadVoltage: formData.noLoad.phasePhase,
      noLoadFrequency: formData.noLoad.freqHz,
      load25Voltage: formData.load25.phasePhase,
      load25Frequency: formData.load25.freqHz,
      load25Amps: formData.load25.phaseA,
      load50Voltage: formData.load50.phasePhase,
      load50Frequency: formData.load50.freqHz,
      load50Amps: formData.load50.phaseA,
      load75Voltage: formData.load75.phasePhase,
      load75Frequency: formData.load75.freqHz,
      load75Amps: formData.load75.phaseA,
      load100Voltage: formData.load100.phasePhase,
      load100Frequency: formData.load100.freqHz,
      load100Amps: formData.load100.phaseA,
      observations: formData.observations,
      techNotes: formData.techNotes,
    };
    
    if (reportId) {
      updateReportMutation.mutate({
        id: reportId,
        ...dataToSave,
      }, {
        onSuccess: () => {
          toast.success("Auto-saved", { duration: 1000 });
        },
      });
    } else {
      saveReportMutation.mutate(dataToSave, {
        onSuccess: (data) => {
          setReportId(data.id);
          toast.success("Auto-saved", { duration: 1000 });
        },
      });
    }
  };

  const handleSubmit = () => {
    const dataToSave = {
      scheduleId,
      unitId,
      testDate: formData.testDate,
      technicianName: formData.technicianName,
      testResult: formData.testResult,
      noLoadVoltage: formData.noLoad.phasePhase,
      noLoadFrequency: formData.noLoad.freqHz,
      load25Voltage: formData.load25.phasePhase,
      load25Frequency: formData.load25.freqHz,
      load25Amps: formData.load25.phaseA,
      load50Voltage: formData.load50.phasePhase,
      load50Frequency: formData.load50.freqHz,
      load50Amps: formData.load50.phaseA,
      load75Voltage: formData.load75.phasePhase,
      load75Frequency: formData.load75.freqHz,
      load75Amps: formData.load75.phaseA,
      load100Voltage: formData.load100.phasePhase,
      load100Frequency: formData.load100.freqHz,
      load100Amps: formData.load100.phaseA,
      observations: formData.observations,
      techNotes: formData.techNotes,
    };
    
    if (reportId) {
      updateReportMutation.mutate({
        id: reportId,
        ...dataToSave,
      }, {
        onSuccess: () => {
          toast.success("Report saved and submitted successfully!");
          onClose();
        },
      });
    } else {
      saveReportMutation.mutate(dataToSave, {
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

  const updateLoadStep = (step: 'noLoad' | 'load25' | 'load50' | 'load75' | 'load100', field: keyof LoadStepData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [step]: {
        ...prev[step],
        [field]: value,
      },
    }));
  };

  const fillCurrentTime = (step: 'noLoad' | 'load25' | 'load50' | 'load75' | 'load100') => {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const timeString = `${hours}:${minutes}`;
    updateLoadStep(step, 'time', timeString);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Load Bank Test Report - Unit {unitNumber}</DialogTitle>
          <p className="text-sm text-muted-foreground">Form auto-saves every 30 seconds • Power Factor 1.0</p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Setup Information Section */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-4">Setup Information</h3>
            <div className="grid grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label>Manufacturer</Label>
                <Input value={formData.manufacturer} onChange={(e) => updateField('manufacturer', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Model</Label>
                <Input value={formData.model} onChange={(e) => updateField('model', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>kW Rating</Label>
                <Input value={formData.kwRating} onChange={(e) => updateField('kwRating', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Voltage</Label>
                <Input value={formData.voltage} onChange={(e) => updateField('voltage', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Amperage @ 1.0PF</Label>
                <Input value={formData.amperageAt1PF} onChange={(e) => updateField('amperageAt1PF', e.target.value)} placeholder="e.g., 150" />
              </div>
            </div>
          </div>

          {/* Test Information */}
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-4">Test Information</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Test Date</Label>
                <Input type="date" value={formData.testDate} onChange={(e) => updateField('testDate', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Technician Name</Label>
                <Input value={formData.technicianName} onChange={(e) => updateField('technicianName', e.target.value)} placeholder="Enter technician name" />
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

          {/* Load Step Table */}
          <div className="bg-white border rounded-lg overflow-hidden">
            <div className="bg-gray-100 p-3 border-b">
              <h3 className="font-semibold text-lg">Load Test Data - Power Factor 1.0</h3>
            </div>
            
            {/* Table Header */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b-2">
                  <tr>
                    <th className="p-2 text-left border-r font-semibold" rowSpan={2}>Time</th>
                    <th className="p-2 text-center border-r font-semibold" rowSpan={2}>Coolant<br/>Temp.</th>
                    <th className="p-2 text-center border-r font-semibold" rowSpan={2}>Oil<br/>Press.</th>
                    <th className="p-2 text-center border-r font-semibold" rowSpan={2}>Amb<br/>Temp.</th>
                    <th className="p-2 text-center border-r font-semibold bg-blue-100" colSpan={2}>Total Voltage</th>
                    <th className="p-2 text-center border-r font-semibold bg-yellow-100" colSpan={3}>Amperage</th>
                    <th className="p-2 text-center border-r font-semibold" rowSpan={2}>Freq. Hz</th>
                    <th className="p-2 text-center border-r font-semibold" rowSpan={2}>kW Applied</th>
                    <th className="p-2 text-center border-r font-semibold" rowSpan={2}>% of<br/>Capacity</th>
                    <th className="p-2 text-center font-semibold" rowSpan={2}>Comments</th>
                  </tr>
                  <tr>
                    <th className="p-2 text-center border-r font-semibold bg-blue-50">Phase /<br/>Neutral</th>
                    <th className="p-2 text-center border-r font-semibold bg-blue-50">Phase /<br/>Phase</th>
                    <th className="p-2 text-center border-r font-semibold bg-yellow-50">Phase A</th>
                    <th className="p-2 text-center border-r font-semibold bg-yellow-50">Phase B</th>
                    <th className="p-2 text-center border-r font-semibold bg-yellow-50">Phase C</th>
                  </tr>
                </thead>
                <tbody>
                  {/* No Load Row */}
                  <tr className="border-b hover:bg-gray-50">
                    <td className="p-1 border-r">
                      <Input
                        value={formData.noLoad.time}
                        onChange={(e) => updateLoadStep('noLoad', 'time', e.target.value)}
                        onClick={() => fillCurrentTime('noLoad')}
                        placeholder="HH:MM"
                        className="h-8 text-xs"
                      />
                    </td>
                    <td className="p-1 border-r"><Input value={formData.noLoad.coolantTemp} onChange={(e) => updateLoadStep('noLoad', 'coolantTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.noLoad.oilPress} onChange={(e) => updateLoadStep('noLoad', 'oilPress', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.noLoad.ambTemp} onChange={(e) => updateLoadStep('noLoad', 'ambTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.noLoad.phaseNeutral} onChange={(e) => updateLoadStep('noLoad', 'phaseNeutral', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.noLoad.phasePhase} onChange={(e) => updateLoadStep('noLoad', 'phasePhase', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.noLoad.phaseA} onChange={(e) => updateLoadStep('noLoad', 'phaseA', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.noLoad.phaseB} onChange={(e) => updateLoadStep('noLoad', 'phaseB', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.noLoad.phaseC} onChange={(e) => updateLoadStep('noLoad', 'phaseC', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.noLoad.freqHz} onChange={(e) => updateLoadStep('noLoad', 'freqHz', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.noLoad.kwApplied} onChange={(e) => updateLoadStep('noLoad', 'kwApplied', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.noLoad.percentCapacity} onChange={(e) => updateLoadStep('noLoad', 'percentCapacity', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1"><Input value={formData.noLoad.comments} onChange={(e) => updateLoadStep('noLoad', 'comments', e.target.value)} className="h-8 text-xs" placeholder="No load" /></td>
                  </tr>

                  {/* 25% Load Row */}
                  <tr className="border-b hover:bg-gray-50">
                    <td className="p-1 border-r">
                      <Input
                        value={formData.load25.time}
                        onChange={(e) => updateLoadStep('load25', 'time', e.target.value)}
                        onClick={() => fillCurrentTime('load25')}
                        placeholder="HH:MM"
                        className="h-8 text-xs"
                      />
                    </td>
                    <td className="p-1 border-r"><Input value={formData.load25.coolantTemp} onChange={(e) => updateLoadStep('load25', 'coolantTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load25.oilPress} onChange={(e) => updateLoadStep('load25', 'oilPress', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load25.ambTemp} onChange={(e) => updateLoadStep('load25', 'ambTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load25.phaseNeutral} onChange={(e) => updateLoadStep('load25', 'phaseNeutral', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load25.phasePhase} onChange={(e) => updateLoadStep('load25', 'phasePhase', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load25.phaseA} onChange={(e) => updateLoadStep('load25', 'phaseA', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load25.phaseB} onChange={(e) => updateLoadStep('load25', 'phaseB', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load25.phaseC} onChange={(e) => updateLoadStep('load25', 'phaseC', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load25.freqHz} onChange={(e) => updateLoadStep('load25', 'freqHz', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load25.kwApplied} onChange={(e) => updateLoadStep('load25', 'kwApplied', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load25.percentCapacity} onChange={(e) => updateLoadStep('load25', 'percentCapacity', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1"><Input value={formData.load25.comments} onChange={(e) => updateLoadStep('load25', 'comments', e.target.value)} className="h-8 text-xs" placeholder="25% load" /></td>
                  </tr>

                  {/* 50% Load Row */}
                  <tr className="border-b hover:bg-gray-50">
                    <td className="p-1 border-r">
                      <Input
                        value={formData.load50.time}
                        onChange={(e) => updateLoadStep('load50', 'time', e.target.value)}
                        onClick={() => fillCurrentTime('load50')}
                        placeholder="HH:MM"
                        className="h-8 text-xs"
                      />
                    </td>
                    <td className="p-1 border-r"><Input value={formData.load50.coolantTemp} onChange={(e) => updateLoadStep('load50', 'coolantTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load50.oilPress} onChange={(e) => updateLoadStep('load50', 'oilPress', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load50.ambTemp} onChange={(e) => updateLoadStep('load50', 'ambTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load50.phaseNeutral} onChange={(e) => updateLoadStep('load50', 'phaseNeutral', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load50.phasePhase} onChange={(e) => updateLoadStep('load50', 'phasePhase', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load50.phaseA} onChange={(e) => updateLoadStep('load50', 'phaseA', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load50.phaseB} onChange={(e) => updateLoadStep('load50', 'phaseB', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load50.phaseC} onChange={(e) => updateLoadStep('load50', 'phaseC', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load50.freqHz} onChange={(e) => updateLoadStep('load50', 'freqHz', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load50.kwApplied} onChange={(e) => updateLoadStep('load50', 'kwApplied', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load50.percentCapacity} onChange={(e) => updateLoadStep('load50', 'percentCapacity', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1"><Input value={formData.load50.comments} onChange={(e) => updateLoadStep('load50', 'comments', e.target.value)} className="h-8 text-xs" placeholder="50% load" /></td>
                  </tr>

                  {/* 75% Load Row */}
                  <tr className="border-b hover:bg-gray-50">
                    <td className="p-1 border-r">
                      <Input
                        value={formData.load75.time}
                        onChange={(e) => updateLoadStep('load75', 'time', e.target.value)}
                        onClick={() => fillCurrentTime('load75')}
                        placeholder="HH:MM"
                        className="h-8 text-xs"
                      />
                    </td>
                    <td className="p-1 border-r"><Input value={formData.load75.coolantTemp} onChange={(e) => updateLoadStep('load75', 'coolantTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load75.oilPress} onChange={(e) => updateLoadStep('load75', 'oilPress', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load75.ambTemp} onChange={(e) => updateLoadStep('load75', 'ambTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load75.phaseNeutral} onChange={(e) => updateLoadStep('load75', 'phaseNeutral', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load75.phasePhase} onChange={(e) => updateLoadStep('load75', 'phasePhase', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load75.phaseA} onChange={(e) => updateLoadStep('load75', 'phaseA', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load75.phaseB} onChange={(e) => updateLoadStep('load75', 'phaseB', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load75.phaseC} onChange={(e) => updateLoadStep('load75', 'phaseC', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load75.freqHz} onChange={(e) => updateLoadStep('load75', 'freqHz', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load75.kwApplied} onChange={(e) => updateLoadStep('load75', 'kwApplied', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load75.percentCapacity} onChange={(e) => updateLoadStep('load75', 'percentCapacity', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1"><Input value={formData.load75.comments} onChange={(e) => updateLoadStep('load75', 'comments', e.target.value)} className="h-8 text-xs" placeholder="75% load" /></td>
                  </tr>

                  {/* 100% Load Row */}
                  <tr className="border-b hover:bg-gray-50">
                    <td className="p-1 border-r">
                      <Input
                        value={formData.load100.time}
                        onChange={(e) => updateLoadStep('load100', 'time', e.target.value)}
                        onClick={() => fillCurrentTime('load100')}
                        placeholder="HH:MM"
                        className="h-8 text-xs"
                      />
                    </td>
                    <td className="p-1 border-r"><Input value={formData.load100.coolantTemp} onChange={(e) => updateLoadStep('load100', 'coolantTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load100.oilPress} onChange={(e) => updateLoadStep('load100', 'oilPress', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load100.ambTemp} onChange={(e) => updateLoadStep('load100', 'ambTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load100.phaseNeutral} onChange={(e) => updateLoadStep('load100', 'phaseNeutral', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load100.phasePhase} onChange={(e) => updateLoadStep('load100', 'phasePhase', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load100.phaseA} onChange={(e) => updateLoadStep('load100', 'phaseA', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load100.phaseB} onChange={(e) => updateLoadStep('load100', 'phaseB', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load100.phaseC} onChange={(e) => updateLoadStep('load100', 'phaseC', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load100.freqHz} onChange={(e) => updateLoadStep('load100', 'freqHz', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load100.kwApplied} onChange={(e) => updateLoadStep('load100', 'kwApplied', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load100.percentCapacity} onChange={(e) => updateLoadStep('load100', 'percentCapacity', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1"><Input value={formData.load100.comments} onChange={(e) => updateLoadStep('load100', 'comments', e.target.value)} className="h-8 text-xs" placeholder="100% load" /></td>
                  </tr>
                </tbody>
              </table>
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
