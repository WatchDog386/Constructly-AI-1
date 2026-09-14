// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distributed, or modification of this file is strictly prohibited.

import { useState, useMemo, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCalendarEvents } from "@/hooks/useCalendarEvents";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  CalendarDays,
  Clock,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Target,
} from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  isSameMonth,
  isToday,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  parseISO,
} from "date-fns";
import { TimePicker } from "./ui/timepicker";

const CALENDAR_COLORS = [
  { bg: "bg-blue-500", text: "text-blue-600", dot: "bg-blue-400" },
  { bg: "bg-emerald-500", text: "text-emerald-600", dot: "bg-emerald-400" },
  { bg: "bg-violet-500", text: "text-violet-600", dot: "bg-violet-400" },
  { bg: "bg-amber-500", text: "text-amber-600", dot: "bg-amber-400" },
  { bg: "bg-rose-500", text: "text-rose-600", dot: "bg-rose-400" },
  { bg: "bg-teal-500", text: "text-teal-600", dot: "bg-teal-400" },
  { bg: "bg-orange-500", text: "text-orange-600", dot: "bg-orange-400" },
];

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const Calendar = () => {
  const { events, createEvent, deleteEvent, loading } = useCalendarEvents();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [formData, setFormData] = useState({ title: "", description: "", event_time: "" });

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate) return;
    try {
      await createEvent({
        title: formData.title,
        description: formData.description,
        event_date: format(selectedDate, "yyyy-MM-dd"),
        event_time: formData.event_time || undefined,
      });
      toast({ title: "Success", description: "Event created successfully" });
      setFormData({ title: "", description: "", event_time: "" });
      setIsDialogOpen(false);
    } catch (error) {
      toast({ title: "Error", description: "Failed to create event", variant: "destructive" });
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    try {
      await deleteEvent(eventId);
      toast({ title: "Success", description: "Event deleted successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete event", variant: "destructive" });
    }
  };

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const eventsForSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    return events.filter((e) => format(parseISO(e.event_date), "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd"));
  }, [events, selectedDate]);

  const upcomingEvents = useMemo(() => {
    return events
      .filter((e) => new Date(e.event_date) >= new Date())
      .sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime())
      .slice(0, 10);
  }, [events]);

  const getEventsForDay = useCallback((date: Date) =>
    events.filter((e) => format(parseISO(e.event_date), "yyyy-MM-dd") === format(date, "yyyy-MM-dd")),
  [events]);

  const getColor = useCallback((index: number) => CALENDAR_COLORS[index % CALENDAR_COLORS.length], []);

  const todayStr = useMemo(() => format(new Date(), "yyyy-MM-dd"), []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Calendar</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{format(currentMonth, "MMMM yyyy")}</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-lg shadow-[#D85C2C]/25 bg-[#D85C2C] hover:bg-[#e3733a] rounded-xl px-5">
              <Plus className="w-4 h-4 mr-2" />
              Add Event
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-2xl max-w-md">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">Create New Event</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateEvent} className="space-y-4 mt-4">
              <div>
                <Label className="text-sm font-medium">Event Title</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="mt-1.5"
                  placeholder="Enter event title"
                />
              </div>
              <div>
                <Label className="text-sm font-medium">Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1.5"
                  rows={3}
                  placeholder="Add a description"
                />
              </div>
              <div>
                <Label className="text-sm font-medium">Time (optional)</Label>
                <TimePicker
                  value={formData.event_time}
                  onChange={(val) => setFormData({ ...formData, event_time: val })}
                />
              </div>
              <div>
                <Label className="text-sm font-medium">Date</Label>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedDate ? format(selectedDate, "PPP") : "No date selected"}
                </p>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading} className="rounded-xl">
                  Create Event
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-4">
          <Card className="border shadow-xl shadow-slate-200/40 dark:shadow-slate-800/40 overflow-hidden">
            <CardContent className="p-0">
              <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-b from-slate-50 to-white dark:from-slate-900/50 dark:to-slate-900/30">
                <h3 className="text-xl font-bold">{format(currentMonth, "MMMM yyyy")}</h3>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                    className="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentMonth(new Date())}
                    className="rounded-lg text-xs font-medium px-3"
                  >
                    Today
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                    className="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-7">
                {WEEK_DAYS.map((day) => (
                  <div key={day} className="text-center text-xs font-semibold text-muted-foreground py-3 border-b border-slate-100 dark:border-slate-800">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7">
                {days.map((date, index) => {
                  const isCurrentMonth = isSameMonth(date, currentMonth);
                  const isCurrentDay = isToday(date);
                  const eventsForDay = getEventsForDay(date);
                  const isSelected = selectedDate && format(date, "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd");
                  const isTodayStr = format(date, "yyyy-MM-dd") === todayStr;
                  const color = eventsForDay.length > 0 ? getColor(eventsForDay[0].id?.length || index) : null;

                  return (
                    <button
                      key={index}
                      onClick={() => isCurrentMonth && setSelectedDate(date)}
                      disabled={!isCurrentMonth}
                      className={`
                        relative aspect-[1.1] p-1.5 border-r border-b border-slate-100/50 dark:border-slate-800/50
                        flex flex-col items-center justify-start pt-1.5 cursor-pointer transition-all duration-150
                        ${!isCurrentMonth ? "bg-slate-50 dark:bg-slate-900/30 text-slate-300 dark:text-slate-700 cursor-not-allowed" : ""}
                        ${isSelected ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" : ""}
                        ${isCurrentDay && !isSelected ? "bg-[#D85C2C]/[0.08] text-foreground" : ""}
                        ${!isCurrentDay && !isSelected && isCurrentMonth ? "hover:bg-slate-50 dark:hover:bg-slate-800/50" : ""}
                        ${isCurrentDay && !isSelected ? "ring-inset ring-2 ring-[#D85C2C]/30" : ""}
                      `}
                    >
                      <span className={`text-sm font-medium ${isSelected ? "text-primary-foreground" : "text-foreground"}`}>
                        {format(date, "d")}
                      </span>
                      {eventsForDay.length > 0 && (
                        <div className="flex items-center gap-[2px] mt-0.5">
                          {eventsForDay.slice(0, 3).map((event, i) => {
                            const c = getColor(event.id?.length || i);
                            return (
                              <div key={event.id} className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                            );
                          })}
                          {eventsForDay.length > 3 && (
                            <span className="text-[7px] text-muted-foreground font-medium ml-0.5">+{eventsForDay.length - 3}</span>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {selectedDate && eventsForSelectedDate.length > 0 && (
            <Card className="border shadow-xl shadow-slate-200/40 dark:shadow-slate-800/40">
              <CardContent className="p-4 space-y-3">
                <h4 className="text-sm font-semibold text-muted-foreground mb-2">
                  {format(selectedDate, "EEEE, MMMM d, yyyy")}
                </h4>
                {eventsForSelectedDate.map((event) => {
                  const c = getColor(event.id?.length || 0);
                  return (
                    <div key={event.id} className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-primary/30 transition-all group">
                      <div className={`w-1 h-full min-h-[52px] rounded-full ${c.bg} flex-shrink-0`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                            {event.title}
                          </span>
                          {event.event_time && (
                            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                              <Clock className="w-2.5 h-2.5 inline mr-0.5" />
                              {event.event_time}
                            </span>
                          )}
                        </div>
                        {event.description && (
                          <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{event.description}</p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all flex-shrink-0 h-8 w-8 rounded-lg"
                        onClick={() => handleDeleteEvent(event.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {selectedDate && eventsForSelectedDate.length === 0 && (
            <Card className="border border-dashed border-slate-300 dark:border-slate-600">
              <CardContent className="py-12 text-center">
                <div className="w-14 h-14 mx-auto mb-3 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                  <Target className="w-7 h-7 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground font-medium">No events scheduled</p>
                <p className="text-xs text-muted-foreground mt-1">{format(selectedDate, "MMMM d, yyyy")}</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card className="border shadow-xl shadow-slate-200/40 dark:shadow-slate-800/40 sticky top-4">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <CalendarDays className="w-4 h-4 text-green-500" />
                </div>
                <h4 className="font-semibold text-sm">Upcoming Events</h4>
                <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full ml-auto">{upcomingEvents.length}</span>
              </div>
              {upcomingEvents.length > 0 ? (
                <div className="space-y-2">
                  {upcomingEvents.map((event) => {
                    const c = getColor(event.id?.length || 0);
                    return (
                      <div key={event.id} className="group p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-muted-foreground/20 hover:shadow-sm transition-all cursor-pointer">
                        <div className="flex items-start gap-3">
                          <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${c.dot}`} />
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm text-foreground truncate group-hover:text-primary transition-colors leading-snug">
                              {event.title}
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <CalendarDays className="w-3 h-3" />
                                {format(parseISO(event.event_date), "MMM d, yyyy")}
                              </span>
                              {event.event_time && (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {event.event_time}
                                </span>
                              )}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all flex-shrink-0 h-7 w-7 rounded-lg"
                            onClick={() => handleDeleteEvent(event.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-12 h-12 mx-auto mb-2 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                    <CalendarDays className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">No upcoming events</p>
                  <p className="text-xs text-muted-foreground mt-1">Add your first event</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border shadow-sm">
            <CardContent className="p-4">
              <h4 className="font-semibold text-sm text-muted-foreground mb-3">Quick Stats</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <p className="text-xs text-muted-foreground">This Month</p>
                  <p className="text-xl font-bold text-primary mt-1">{events.filter(e => isSameMonth(new Date(e.event_date), currentMonth)).length}</p>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <p className="text-xs text-muted-foreground">Total</p>
                  <p className="text-xl font-bold text-foreground mt-1">{events.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Calendar;