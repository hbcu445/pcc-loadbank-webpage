import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
    serviceDate: new Date().toISOString().split('T')[0],
    timeIn: "",
    timeOut: "",
    serviceOrder: "",
    
    // Customer info
    customerName: "Pensacola Christian College",
    customerContact: "Mr. Louis Slaughter",
    telephone: "850-982-3349",
    email: "",
    customerStreet: "250 Brent Lane",
    customerCity: "Pensacola, FL",
    
    // Fuel tank
    fuelTankLocation: "",
    fuelGenMake: "",
    fuelGenModel: "",
    fuelGenSerial: "",
    fuelTankMake: "",
    fuelTankUL: "",
    
    // Unit location
    gensetLocation: "",
    
    // Generator specs
    genModel: "",
    genSerial: "",
    hours: "",
    engineModel: "",
    engineSerial: "",
    voltage: "",
    kw: "",
    phase: "",
    
    // Alternator
    alternatorMake: "",
    alternatorModel: "",
    alternatorSerial: "",
    alternatorLeads: "",
    
    // Environmental
    ambientTemp: "",
    relativeHumidity: "",
    
    // ATS
    ats1Make: "",
    ats1Model: "",
    ats1Serial: "",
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
    if (setupId) {
      updateSetupMutation.mutate({
        id: setupId,
        ...formData,
      }, {
        onSuccess: () => {
          toast.success("Auto-saved", { duration: 1000 });
        },
      });
    } else {
      saveSetupMutation.mutate({
        scheduleId,
        unitId,
        ...formData,
      }, {
        onSuccess: (data) => {
          setSetupId(data.id);
          toast.success("Auto-saved", { duration: 1000 });
        },
      });
    }
  };

  const handleSubmit = () => {
    if (setupId) {
      updateSetupMutation.mutate({
        id: setupId,
        ...formData,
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
        ...formData,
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
          <p className="text-sm text-muted-foreground">Form auto-saves every 30 seconds</p>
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

          {/* Customer Information */}
          <div className="bg-yellow-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">Customer Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Customer Name</Label>
                <Input value={formData.customerName} onChange={(e) => updateField('customerName', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Contact Person</Label>
                <Input value={formData.customerContact} onChange={(e) => updateField('customerContact', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Telephone</Label>
                <Input value={formData.telephone} onChange={(e) => updateField('telephone', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={formData.email} onChange={(e) => updateField('email', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Street Address</Label>
                <Input value={formData.customerStreet} onChange={(e) => updateField('customerStreet', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>City, State, Zip</Label>
                <Input value={formData.customerCity} onChange={(e) => updateField('customerCity', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Generator Specifications */}
          <div className="bg-green-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">Generator Specifications</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Genset Location</Label>
                <Input value={formData.gensetLocation} onChange={(e) => updateField('gensetLocation', e.target.value)} placeholder="e.g., Outside, Gen Room" />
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
                <Label>Hours</Label>
                <Input value={formData.hours} onChange={(e) => updateField('hours', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Engine Model</Label>
                <Input value={formData.engineModel} onChange={(e) => updateField('engineModel', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Engine Serial</Label>
                <Input value={formData.engineSerial} onChange={(e) => updateField('engineSerial', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Voltage</Label>
                <Input value={formData.voltage} onChange={(e) => updateField('voltage', e.target.value)} placeholder="e.g., 240/120" />
              </div>
              <div className="space-y-2">
                <Label>kW</Label>
                <Input value={formData.kw} onChange={(e) => updateField('kw', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Phase</Label>
                <Input value={formData.phase} onChange={(e) => updateField('phase', e.target.value)} placeholder="e.g., SINGLE, THREE" />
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

          {/* Fuel Tank Information */}
          <div className="bg-orange-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">Fuel Tank Information</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Fuel Tank Location</Label>
                <Input value={formData.fuelTankLocation} onChange={(e) => updateField('fuelTankLocation', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Fuel Gen Make</Label>
                <Input value={formData.fuelGenMake} onChange={(e) => updateField('fuelGenMake', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Fuel Gen Model</Label>
                <Input value={formData.fuelGenModel} onChange={(e) => updateField('fuelGenModel', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Fuel Gen Serial</Label>
                <Input value={formData.fuelGenSerial} onChange={(e) => updateField('fuelGenSerial', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Fuel Tank Make</Label>
                <Input value={formData.fuelTankMake} onChange={(e) => updateField('fuelTankMake', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Fuel Tank UL#</Label>
                <Input value={formData.fuelTankUL} onChange={(e) => updateField('fuelTankUL', e.target.value)} />
              </div>
            </div>
          </div>

          {/* ATS Information */}
          <div className="bg-red-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">ATS Information</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>ATS #1 Make</Label>
                <Input value={formData.ats1Make} onChange={(e) => updateField('ats1Make', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>ATS #1 Model</Label>
                <Input value={formData.ats1Model} onChange={(e) => updateField('ats1Model', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>ATS #1 Serial</Label>
                <Input value={formData.ats1Serial} onChange={(e) => updateField('ats1Serial', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Environmental Conditions */}
          <div className="bg-gray-50 p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-lg">Environmental Conditions</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Ambient Temperature (°F)</Label>
                <Input value={formData.ambientTemp} onChange={(e) => updateField('ambientTemp', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Relative Humidity (%)</Label>
                <Input value={formData.relativeHumidity} onChange={(e) => updateField('relativeHumidity', e.target.value)} />
              </div>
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
            <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700">
              Submit Setup Form
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
