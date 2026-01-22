import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface UnitSetupFormProps {
  open: boolean;
  onClose: () => void;
  scheduleId: number;
  unitId: number;
  unitNumber: string;
}

export default function UnitSetupForm({ open, onClose, scheduleId, unitId, unitNumber }: UnitSetupFormProps) {
  const [formData, setFormData] = useState({
    // Tech and timing
    techName: "",
    gsUnitNumber: "",
    serviceDate: new Date().toISOString().split('T')[0],
    timeIn: "",
    timeOut: "",
    serviceOrder: "",
    
    // Generator specs (restructured)
    manufacturer: "",
    runHours: "",
    engineManufacturer: "",
    genModel: "",
    genSerial: "",
    kw: "",
    voltage: "",
    phase: "",
    engineModel: "",
    engineSerial: "",
    
    // Alternator
    alternatorMake: "",
    alternatorModel: "",
    alternatorSerial: "",
    alternatorLeads: "",
    
    // Fuel tank (restructured)
    fuelTankType: "", // Base Tank / Stand Alone
    fuelTankManufacturer: "",
    fuelTankSizeGallons: "",
    fuelTankULListing: "",
    
    // Environmental
    ambientTemp: "",
    relativeHumidity: "",
    
    // ATS 1 (enhanced)
    ats1Manufacturer: "",
    ats1Model: "",
    ats1RatingAmp: "",
    ats1Voltage: "",
    ats1Phase: "",
    ats1PoleType: "", // 3 Pole or 4 Pole
    ats1NemaRating: "",
    ats1ExerciserSetting: "",
    
    // ATS 2 (new)
    ats2Manufacturer: "",
    ats2Model: "",
    ats2RatingAmp: "",
    ats2Voltage: "",
    ats2Phase: "",
    ats2PoleType: "", // 3 Pole or 4 Pole
    ats2NemaRating: "",
    ats2ExerciserSetting: "",
  });

  const saveSetupMutation = trpc.setupForms.create.useMutation();
  const updateSetupMutation = trpc.setupForms.update.useMutation();
  const [setupId, setSetupId] = useState<number | null>(null);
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
    const dataToSave = {
      ...formData,
      // Add customer info in background
      customerName: "Pensacola Christian College",
      customerContact: "Mr. Louis Slaughter",
      telephone: "850-982-3349",
      customerStreet: "250 Brent Lane",
      customerCity: "Pensacola, FL",
    };
    
    if (setupId) {
      updateSetupMutation.mutate({
        id: setupId,
        ...dataToSave,
      }, {
        onSuccess: () => {
          toast.success("Auto-saved", { duration: 1000 });
        },
      });
    } else {
      saveSetupMutation.mutate({
        scheduleId,
        unitId,
        ...dataToSave,
      }, {
        onSuccess: (data) => {
          setSetupId(data.id);
          toast.success("Auto-saved", { duration: 1000 });
        },
      });
    }
  };

  const handleSubmit = () => {
    const dataToSave = {
      ...formData,
      // Add customer info in background
      customerName: "Pensacola Christian College",
      customerContact: "Mr. Louis Slaughter",
      telephone: "850-982-3349",
      customerStreet: "250 Brent Lane",
      customerCity: "Pensacola, FL",
    };
    
    if (setupId) {
      updateSetupMutation.mutate({
        id: setupId,
        ...dataToSave,
      }, {
        onSuccess: () => {
          toast.success("Setup form saved successfully!");
          onClose();
        },
      });
    } else {
      saveSetupMutation.mutate({
        scheduleId,
        unitId,
        ...dataToSave,
      }, {
        onSuccess: () => {
          toast.success("Setup form saved successfully!");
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
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Unit Check-In / Setup Sheet - Unit {unitNumber}</DialogTitle>
          <p className="text-sm text-muted-foreground">Form auto-saves every 30 seconds • Customer info added automatically</p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Tech and Timing Info */}
          <div className="bg-blue-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">Technician & Service Information</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Tech Name</Label>
                <Input value={formData.techName} onChange={(e) => updateField('techName', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>GS Unit#</Label>
                <Input 
                  value={formData.gsUnitNumber} 
                  onChange={(e) => updateField('gsUnitNumber', e.target.value)} 
                  placeholder="UNIT-91800"
                />
              </div>
              <div className="space-y-2">
                <Label>Service Date</Label>
                <Input type="date" value={formData.serviceDate} onChange={(e) => updateField('serviceDate', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Service Order #</Label>
                <Input value={formData.serviceOrder} onChange={(e) => updateField('serviceOrder', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Time In</Label>
                <Input type="time" value={formData.timeIn} onChange={(e) => updateField('timeIn', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Time Out</Label>
                <Input type="time" value={formData.timeOut} onChange={(e) => updateField('timeOut', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Generator Specifications - Restructured */}
          <div className="bg-green-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">Generator Specifications</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Manufacturer</Label>
                <Input value={formData.manufacturer} onChange={(e) => updateField('manufacturer', e.target.value)} placeholder="e.g., Caterpillar, Cummins" />
              </div>
              <div className="space-y-2">
                <Label>Run Hours</Label>
                <Input value={formData.runHours} onChange={(e) => updateField('runHours', e.target.value)} type="number" />
              </div>
              <div className="space-y-2">
                <Label>Engine Manufacturer</Label>
                <Input value={formData.engineManufacturer} onChange={(e) => updateField('engineManufacturer', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Gen Model</Label>
                <Input value={formData.genModel} onChange={(e) => updateField('genModel', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Gen Serial</Label>
                <Input value={formData.genSerial} onChange={(e) => updateField('genSerial', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>kW</Label>
                <Input value={formData.kw} onChange={(e) => updateField('kw', e.target.value)} type="number" />
              </div>
              <div className="space-y-2">
                <Label>Voltage</Label>
                <Input value={formData.voltage} onChange={(e) => updateField('voltage', e.target.value)} placeholder="e.g., 240/120, 480/277" />
              </div>
              <div className="space-y-2">
                <Label>Phase</Label>
                <Select value={formData.phase} onValueChange={(v) => updateField('phase', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select phase" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SINGLE">Single Phase</SelectItem>
                    <SelectItem value="THREE">Three Phase</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Engine Model</Label>
                <Input value={formData.engineModel} onChange={(e) => updateField('engineModel', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Engine Serial</Label>
                <Input value={formData.engineSerial} onChange={(e) => updateField('engineSerial', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Alternator Information */}
          <div className="bg-purple-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">Alternator Information</h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Alternator Make</Label>
                <Input value={formData.alternatorMake} onChange={(e) => updateField('alternatorMake', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Alternator Model</Label>
                <Input value={formData.alternatorModel} onChange={(e) => updateField('alternatorModel', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Alternator Serial</Label>
                <Input value={formData.alternatorSerial} onChange={(e) => updateField('alternatorSerial', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Alternator Leads</Label>
                <Input value={formData.alternatorLeads} onChange={(e) => updateField('alternatorLeads', e.target.value)} placeholder="4, 6, 10, 12" />
              </div>
            </div>
          </div>

          {/* Fuel Tank Information - Restructured */}
          <div className="bg-orange-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">Fuel Tank Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Fuel Tank Type</Label>
                <Select value={formData.fuelTankType} onValueChange={(v) => updateField('fuelTankType', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Base Tank">Base Tank</SelectItem>
                    <SelectItem value="Stand Alone">Stand Alone</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Fuel Tank Manufacturer</Label>
                <Input value={formData.fuelTankManufacturer} onChange={(e) => updateField('fuelTankManufacturer', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Fuel Tank Size (Gallons)</Label>
                <Input value={formData.fuelTankSizeGallons} onChange={(e) => updateField('fuelTankSizeGallons', e.target.value)} type="number" />
              </div>
              <div className="space-y-2">
                <Label>UL Listing</Label>
                <Input value={formData.fuelTankULListing} onChange={(e) => updateField('fuelTankULListing', e.target.value)} placeholder="e.g., UL-142" />
              </div>
            </div>
          </div>

          {/* Environmental Conditions */}
          <div className="bg-gray-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">Environmental Conditions</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Ambient Temperature (°F)</Label>
                <Input value={formData.ambientTemp} onChange={(e) => updateField('ambientTemp', e.target.value)} type="number" />
              </div>
              <div className="space-y-2">
                <Label>Relative Humidity (%)</Label>
                <Input value={formData.relativeHumidity} onChange={(e) => updateField('relativeHumidity', e.target.value)} type="number" />
              </div>
            </div>
          </div>

          {/* ATS 1 Information - Enhanced */}
          <div className="bg-red-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">ATS 1 Information</h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>ATS Manufacturer</Label>
                <Input value={formData.ats1Manufacturer} onChange={(e) => updateField('ats1Manufacturer', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Model</Label>
                <Input value={formData.ats1Model} onChange={(e) => updateField('ats1Model', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>ATS Rating (AMP)</Label>
                <Input value={formData.ats1RatingAmp} onChange={(e) => updateField('ats1RatingAmp', e.target.value)} type="number" />
              </div>
              <div className="space-y-2">
                <Label>Voltage</Label>
                <Input value={formData.ats1Voltage} onChange={(e) => updateField('ats1Voltage', e.target.value)} placeholder="e.g., 480, 240" />
              </div>
              <div className="space-y-2">
                <Label>Phase</Label>
                <Select value={formData.ats1Phase} onValueChange={(v) => updateField('ats1Phase', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select phase" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SINGLE">Single Phase</SelectItem>
                    <SelectItem value="THREE">Three Phase</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Pole Type</Label>
                <Select value={formData.ats1PoleType} onValueChange={(v) => updateField('ats1PoleType', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select pole type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3 Pole">3 Pole</SelectItem>
                    <SelectItem value="4 Pole">4 Pole</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>NEMA Rating</Label>
                <Input value={formData.ats1NemaRating} onChange={(e) => updateField('ats1NemaRating', e.target.value)} placeholder="e.g., NEMA 1, NEMA 3R" />
              </div>
              <div className="space-y-2">
                <Label>Exerciser Setting</Label>
                <Input value={formData.ats1ExerciserSetting} onChange={(e) => updateField('ats1ExerciserSetting', e.target.value)} placeholder="e.g., Weekly, Monthly" />
              </div>
            </div>
          </div>

          {/* ATS 2 Information - New */}
          <div className="bg-pink-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">ATS 2 Information (If Applicable)</h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>ATS Manufacturer</Label>
                <Input value={formData.ats2Manufacturer} onChange={(e) => updateField('ats2Manufacturer', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Model</Label>
                <Input value={formData.ats2Model} onChange={(e) => updateField('ats2Model', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>ATS Rating (AMP)</Label>
                <Input value={formData.ats2RatingAmp} onChange={(e) => updateField('ats2RatingAmp', e.target.value)} type="number" />
              </div>
              <div className="space-y-2">
                <Label>Voltage</Label>
                <Input value={formData.ats2Voltage} onChange={(e) => updateField('ats2Voltage', e.target.value)} placeholder="e.g., 480, 240" />
              </div>
              <div className="space-y-2">
                <Label>Phase</Label>
                <Select value={formData.ats2Phase} onValueChange={(v) => updateField('ats2Phase', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select phase" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SINGLE">Single Phase</SelectItem>
                    <SelectItem value="THREE">Three Phase</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Pole Type</Label>
                <Select value={formData.ats2PoleType} onValueChange={(v) => updateField('ats2PoleType', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select pole type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3 Pole">3 Pole</SelectItem>
                    <SelectItem value="4 Pole">4 Pole</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>NEMA Rating</Label>
                <Input value={formData.ats2NemaRating} onChange={(e) => updateField('ats2NemaRating', e.target.value)} placeholder="e.g., NEMA 1, NEMA 3R" />
              </div>
              <div className="space-y-2">
                <Label>Exerciser Setting</Label>
                <Input value={formData.ats2ExerciserSetting} onChange={(e) => updateField('ats2ExerciserSetting', e.target.value)} placeholder="e.g., Weekly, Monthly" />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={saveSetupMutation.isPending || updateSetupMutation.isPending}>
              {saveSetupMutation.isPending || updateSetupMutation.isPending ? "Saving..." : "Save Setup Form"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
