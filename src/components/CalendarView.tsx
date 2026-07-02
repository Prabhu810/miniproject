/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar, Plus, X, Tag } from "lucide-react";

export interface ScheduleEvent {
  id: string;
  title: string;
  date: string; // "YYYY-MM-DD"
  type: "Exam" | "Assignment" | "Holiday" | "Other";
  description: string;
}

interface CalendarViewProps {
  role: "student" | "teacher";
  events: ScheduleEvent[];
  setEvents: React.Dispatch<React.SetStateAction<ScheduleEvent[]>>;
}

export default function CalendarView({ role, events, setEvents }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 1)); // June 2026

  const [selectedDateStr, setSelectedDateStr] = useState<string>("");
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventCategory, setNewEventCategory] = useState<ScheduleEvent["type"]>("Other");

  const isTeacher = role === "teacher";

  // Derive selectedDayEvents directly from events prop to stay beautifully in sync
  const selectedDayEvents = selectedDateStr
    ? events.filter((ev) => ev.date === selectedDateStr)
    : [];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  // Handle navigating calendars
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Convert day number to standardized date string
  const formatDateStr = (dayNum: number) => {
    const mm = String(month + 1).padStart(2, "0");
    const dd = String(dayNum).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
  };

  // Clicking an active date cell
  const handleSelectDay = (dayNum: number) => {
    const datStr = formatDateStr(dayNum);
    setSelectedDateStr(datStr);
    setShowAddEvent(false); // Reset add dialog
  };

  // Submitting customized course events
  const handleAddEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle || !selectedDateStr) return;

    const newEv: ScheduleEvent = {
      id: `ev-${Date.now()}`,
      title: newEventTitle,
      date: selectedDateStr,
      type: newEventCategory,
      description: newEventDesc,
    };

    setEvents((prev) => [...prev, newEv]);

    // Reset fields
    setNewEventTitle("");
    setNewEventDesc("");
    setNewEventCategory("Other");
    setShowAddEvent(false);
  };

  const handleRemoveEvent = (id: string) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
  };

  // Helper grid lists
  const monthDays = Array.from({ length: daysInMonth }, (_, index) => index + 1);
  const blankCells = Array.from({ length: firstDayIndex }, (_, index) => index);

  return (
    <div id="calendar-view-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Calendar Grid Container */}
      <div className="lg:col-span-2 bg-white rounded-lg border border-gray-150 shadow-sm p-4">
        {/* Navigation Control Header */}
        <div className="flex justify-between items-center pb-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#0066b2]" />
            <h2 id="calendar-month-year-label" className="text-sm font-extrabold uppercase text-gray-800 tracking-wider">
              {monthNames[month]} {year}
            </h2>
          </div>
          <div className="flex gap-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 hover:bg-gray-100 border border-gray-200 rounded cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 hover:bg-gray-100 border border-gray-200 rounded cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Days Name header */}
        <div className="grid grid-cols-7 gap-1 text-center py-2 text-[10px] uppercase font-black text-gray-400 tracking-widest border-b border-gray-50">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((dName) => (
            <div key={dName}>{dName}</div>
          ))}
        </div>

        {/* Dynamic Month Cells Grid */}
        <div id="calendar-days-grid" className="grid grid-cols-7 gap-1 mt-1.5 font-sans">
          {blankCells.map((empty) => (
            <div key={`blank-${empty}`} className="h-16 bg-gray-50/50 rounded-xs border border-gray-100/50" />
          ))}

          {monthDays.map((dayNum) => {
            const dateStr = formatDateStr(dayNum);
            const dayEvs = events.filter((ev) => ev.date === dateStr);
            const isSelected = selectedDateStr === dateStr;

            return (
              <div
                id={`calendar-day-cell-${dayNum}`}
                key={`day-${dayNum}`}
                onClick={() => handleSelectDay(dayNum)}
                className={`h-16 p-1.5 rounded-sm border cursor-pointer flex flex-col justify-between transition-all relative ${
                  isSelected
                    ? "bg-blue-50/70 border-[#0066b2]/60 ring-1 ring-[#0066b2]/30"
                    : "bg-white border-gray-150 hover:bg-gray-50/40"
                }`}
              >
                <span className={`text-[11px] font-bold ${isSelected ? "text-[#0066b2]" : "text-gray-500"}`}>
                  {dayNum}
                </span>

                {/* Dot stack representation */}
                {dayEvs.length > 0 && (
                  <div className="flex gap-0.5 overflow-hidden flex-wrap pb-0.5 justify-end">
                    {dayEvs.map((ev, eIdx) => {
                      let dotColor = "bg-gray-400";
                      if (ev.type === "Exam") dotColor = "bg-red-500";
                      if (ev.type === "Assignment") dotColor = "bg-yellow-500";
                      if (ev.type === "Holiday") dotColor = "bg-purple-500";
                      return (
                        <span
                          key={eIdx}
                          title={`${ev.type}: ${ev.title}`}
                          className={`w-1.5 h-1.5 rounded-full ${dotColor}`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Calendar Day Event list / Form side column */}
      <div className="bg-white rounded-lg border border-gray-150 shadow-sm p-4 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase text-gray-700 tracking-wider">
              {selectedDateStr ? `Events for: ${selectedDateStr}` : "Select a Date cell"}
            </h3>
            {isTeacher && selectedDateStr && !showAddEvent && (
              <button
                id="calendar-btn-create-event"
                onClick={() => setShowAddEvent(true)}
                className="flex items-center gap-1.5 bg-[#0066b2] hover:bg-[#005594] text-white py-1 px-2.5 rounded text-[10px] font-black uppercase tracking-wider cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Event
              </button>
            )}
            {!isTeacher && selectedDateStr && (
              <span className="text-[10px] font-black uppercase text-gray-400 bg-gray-100 px-2 py-0.5 rounded tracking-widest">
                Read-Only (Managed by Faculty)
              </span>
            )}
          </div>

          {/* New Event Input Form Overlay */}
          {showAddEvent ? (
            <form onSubmit={handleAddEventSubmit} className="space-y-3 p-3 bg-gray-50 border border-gray-200 rounded text-xs font-medium text-gray-700">
              <div className="flex justify-between items-center border-b border-gray-200 pb-1.5">
                <span className="font-bold text-gray-800 uppercase tracking-widest text-[10px]">Configure Event</span>
                <button
                  type="button"
                  onClick={() => setShowAddEvent(false)}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  <X className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </div>

              <div>
                <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">Event Title</label>
                <input
                  id="event-form-title"
                  type="text"
                  required
                  placeholder="e.g. Algorithms Lab Viva"
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  className="w-full text-xs px-2.5 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">Category Type</label>
                <select
                  id="event-form-category"
                  value={newEventCategory}
                  onChange={(e) => setNewEventCategory(e.target.value as ScheduleEvent["type"])}
                  className="w-full text-xs px-2.5 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                >
                  <option value="Other">Other Event</option>
                  <option value="Exam">Exam / Practical</option>
                  <option value="Assignment">Assignment Submission</option>
                  <option value="Holiday">Holiday / Recess</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">Notes Description</label>
                <textarea
                  id="event-form-desc"
                  rows={2}
                  placeholder="Details/syllabus chapters..."
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                  className="w-full text-xs px-2.5 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                />
              </div>

              <div className="flex justify-end gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddEvent(false)}
                  className="px-2.5 py-1 text-gray-500 hover:bg-gray-200 rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded font-bold cursor-pointer"
                >
                  Confirm Event
                </button>
              </div>
            </form>
          ) : (
            <div id="calendar-day-events-list" className="space-y-2.5">
              {!selectedDateStr ? (
                <div className="p-10 text-center text-gray-400 text-xs">
                  Click on any day cell to view or schedule academic activities.
                </div>
              ) : selectedDayEvents.length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-xs">
                  No notifications or event deadlines configured for this day.
                </div>
              ) : (
                selectedDayEvents.map((ev) => {
                  let alertTheme = "border-gray-200 bg-gray-50 text-gray-700";
                  if (ev.type === "Exam") alertTheme = "border-red-150 bg-red-50/40 text-red-800";
                  if (ev.type === "Assignment") alertTheme = "border-yellow-150 bg-yellow-50/40 text-yellow-800";
                  if (ev.type === "Holiday") alertTheme = "border-purple-150 bg-purple-50/40 text-purple-800";

                  return (
                    <div
                      id={`day-event-card-${ev.id}`}
                      key={ev.id}
                      className={`p-3 rounded border text-xs leading-normal font-medium flex justify-between items-start ${alertTheme}`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 mb-1 text-[9px] font-extrabold uppercase tracking-widest text-opacity-80">
                          <Tag className="w-3 h-3" />
                          {ev.type}
                        </div>
                        <h4 className="font-extrabold uppercase text-gray-800">{ev.title}</h4>
                        {ev.description && <p className="text-gray-600 font-semibold">{ev.description}</p>}
                      </div>
                      {isTeacher && (
                        <button
                          onClick={() => handleRemoveEvent(ev.id)}
                          className="p-0.5 rounded hover:bg-gray-200/50 text-gray-400 hover:text-gray-600 cursor-pointer"
                          title="Remove event"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Bottom index help */}
        <div className="text-[10px] text-gray-400 font-bold border-t border-gray-100 pt-3 space-y-1 uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500" /> Exams & Practicals
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-yellow-500" /> Submissions / Assignments
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500" /> Holidays / Recess
          </div>
        </div>
      </div>
    </div>
  );
}
