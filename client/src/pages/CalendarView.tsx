import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, X, Loader2, CloudRain, Download } from "lucide-react";
import ScheduleDetailPanel from "@/components/ScheduleDetailPanel";
import * as XLSX from 'xlsx';
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

interface CalendarDay {
  date: Date;
  isBlocked: boolean;
  schedules: any[];
}

interface DragItem {
  scheduleId: number;
  unitId: number;
  unitNumber: string;
}

function ScheduleCard({ schedule, unit, onRemove, onClick }: any) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'schedule',
    item: { scheduleId: schedule.id, unitId: schedule.unitId, unitNumber: unit?.unitNumber },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }), [schedule.id]);
  
  const dragRef = drag as any;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-500';
      case 'finished':
        return 'bg-blue-500';
      case 'issues':
        return 'bg-red-500';
      default:
        return 'bg-yellow-500';
    }
  };

  const getLoadBankColor = (loadBank: string) => {
    if (loadBank?.includes('1250')) return 'border-l-4 border-l-blue-500';
    if (loadBank?.includes('100')) return 'border-l-4 border-l-orange-500';
    return '';
  };

  return (
    <div
      ref={dragRef}
      onClick={() => onClick && onClick()}
      className={`text-xs p-2 rounded ${getStatusColor(schedule.status)} ${getLoadBankColor(unit?.loadBank)} text-white cursor-pointer relative group ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove(schedule.id);
        }}
        className="absolute -top-1 -right-1 bg-red-600 hover:bg-red-700 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <X className="h-3 w-3" />
      </button>
      <div className="font-bold text-sm truncate pr-4 text-white drop-shadow-md">{unit?.unitNumber || 'Unknown'}</div>
      <div className="text-[10px] opacity-90 truncate">{unit?.loadBank}</div>
    </div>
  );
}

function TimeSlot({ date, timeSlot, schedules, units, onDrop, onAddUnit }: any) {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'schedule',
    drop: (item: DragItem) => onDrop(item, date, timeSlot),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }), [date, timeSlot]);
  
  const dropRef = drop as any;

  const slotSchedules = schedules.filter((s: any) => s.timeSlot === timeSlot);

  const slotBgColor = timeSlot === '8am' ? 'bg-blue-50' : 'bg-yellow-50';
  
  return (
    <div
      ref={dropRef}
      className={`min-h-[60px] p-1.5 border rounded ${
        isOver ? 'bg-accent/20 border-accent' : `border-border ${slotBgColor}`
      } ${slotSchedules.length === 0 ? 'cursor-pointer hover:bg-accent/10' : ''}`}
      onClick={() => {
        if (slotSchedules.length === 0) {
          onAddUnit(date, timeSlot);
        }
      }}
    >
      <div className="text-[10px] font-medium text-muted-foreground mb-1">
        {timeSlot === '8am' ? '8 AM' : '1 PM'}
      </div>
      <div className="space-y-1">
        {slotSchedules.length > 0 ? (
          // Only show the first schedule if multiple exist (fix duplicates)
          (() => {
            const schedule = slotSchedules[0];
            const unit = units.find((u: any) => u.id === schedule.unitId);
            return (
              <ScheduleCard
                key={schedule.id}
                schedule={schedule}
                unit={unit}
                onClick={() => onAddUnit(date, timeSlot, schedule, unit)}
                onRemove={(id: number) => onDrop({ scheduleId: id, unitId: schedule.unitId, unitNumber: unit?.unitNumber }, null, null)}
              />
            );
          })()
        ) : (
          <div className="text-[10px] text-muted-foreground text-center py-2">
            Click to add
          </div>
        )}
      </div>
    </div>
  );
}

function CalendarViewContent() {
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 1, 1)); // February 2026
  const [selectedSlot, setSelectedSlot] = useState<{ date: Date; timeSlot: string } | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [weatherBlockedDates, setWeatherBlockedDates] = useState<Set<string>>(new Set());
  const [selectedSchedule, setSelectedSchedule] = useState<{ schedule: any; unit: any } | null>(null);
  
  const { data: schedules = [], refetch: refetchSchedules } = trpc.schedules.list.useQuery();
  const { data: units = [], refetch: refetchUnits } = trpc.units.list.useQuery();
  const seedUnitsMutation = trpc.units.seedUnits.useMutation();
  const autoScheduleMutation = trpc.schedules.autoSchedule.useMutation();
  const createScheduleMutation = trpc.schedules.create.useMutation();
  const updateScheduleMutation = trpc.schedules.update.useMutation();
  const deleteScheduleMutation = trpc.schedules.delete.useMutation();

  // Initialize: seed units and auto-schedule on first load
  useEffect(() => {
    if (!isInitialized && units.length === 0) {
      seedUnitsMutation.mutate(undefined, {
        onSuccess: (data) => {
          toast.success(data.message);
          refetchUnits().then(() => {
            // After units are seeded, auto-schedule them
            autoScheduleMutation.mutate(undefined, {
              onSuccess: (scheduleData) => {
                toast.success(scheduleData.message);
                refetchSchedules();
                setIsInitialized(true);
              },
              onError: (error) => {
                toast.error(`Auto-schedule failed: ${error.message}`);
              }
            });
          });
        },
        onError: (error) => {
          toast.error(`Failed to seed units: ${error.message}`);
        }
      });
    } else if (units.length > 0 && schedules.length === 0 && !isInitialized) {
      // Units exist but no schedules, auto-schedule
      autoScheduleMutation.mutate(undefined, {
        onSuccess: (data) => {
          toast.success(data.message);
          refetchSchedules();
          setIsInitialized(true);
        },
        onError: (error) => {
          toast.error(`Auto-schedule failed: ${error.message}`);
        }
      });
    } else if (units.length > 0 && schedules.length > 0) {
      setIsInitialized(true);
    }
  }, [units.length, schedules.length, isInitialized]);

  // Generate weekdays only (Mon-Fri)
  const generateWeekdays = (): CalendarDay[] => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const weekdays: CalendarDay[] = [];
    
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayOfWeek = date.getDay();
      
      // Only include Monday (1) through Friday (5)
      if (dayOfWeek >= 1 && dayOfWeek <= 5) {
        const isBlocked = isDateBlocked(date);
        const daySchedules = schedules.filter(s => {
          const scheduleDate = new Date(s.scheduleDate);
          return scheduleDate.toDateString() === date.toDateString();
        });
        
        weekdays.push({
          date,
          isBlocked,
          schedules: daySchedules
        });
      }
    }
    
    return weekdays;
  };

  // Check if date is blocked (Feb 2-6, 2026 or weather-blocked)
  const isDateBlocked = (date: Date): boolean => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    
    // Block Feb 2-6, 2026
    if (year === 2026 && month === 1 && day >= 2 && day <= 6) {
      return true;
    }
    
    // Check weather-blocked dates
    const dateKey = date.toISOString().split('T')[0];
    if (weatherBlockedDates.has(dateKey)) {
      return true;
    }
    
    return false;
  };
  
  const toggleWeatherBlock = (date: Date) => {
    const dateKey = date.toISOString().split('T')[0];
    const newBlocked = new Set(weatherBlockedDates);
    if (newBlocked.has(dateKey)) {
      newBlocked.delete(dateKey);
      toast.success('Weather block removed');
    } else {
      newBlocked.add(dateKey);
      toast.success('Date blocked for weather');
    }
    setWeatherBlockedDates(newBlocked);
  };

  const handleDrop = (item: DragItem, targetDate: Date | null, targetTimeSlot: string | null) => {
    if (targetDate === null || targetTimeSlot === null) {
      // Remove from calendar (unschedule)
      deleteScheduleMutation.mutate(
        { id: item.scheduleId },
        {
          onSuccess: () => {
            toast.success(`${item.unitNumber} removed from schedule`);
            refetchSchedules();
          },
          onError: (error) => {
            toast.error(`Failed to remove: ${error.message}`);
          }
        }
      );
    } else {
      // Move to new slot
      updateScheduleMutation.mutate(
        {
          id: item.scheduleId,
          scheduleDate: targetDate.toISOString(),
          timeSlot: targetTimeSlot as '8am' | '1pm',
        },
        {
          onSuccess: () => {
            toast.success(`${item.unitNumber} rescheduled`);
            refetchSchedules();
          },
          onError: (error) => {
            toast.error(`Failed to reschedule: ${error.message}`);
          }
        }
      );
    }
  };

  const handleAddUnit = (date: Date, timeSlot: string, schedule?: any, unit?: any) => {
    if (schedule && unit) {
      // Editing existing schedule
      setSelectedSchedule({ schedule, unit });
    } else {
      // Adding new unit
      setSelectedSlot({ date, timeSlot });
    }
  };
  
  const handleExportToExcel = () => {
    // Prepare data for export
    const exportData = schedules.map((schedule: any) => {
      const unit = units.find((u: any) => u.id === schedule.unitId);
      const scheduleDate = new Date(schedule.scheduleDate);
      return {
        'Date': scheduleDate.toLocaleDateString('en-US'),
        'Day': scheduleDate.toLocaleDateString('en-US', { weekday: 'long' }),
        'Time Slot': schedule.timeSlot === '8am' ? '8:00 AM' : '1:00 PM',
        'Unit Number': unit?.unitNumber || '',
        'Location': unit?.location || '',
        'Load Bank': unit?.loadBank || '',
        'kW': unit?.kw || '',
        'Manufacturer': unit?.manufacturer || '',
        'Model': unit?.model || '',
        'Technician': schedule.technicianName || '',
        'Status': schedule.status || '',
        'Notes': schedule.clientNotes || '',
      };
    });
    
    // Create workbook and worksheet
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Schedule');
    
    // Generate filename with current date
    const filename = `PCC_LoadBank_Schedule_${new Date().toISOString().split('T')[0]}.xlsx`;
    
    // Save file
    XLSX.writeFile(wb, filename);
    toast.success('Schedule exported successfully');
  };

  const handleSelectUnit = (unitId: number) => {
    if (!selectedSlot) return;

    createScheduleMutation.mutate(
      {
        unitId,
        scheduleDate: selectedSlot.date.toISOString(),
        timeSlot: selectedSlot.timeSlot as '8am' | '1pm',
        status: 'scheduled',
      },
      {
        onSuccess: () => {
          toast.success('Unit scheduled successfully');
          refetchSchedules();
          setSelectedSlot(null);
        },
        onError: (error) => {
          toast.error(`Failed to schedule: ${error.message}`);
        }
      }
    );
  };

  const weekdays = generateWeekdays();
  
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const goToPreviousMonth = () => {
    if (currentMonth.getFullYear() === 2026 && currentMonth.getMonth() === 1) return;
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    if (currentMonth.getFullYear() === 2026 && currentMonth.getMonth() === 2) return;
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const getDayName = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  // Get unscheduled units
  const scheduledUnitIds = new Set(schedules.map((s: any) => s.unitId));
  const unscheduledUnits = units.filter((u: any) => !scheduledUnitIds.has(u.id));

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-lg font-medium">Initializing calendar...</p>
          <p className="text-sm text-muted-foreground">Loading units and creating schedule</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl">
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleExportToExcel}
                className="mr-2"
              >
                <Download className="h-4 w-4 mr-2" />
                Export to Excel
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={goToPreviousMonth}
                disabled={currentMonth.getFullYear() === 2026 && currentMonth.getMonth() === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={goToNextMonth}
                disabled={currentMonth.getFullYear() === 2026 && currentMonth.getMonth() === 3}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            February - March 2026 • Weekdays Only (Mon-Fri) • Drag to reschedule • Click slots to add units
          </p>
        </CardHeader>
        <CardContent>
          {/* Calendar Grid - Weekdays Only */}
          <div className="grid grid-cols-5 gap-3">
            {/* Day headers */}
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(day => (
              <div key={day} className="text-center font-semibold text-sm py-2 text-muted-foreground">
                {day}
              </div>
            ))}
            
            {/* Calendar days - Weekdays only */}
            {weekdays.map((day, index) => {
              const isToday = day.date.toDateString() === new Date().toDateString();
              
              return (
                <div
                  key={index}
                  className={`
                    min-h-36 p-3 border-2 rounded-lg transition-colors
                    ${day.isBlocked ? 'bg-destructive/10 border-destructive/30' : 'bg-card border-border'}
                    ${isToday ? 'ring-2 ring-accent' : ''}
                  `}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className={`text-lg font-bold ${isToday ? 'text-accent' : ''}`}>
                        {day.date.getDate()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {getDayName(day.date)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {day.isBlocked && (
                        <Badge variant="destructive" className="text-xs">
                          {weatherBlockedDates.has(day.date.toISOString().split('T')[0]) ? 'Weather' : 'Blocked'}
                        </Badge>
                      )}
                      {!day.isBlocked && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWeatherBlock(day.date);
                          }}
                          className="p-1 hover:bg-accent/20 rounded transition-colors"
                          title="Toggle weather block"
                        >
                          <CloudRain className="h-3 w-3 text-muted-foreground hover:text-blue-500" />
                        </button>
                      )}
                      {weatherBlockedDates.has(day.date.toISOString().split('T')[0]) && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWeatherBlock(day.date);
                          }}
                          className="p-1 hover:bg-accent/20 rounded transition-colors"
                          title="Remove weather block"
                        >
                          <CloudRain className="h-3 w-3 text-blue-500" />
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {/* Time slots */}
                  {!day.isBlocked && (
                    <div className="space-y-2">
                      <TimeSlot
                        date={day.date}
                        timeSlot="8am"
                        schedules={day.schedules}
                        units={units}
                        onDrop={handleDrop}
                        onAddUnit={handleAddUnit}
                      />
                      <TimeSlot
                        date={day.date}
                        timeSlot="1pm"
                        schedules={day.schedules}
                        units={units}
                        onDrop={handleDrop}
                        onAddUnit={handleAddUnit}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-yellow-500"></div>
              <span>Scheduled</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-green-500"></div>
              <span>Confirmed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-blue-500"></div>
              <span>Finished</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-4 bg-blue-500"></div>
              <span>1250 Avtron Trailer</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-4 bg-orange-500"></div>
              <span>100 Simplex Suitcase</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Unscheduled Units */}
      {unscheduledUnits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Unscheduled Units ({unscheduledUnits.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {unscheduledUnits.map((unit: any) => (
                <div
                  key={unit.id}
                  className="p-3 border rounded-lg bg-muted/50 text-sm"
                >
                  <div className="font-medium">{unit.unitNumber}</div>
                  <div className="text-xs text-muted-foreground">{unit.loadBank}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Schedule Detail Panel */}
      {selectedSchedule && (
        <ScheduleDetailPanel
          schedule={selectedSchedule.schedule}
          unit={selectedSchedule.unit}
          open={true}
          onClose={() => setSelectedSchedule(null)}
          onUpdate={refetchSchedules}
        />
      )}

      {/* Unit Selection Dialog */}
      <Dialog open={selectedSlot !== null} onOpenChange={() => setSelectedSlot(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Select Unit for {selectedSlot?.date.toLocaleDateString('en-US', { 
                weekday: 'long', 
                month: 'long', 
                day: 'numeric' 
              })} at {selectedSlot?.timeSlot === '8am' ? '8 AM' : '1 PM'}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {unscheduledUnits.map((unit: any) => (
              <Button
                key={unit.id}
                variant="outline"
                className="h-auto py-4 flex flex-col items-start"
                onClick={() => handleSelectUnit(unit.id)}
              >
                <div className="font-semibold">{unit.unitNumber}</div>
                <div className="text-xs text-muted-foreground">{unit.location}</div>
                <div className="text-xs font-medium mt-1">{unit.loadBank}</div>
                <div className="text-xs text-muted-foreground">{unit.kw} kW</div>
              </Button>
            ))}
          </div>
          {unscheduledUnits.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              All units are currently scheduled
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function CalendarView() {
  return (
    <DndProvider backend={HTML5Backend}>
      <CalendarViewContent />
    </DndProvider>
  );
}
