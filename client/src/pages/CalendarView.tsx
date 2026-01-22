import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isBlocked: boolean;
  schedules: any[];
}

export default function CalendarView() {
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 1, 1)); // February 2026
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  
  const { data: schedules = [], refetch } = trpc.schedules.list.useQuery();
  const { data: units = [] } = trpc.units.list.useQuery();

  // Generate calendar days
  const generateCalendarDays = (): CalendarDay[] => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days: CalendarDay[] = [];
    
    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDay - i);
      days.push({
        date,
        isCurrentMonth: false,
        isBlocked: false,
        schedules: []
      });
    }
    
    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const isBlocked = isDateBlocked(date);
      const daySchedules = schedules.filter(s => {
        const scheduleDate = new Date(s.scheduleDate);
        return scheduleDate.toDateString() === date.toDateString();
      });
      
      days.push({
        date,
        isCurrentMonth: true,
        isBlocked,
        schedules: daySchedules
      });
    }
    
    // Next month days to fill the grid
    const remainingDays = 42 - days.length; // 6 rows × 7 days
    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(year, month + 1, day);
      days.push({
        date,
        isCurrentMonth: false,
        isBlocked: false,
        schedules: []
      });
    }
    
    return days;
  };

  // Check if date is blocked (Feb 2-6, 2026)
  const isDateBlocked = (date: Date): boolean => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    
    // Block Feb 2-6, 2026
    if (year === 2026 && month === 1 && day >= 2 && day <= 6) {
      return true;
    }
    
    return false;
  };

  const calendarDays = generateCalendarDays();
  
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const goToPreviousMonth = () => {
    // Don't go before February 2026
    if (currentMonth.getFullYear() === 2026 && currentMonth.getMonth() === 1) {
      return;
    }
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    // Don't go past March 2026
    if (currentMonth.getFullYear() === 2026 && currentMonth.getMonth() === 2) {
      return;
    }
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-500';
      case 'finished':
        return 'bg-blue-500';
      default:
        return 'bg-yellow-500';
    }
  };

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
                disabled={currentMonth.getFullYear() === 2026 && currentMonth.getMonth() === 2}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            February - March 2026 • First week of February (2-6) is blocked
          </p>
        </CardHeader>
        <CardContent>
          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Day headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center font-semibold text-sm py-2 text-muted-foreground">
                {day}
              </div>
            ))}
            
            {/* Calendar days */}
            {calendarDays.map((day, index) => {
              const isToday = day.date.toDateString() === new Date().toDateString();
              
              return (
                <div
                  key={index}
                  className={`
                    min-h-24 p-2 border rounded-lg transition-colors
                    ${!day.isCurrentMonth ? 'bg-muted/30 text-muted-foreground' : 'bg-card'}
                    ${day.isBlocked ? 'bg-destructive/10 border-destructive/30' : ''}
                    ${isToday ? 'ring-2 ring-accent' : ''}
                    ${day.isCurrentMonth && !day.isBlocked ? 'hover:bg-accent/5 cursor-pointer' : ''}
                  `}
                  onClick={() => {
                    if (day.isCurrentMonth && !day.isBlocked) {
                      setSelectedDate(day.date);
                    }
                  }}
                >
                  <div className="flex items-start justify-between mb-1">
                    <span className={`text-sm font-medium ${isToday ? 'text-accent font-bold' : ''}`}>
                      {day.date.getDate()}
                    </span>
                    {day.isBlocked && (
                      <Badge variant="destructive" className="text-xs px-1 py-0">
                        Blocked
                      </Badge>
                    )}
                  </div>
                  
                  {/* Time slots */}
                  <div className="space-y-1">
                    {day.schedules.length > 0 ? (
                      day.schedules.map((schedule, idx) => {
                        const unit = units.find(u => u.id === schedule.unitId);
                        return (
                          <div
                            key={idx}
                            className={`text-xs p-1 rounded ${getStatusColor(schedule.status)} text-white`}
                          >
                            <div className="font-medium">{schedule.timeSlot === '8am' ? '8 AM' : '1 PM'}</div>
                            {unit && <div className="truncate">{unit.unitNumber}</div>}
                          </div>
                        );
                      })
                    ) : (
                      !day.isBlocked && day.isCurrentMonth && (
                        <div className="text-xs text-muted-foreground space-y-0.5">
                          <div>8 AM: Available</div>
                          <div>1 PM: Available</div>
                        </div>
                      )
                    )}
                  </div>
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
              <div className="w-4 h-4 rounded bg-destructive/10 border border-destructive/30"></div>
              <span>Blocked</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedDate && (
        <Card>
          <CardHeader>
            <CardTitle>
              Schedule for {selectedDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Click on a unit in the Units tab to schedule it for this date.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
