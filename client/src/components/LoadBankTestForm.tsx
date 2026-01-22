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
    
    // Customer Information
    site: unit?.location || "",
    generator: unit?.unitNumber || unitNumber,
    contact: "Louis Slaughter 850-982-3349",
    startHours: "",
    endHours: "",
    
    // Setup info (pulled from unit data)
    manufacturer: unit?.manufacturer || "",
    model: unit?.model || "",
    serialNumber: unit?.serialNumber || "",
    specNumber: "",
    engine: "",
    kwRating: unit?.kw?.toString() || "",
    voltage: unit?.voltage || "",
    phase: "",
    amperageAt1PF: "",
    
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
    load20: {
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
      percentCapacity: "20",
      comments: "",
    } as LoadStepData,
    load40: {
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
      percentCapacity: "40",
      comments: "",
    } as LoadStepData,
    load60: {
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
      percentCapacity: "60",
      comments: "",
    } as LoadStepData,
    load80: {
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
      percentCapacity: "80",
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
      load20Voltage: formData.load20.phasePhase,
      load20Frequency: formData.load20.freqHz,
      load20Amps: formData.load20.phaseA,
      load40Voltage: formData.load40.phasePhase,
      load40Frequency: formData.load40.freqHz,
      load40Amps: formData.load40.phaseA,
      load60Voltage: formData.load60.phasePhase,
      load60Frequency: formData.load60.freqHz,
      load60Amps: formData.load60.phaseA,
      load80Voltage: formData.load80.phasePhase,
      load80Frequency: formData.load80.freqHz,
      load80Amps: formData.load80.phaseA,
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
      load20Voltage: formData.load20.phasePhase,
      load20Frequency: formData.load20.freqHz,
      load20Amps: formData.load20.phaseA,
      load40Voltage: formData.load40.phasePhase,
      load40Frequency: formData.load40.freqHz,
      load40Amps: formData.load40.phaseA,
      load60Voltage: formData.load60.phasePhase,
      load60Frequency: formData.load60.freqHz,
      load60Amps: formData.load60.phaseA,
      load80Voltage: formData.load80.phasePhase,
      load80Frequency: formData.load80.freqHz,
      load80Amps: formData.load80.phaseA,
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

  const updateLoadStep = (step: 'noLoad' | 'load20' | 'load40' | 'load60' | 'load80', field: keyof LoadStepData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [step]: {
        ...prev[step],
        [field]: value,
      },
    }));
  };

  const fillCurrentTime = (step: 'noLoad' | 'load20' | 'load40' | 'load60' | 'load80') => {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const timeString = `${hours}:${minutes}`;
    updateLoadStep(step, 'time', timeString);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[98vw] w-[98vw] max-h-[98vh] h-[98vh] overflow-y-auto">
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
                        value={formData.load20.time}
                        onChange={(e) => updateLoadStep('load20', 'time', e.target.value)}
                        onClick={() => fillCurrentTime('load20')}
                        placeholder="HH:MM"
                        className="h-8 text-xs"
                      />
                    </td>
                    <td className="p-1 border-r"><Input value={formData.load20.coolantTemp} onChange={(e) => updateLoadStep('load20', 'coolantTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load20.oilPress} onChange={(e) => updateLoadStep('load20', 'oilPress', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load20.ambTemp} onChange={(e) => updateLoadStep('load20', 'ambTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load20.phaseNeutral} onChange={(e) => updateLoadStep('load20', 'phaseNeutral', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load20.phasePhase} onChange={(e) => updateLoadStep('load20', 'phasePhase', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load20.phaseA} onChange={(e) => updateLoadStep('load20', 'phaseA', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load20.phaseB} onChange={(e) => updateLoadStep('load20', 'phaseB', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load20.phaseC} onChange={(e) => updateLoadStep('load20', 'phaseC', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load20.freqHz} onChange={(e) => updateLoadStep('load20', 'freqHz', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load20.kwApplied} onChange={(e) => updateLoadStep('load20', 'kwApplied', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load20.percentCapacity} onChange={(e) => updateLoadStep('load20', 'percentCapacity', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1"><Input value={formData.load20.comments} onChange={(e) => updateLoadStep('load20', 'comments', e.target.value)} className="h-8 text-xs" placeholder="25% load" /></td>
                  </tr>

                  {/* 50% Load Row */}
                  <tr className="border-b hover:bg-gray-50">
                    <td className="p-1 border-r">
                      <Input
                        value={formData.load40.time}
                        onChange={(e) => updateLoadStep('load40', 'time', e.target.value)}
                        onClick={() => fillCurrentTime('load40')}
                        placeholder="HH:MM"
                        className="h-8 text-xs"
                      />
                    </td>
                    <td className="p-1 border-r"><Input value={formData.load40.coolantTemp} onChange={(e) => updateLoadStep('load40', 'coolantTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load40.oilPress} onChange={(e) => updateLoadStep('load40', 'oilPress', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load40.ambTemp} onChange={(e) => updateLoadStep('load40', 'ambTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load40.phaseNeutral} onChange={(e) => updateLoadStep('load40', 'phaseNeutral', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load40.phasePhase} onChange={(e) => updateLoadStep('load40', 'phasePhase', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load40.phaseA} onChange={(e) => updateLoadStep('load40', 'phaseA', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load40.phaseB} onChange={(e) => updateLoadStep('load40', 'phaseB', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load40.phaseC} onChange={(e) => updateLoadStep('load40', 'phaseC', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load40.freqHz} onChange={(e) => updateLoadStep('load40', 'freqHz', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load40.kwApplied} onChange={(e) => updateLoadStep('load40', 'kwApplied', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load40.percentCapacity} onChange={(e) => updateLoadStep('load40', 'percentCapacity', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1"><Input value={formData.load40.comments} onChange={(e) => updateLoadStep('load40', 'comments', e.target.value)} className="h-8 text-xs" placeholder="50% load" /></td>
                  </tr>

                  {/* 75% Load Row */}
                  <tr className="border-b hover:bg-gray-50">
                    <td className="p-1 border-r">
                      <Input
                        value={formData.load60.time}
                        onChange={(e) => updateLoadStep('load60', 'time', e.target.value)}
                        onClick={() => fillCurrentTime('load60')}
                        placeholder="HH:MM"
                        className="h-8 text-xs"
                      />
                    </td>
                    <td className="p-1 border-r"><Input value={formData.load60.coolantTemp} onChange={(e) => updateLoadStep('load60', 'coolantTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load60.oilPress} onChange={(e) => updateLoadStep('load60', 'oilPress', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load60.ambTemp} onChange={(e) => updateLoadStep('load60', 'ambTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load60.phaseNeutral} onChange={(e) => updateLoadStep('load60', 'phaseNeutral', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load60.phasePhase} onChange={(e) => updateLoadStep('load60', 'phasePhase', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load60.phaseA} onChange={(e) => updateLoadStep('load60', 'phaseA', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load60.phaseB} onChange={(e) => updateLoadStep('load60', 'phaseB', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load60.phaseC} onChange={(e) => updateLoadStep('load60', 'phaseC', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load60.freqHz} onChange={(e) => updateLoadStep('load60', 'freqHz', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load60.kwApplied} onChange={(e) => updateLoadStep('load60', 'kwApplied', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load60.percentCapacity} onChange={(e) => updateLoadStep('load60', 'percentCapacity', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1"><Input value={formData.load60.comments} onChange={(e) => updateLoadStep('load60', 'comments', e.target.value)} className="h-8 text-xs" placeholder="75% load" /></td>
                  </tr>

                  {/* 100% Load Row */}
                  <tr className="border-b hover:bg-gray-50">
                    <td className="p-1 border-r">
                      <Input
                        value={formData.load80.time}
                        onChange={(e) => updateLoadStep('load80', 'time', e.target.value)}
                        onClick={() => fillCurrentTime('load80')}
                        placeholder="HH:MM"
                        className="h-8 text-xs"
                      />
                    </td>
                    <td className="p-1 border-r"><Input value={formData.load80.coolantTemp} onChange={(e) => updateLoadStep('load80', 'coolantTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load80.oilPress} onChange={(e) => updateLoadStep('load80', 'oilPress', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load80.ambTemp} onChange={(e) => updateLoadStep('load80', 'ambTemp', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load80.phaseNeutral} onChange={(e) => updateLoadStep('load80', 'phaseNeutral', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-blue-50"><Input value={formData.load80.phasePhase} onChange={(e) => updateLoadStep('load80', 'phasePhase', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load80.phaseA} onChange={(e) => updateLoadStep('load80', 'phaseA', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load80.phaseB} onChange={(e) => updateLoadStep('load80', 'phaseB', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r bg-yellow-50"><Input value={formData.load80.phaseC} onChange={(e) => updateLoadStep('load80', 'phaseC', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load80.freqHz} onChange={(e) => updateLoadStep('load80', 'freqHz', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load80.kwApplied} onChange={(e) => updateLoadStep('load80', 'kwApplied', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1 border-r"><Input value={formData.load80.percentCapacity} onChange={(e) => updateLoadStep('load80', 'percentCapacity', e.target.value)} className="h-8 text-xs" /></td>
                    <td className="p-1"><Input value={formData.load80.comments} onChange={(e) => updateLoadStep('load80', 'comments', e.target.value)} className="h-8 text-xs" placeholder="100% load" /></td>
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
