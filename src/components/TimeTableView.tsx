/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Table, BookOpen, Clock, User, Landmark } from "lucide-react";

interface SlotDetail {
  subject: string;
  room: string;
  teacher: string;
  code: string;
}

export default function TimeTableView() {
  const [selectedSlot, setSelectedSlot] = useState<SlotDetail | null>(null);

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  
  // Weekly slots schedule lookup
  const scheduleData: { [key: string]: { [slotTime: string]: SlotDetail | string } } = {
    Monday: {
      "08:00-09:00": { subject: "Machine Learning (ML)", room: "Lab-304", teacher: "Prof. S. Ranganathan", code: "MCA-202" },
      "09:00-10:00": { subject: "Software Engineering (SE)", room: "Room-10", teacher: "Ms. Divya K.", code: "MCA-204" },
      "10:00-10:20": "Tea Break",
      "10:20-11:20": { subject: "Data Structures (DS)", room: "Lab-203", teacher: "Dr. Anish Sharma", code: "MCA-201" },
      "11:20-12:20": { subject: "Advanced Java", room: "Lab-206", teacher: "Prof. Srinivas G.", code: "MCA-203" },
      "12:20-01:00": "Lunch Break",
      "01:00-02:00": { subject: "Web Technologies (web)", room: "Web Lab 1", teacher: "Mr. B.V. Babu", code: "MCA-205" },
      "02:00-03:00": { subject: "Machine Learning (ML)", room: "Lab-304", teacher: "Prof. S. Ranganathan", code: "MCA-202" },
      "03:00-04:00": { subject: "Seminar Seminar & PDP", room: "M-Auditorium", teacher: "Dr. K.S. Ramesh", code: "MCA-206" },
    },
    Tuesday: {
      "08:00-09:00": { subject: "Web Technologies (web)", room: "Web Lab 1", teacher: "Mr. B.V. Babu", code: "MCA-205" },
      "09:00-10:00": { subject: "Data Structures (DS)", room: "Lab-203", teacher: "Dr. Anish Sharma", code: "MCA-201" },
      "10:00-10:20": "Tea Break",
      "10:20-11:20": { subject: "Advanced Java", room: "Lab-206", teacher: "Prof. Srinivas G.", code: "MCA-203" },
      "11:20-12:20": { subject: "Software Engineering (SE)", room: "Room-10", teacher: "Ms. Divya K.", code: "MCA-204" },
      "12:20-01:00": "Lunch Break",
      "01:00-02:00": { subject: "Machine Learning (ML)", room: "Lab-304", teacher: "Prof. S. Ranganathan", code: "MCA-202" },
      "02:00-03:00": { subject: "Data Structures (DS)", room: "Lab-203", teacher: "Dr. Anish Sharma", code: "MCA-201" },
      "03:00-04:00": { subject: "Library Reference Period", room: "L-Hub", teacher: "Mrs. Archana Gowda", code: "LIB-REF" },
    },
    Wednesday: {
      "08:00-09:00": { subject: "Advanced Java", room: "Lab-206", teacher: "Prof. Srinivas G.", code: "MCA-203" },
      "09:00-10:00": { subject: "Machine Learning (ML)", room: "Lab-304", teacher: "Prof. S. Ranganathan", code: "MCA-202" },
      "10:00-10:20": "Tea Break",
      "10:20-11:20": { subject: "Web Technologies (web)", room: "Web Lab 1", teacher: "Mr. B.V. Babu", code: "MCA-205" },
      "11:20-12:20": { subject: "Data Structures (DS)", room: "Lab-203", teacher: "Dr. Anish Sharma", code: "MCA-201" },
      "12:20-01:00": "Lunch Break",
      "01:00-02:00": { subject: "Software Engineering (SE)", room: "Room-10", teacher: "Ms. Divya K.", code: "MCA-204" },
      "02:00-03:00": { subject: "Advanced Java", room: "Lab-206", teacher: "Prof. Srinivas G.", code: "MCA-203" },
      "03:00-04:00": { subject: "MCA Association Meet", room: "Seminar Hall 2", teacher: "Dr. Anish Sharma", code: "ASSOC-SE" },
    },
    Thursday: {
      "08:00-09:00": { subject: "Software Engineering (SE)", room: "Room-10", teacher: "Ms. Divya K.", code: "MCA-204" },
      "09:00-10:00": { subject: "Web Technologies (web)", room: "Web Lab 1", teacher: "Mr. B.V. Babu", code: "MCA-205" },
      "10:00-10:20": "Tea Break",
      "10:20-11:20": { subject: "Machine Learning (ML)", room: "Lab-304", teacher: "Prof. S. Ranganathan", code: "MCA-202" },
      "11:20-12:20": { subject: "Advanced Java", room: "Lab-206", teacher: "Prof. Srinivas G.", code: "MCA-203" },
      "12:20-01:00": "Lunch Break",
      "01:00-02:00": { subject: "Data Structures (DS)", room: "Lab-203", teacher: "Dr. Anish Sharma", code: "MCA-201" },
      "02:00-03:00": { subject: "Software Engineering (SE)", room: "Room-10", teacher: "Ms. Divya K.", code: "MCA-204" },
      "03:00-04:00": { subject: "Aptitude Coaching Core", room: "Room-10", teacher: "Mr. Karthik Hegde", code: "APT-PDP" },
    },
    Friday: {
      "08:00-09:00": { subject: "Data Structures (DS)", room: "Lab-203", teacher: "Dr. Anish Sharma", code: "MCA-201" },
      "09:00-10:00": { subject: "Advanced Java", room: "Lab-206", teacher: "Prof. Srinivas G.", code: "MCA-203" },
      "10:00-10:20": "Tea Break",
      "10:20-11:20": { subject: "Software Engineering (SE)", room: "Room-10", teacher: "Ms. Divya K.", code: "MCA-204" },
      "11:20-12:20": { subject: "Web Technologies (web)", room: "Web Lab 1", teacher: "Mr. B.V. Babu", code: "MCA-205" },
      "12:20-01:00": "Lunch Break",
      "01:00-02:00": { subject: "Machine Learning (ML)", room: "Lab-304", teacher: "Prof. S. Ranganathan", code: "MCA-202" },
      "02:00-03:00": { subject: "Web Technologies (web)", room: "Web Lab 1", teacher: "Mr. B.V. Babu", code: "MCA-205" },
      "03:00-04:00": { subject: "Placement Activity Practicum", room: "Classroom 10", teacher: "Mrs. Sneha Patil", code: "PLACE-L1" },
    },
  };

  const slotTimes = [
    "08:00-09:00",
    "09:00-10:00",
    "10:00-10:20", // break
    "10:20-11:20",
    "11:20-12:20",
    "12:20-01:00", // break
    "01:00-02:00",
    "02:00-03:00",
    "03:00-04:00",
  ];

  return (
    <div id="timetable-view-root" className="space-y-6">
      {/* Subject Information Sheet Modal */}
      {selectedSlot && (
        <div id="slot-modal-backdrop" className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div id="slot-modal-card" className="bg-white rounded-lg max-w-md w-full border border-gray-150 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#0066b2] p-4 text-white flex justify-between items-center">
              <div>
                <span className="text-[10px] bg-white/20 text-white font-extrabold px-1.5 py-0.5 rounded tracking-wide uppercase mr-2 inline-block">
                  {selectedSlot.code}
                </span>
                <span className="text-xs font-bold leading-none">{selectedSlot.subject}</span>
              </div>
            </div>
            <div className="p-5 space-y-4 text-xs font-semibold text-gray-700">
              <div className="flex items-center gap-2.5">
                <Landmark className="w-4 h-4 text-gray-400" />
                <div>
                  <span className="block text-[9px] text-gray-400 uppercase tracking-widest font-extrabold">Room Venue</span>
                  <span className="text-gray-800">{selectedSlot.room}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-gray-400" />
                <div>
                  <span className="block text-[9px] text-gray-400 uppercase tracking-widest font-extrabold">Faculty Instructor</span>
                  <span className="text-gray-800">{selectedSlot.teacher}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-gray-400" />
                <div>
                  <span className="block text-[9px] text-gray-400 uppercase tracking-widest font-extrabold">Recommended textbooks</span>
                  <span className="text-gray-600 block mt-0.5">Reference syllabus books available inside the virtual College Library.</span>
                </div>
              </div>
              <button
                id="slot-modal-close-btn"
                onClick={() => setSelectedSlot(null)}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-2.5 rounded font-bold cursor-pointer transition-colors mt-2"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid Timetable Header */}
      <div className="bg-white p-5 rounded-lg border border-gray-150 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-sm font-extrabold uppercase text-gray-800 tracking-wider flex items-center gap-2">
            <Table className="w-5 h-5 text-[#0066b2]" /> Structured Weekly Time-table
          </h2>
          <p className="text-xs text-gray-500 mt-1 font-medium">
            Select a subject card slot to view the assigned classroom resource and faculty instructor information.
          </p>
        </div>
      </div>

      {/* Scrolling Schedule Matrix Table */}
      <div className="bg-white rounded-lg border border-gray-150 shadow-sm overflow-hidden">
        <div id="timetable-matrix-scroller" className="overflow-x-auto">
          <table className="w-full border-collapse text-left min-w-[1000px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-150">
                <th className="p-3.5 text-[10px] font-black uppercase text-gray-400 tracking-wider w-28">Days</th>
                {slotTimes.map((time) => {
                  const isBreak = time.includes("Tea") || time === "10:00-10:20" || time === "12:20-01:00";
                  return (
                    <th
                      key={time}
                      className={`p-3 text-[10px] text-center font-extrabold tracking-tight ${
                        isBreak ? "bg-amber-50/40 text-amber-800 border-x border-gray-100/50" : "text-gray-500"
                      }`}
                    >
                      {time}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {days.map((day) => (
                <tr key={day} className="hover:bg-gray-50/20">
                  <td className="p-3.5 font-bold text-gray-700 bg-gray-50/35 border-r border-gray-100 uppercase tracking-normal">
                    {day}
                  </td>
                  {slotTimes.map((time) => {
                    const cell = scheduleData[day][time];
                    const isBreakStr = typeof cell === "string";

                    if (isBreakStr) {
                      return (
                        <td
                          key={time}
                          className="bg-amber-50/25 p-2 text-center text-[10px] font-black text-amber-700/80 uppercase tracking-widest border-x border-gray-100/30"
                        >
                          {cell as string}
                        </td>
                      );
                    }

                    const subCell = cell as SlotDetail;
                    if (!subCell) {
                      return <td key={time} className="p-2 bg-gray-50/10 text-center" />;
                    }

                    return (
                      <td
                        id={`timetable-cell-${day.toLowerCase()}-${time.replace(":", "-")}`}
                        key={time}
                        onClick={() => setSelectedSlot(subCell)}
                        className="p-2 cursor-pointer hover:bg-[#0066b2]/5 border-x border-light-200 text-center group transition-colors"
                      >
                        <div className="font-extrabold text-blue-700 uppercase group-hover:text-blue-900 leading-tight">
                          {subCell.code}
                        </div>
                        <div className="text-[10px] text-gray-850 font-bold block mt-1 tracking-tight truncate max-w-32 mx-auto">
                          {subCell.subject.replace(/ \(.*\)/, "")}
                        </div>
                        <div className="text-[9px] text-gray-400 font-semibold italic mt-0.5">
                          {subCell.room}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
