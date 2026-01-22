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
  
  const updateScheduleMutation = trpc.schedules.update.useMutation();

  useEffect(() => {
    if (schedule) {
      setTechnicianName(schedule.technicianName || "");
      setStatus(schedule.status || "scheduled");
      setClientNotes(schedule.clientNotes || "");
    }
  }, [schedule]);

  const handleSave = () => {
    if (!schedule) return;

    updateScheduleMutation.mutate(
      {
        id: schedule.id,
        technicianName: technicianName || undefined,
        status: status as 'scheduled' | 'confirmed' | 'finished',
        clientNotes: clientNotes || undefined,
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
                </SelectContent>
              </Select>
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
  );
}
