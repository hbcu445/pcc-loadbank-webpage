import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import LoadBankTestForm from "./LoadBankTestForm";
import UnitSetupForm from "./UnitSetupForm";

interface ScheduleDetailPanelProps {
  schedule: any;
  unit: any;
  open: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

export default function ScheduleDetailPanel({ schedule, unit, open, onClose, onUpdate }: ScheduleDetailPanelProps) {
  const [technicianName, setTechnicianName] = useState(schedule?.technicianName || "");
  const [status, setStatus] = useState(schedule?.status || "scheduled");
  const [clientNotes, setClientNotes] = useState(schedule?.clientNotes || "");
  const [techNotes, setTechNotes] = useState(schedule?.techNotes || "");
  const [showLoadBankForm, setShowLoadBankForm] = useState(false);
  const [showSetupForm, setShowSetupForm] = useState(false);
  
  const updateScheduleMutation = trpc.schedules.update.useMutation();

  useEffect(() => {
    if (schedule) {
      setTechnicianName(schedule.technicianName || "");
      setStatus(schedule.status || "scheduled");
      setClientNotes(schedule.clientNotes || "");
      setTechNotes(schedule.techNotes || "");
    }
  }, [schedule]);

  const handleSave = () => {
    if (!schedule) return;

    updateScheduleMutation.mutate(
      {
        id: schedule.id,
        technicianName: technicianName || undefined,
        status: status as 'scheduled' | 'confirmed' | 'finished' | 'issues',
        clientNotes: clientNotes || undefined,
        techNotes: techNotes || undefined,
      },
      {
        onSuccess: () => {
          toast.success('Schedule updated successfully');
          onUpdate();
          onClose();
        },
        onError: (error) => {
          toast.error(`Failed to update: ${error.message}`);
        }
      }
    );
  };

  if (!schedule || !unit) return null;

  const scheduleDate = new Date(schedule.scheduleDate);
  const formattedDate = scheduleDate.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <>
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Schedule Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Unit Information */}
          <div className="bg-muted/50 p-4 rounded-lg space-y-2">
            <h3 className="font-semibold text-lg">Unit Information</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-muted-foreground">Unit Number:</span>
                <span className="ml-2 font-semibold">{unit.unitNumber}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Location:</span>
                <span className="ml-2">{unit.location}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Load Bank:</span>
                <span className="ml-2">{unit.loadBank}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Power:</span>
                <span className="ml-2">{unit.kw} kW</span>
              </div>
              <div>
                <span className="text-muted-foreground">Make/Model:</span>
                <span className="ml-2">{unit.manufacturer} {unit.model}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Fuel Type:</span>
                <span className="ml-2">{unit.fuelType}</span>
              </div>
            </div>
          </div>

          {/* Schedule Information */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">Schedule Information</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-sm text-muted-foreground">Date:</span>
                <p className="font-medium">{formattedDate}</p>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Time Slot:</span>
                <p className="font-medium">{schedule.timeSlot === '8am' ? '8:00 AM' : '1:00 PM'}</p>
              </div>
            </div>
          </div>

          {/* Editable Fields */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="technician">Technician Name</Label>
              <Input
                id="technician"
                value={technicianName}
                onChange={(e) => setTechnicianName(e.target.value)}
                placeholder="Enter technician name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="scheduled">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-yellow-500">Scheduled</Badge>
                    </div>
                  </SelectItem>
                  <SelectItem value="confirmed">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-green-500">Confirmed</Badge>
                    </div>
                  </SelectItem>
                  <SelectItem value="finished">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-blue-500">Finished</Badge>
                    </div>
                  </SelectItem>
                  <SelectItem value="issues">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-red-500">Issues/Follow-up Required</Badge>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {status === 'issues' && (
              <div className="space-y-2">
                <Label htmlFor="techNotes">Tech Notes (Issues/Problems)</Label>
                <Textarea
                  id="techNotes"
                  value={techNotes}
                  onChange={(e) => setTechNotes(e.target.value)}
                  placeholder="Describe the issues or problems that require follow-up..."
                  rows={4}
                  className="resize-none border-red-300 focus:border-red-500"
                />
                <p className="text-xs text-red-600">
                  Required when status is set to Issues/Follow-up Required
                </p>
              </div>
            )}

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Button
                    type="button"
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    size="lg"
                    onClick={() => {
                      setShowSetupForm(true);
                    }}
                  >
                    Unit Check-In
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    Setup sheet & unit info
                  </p>
                </div>
                <div className="space-y-2">
                  <Button
                    type="button"
                    className="w-full bg-green-600 hover:bg-green-700"
                    size="lg"
                    onClick={() => {
                      setShowLoadBankForm(true);
                    }}
                  >
                    START Load Bank Test
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    Load bank test form
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Client Notes</Label>
              <Textarea
                id="notes"
                value={clientNotes}
                onChange={(e) => setClientNotes(e.target.value)}
                placeholder="Enter notes about parking, security, ATS location, keys, contacts, foot traffic, etc."
                rows={6}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                Include: Reserved parking, heavy foot traffic times, security requirements, ATS location, key location, contact person
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={updateScheduleMutation.isPending}>
            {updateScheduleMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    
    {showLoadBankForm && schedule && unit && (
      <LoadBankTestForm
        open={showLoadBankForm}
        onClose={() => setShowLoadBankForm(false)}
        scheduleId={schedule.id}
        unitId={unit.id}
        unitNumber={unit.unitNumber}
      />
    )}
    
    {showSetupForm && schedule && unit && (
      <UnitSetupForm
        open={showSetupForm}
        onClose={() => setShowSetupForm(false)}
        scheduleId={schedule.id}
        unitId={unit.id}
        unitNumber={unit.unitNumber}
      />
    )}
    </>
  );
}
