/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Search,
  AlertTriangle,
  Sparkles,
  Plus,
  Minus,
  CalendarDays,
  CheckCircle2,
  Users,
  TrendingUp,
  ClipboardList,
  Edit2,
  Save,
  Undo2,
  ArrowRight,
  Sliders,
  Award,
  Check,
  UserCheck
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend as RechartsLegend,
  ReferenceLine
} from "recharts";
import { get100Students, StudentRecord } from "./StudentsView";

// Hardcoded structures of the 13 official MCA semester subjects
const BASE_SUBJECTS = [
  { srNo: 1, code: "MMC203", name: "Data Structure and Algorithms", faculty: "Mrs. Pooja Shrivastrav", baseTotal: 32 },
  { srNo: 2, code: "MMC207", name: "Data Structures with Algorithms Laboratory", faculty: "Ms. Kiruthika T, Dr. K Rajalakshmi", baseTotal: 7 },
  { srNo: 3, code: "23TYLL3", name: "Language", faculty: "Ms. T Sruthi", baseTotal: 7 },
  { srNo: 4, code: "23TYLA3(LR)", name: "Logical Reasoning", faculty: "Mr. Sridhar G", baseTotal: 7 },
  { srNo: 5, code: "MMC201", name: "Machine Learning and data analytics python", faculty: "Prof. Varsha P", baseTotal: 27 },
  { srNo: 6, code: "MMC201L", name: "ML Lab", faculty: "Mrs. Pooja Shrivastav, Dr. K Kalaiselvi", baseTotal: 7 },
  { srNo: 7, code: "MMC202", name: "Object Oriented Programming using Java", faculty: "Mrs. Moumita Roy", baseTotal: 28 },
  { srNo: 8, code: "MMCL206", name: "Object Oriented Programming using JAVA Laboratory", faculty: "Ms. Daya Rameshbhai Thummar", baseTotal: 8 },
  { srNo: 9, code: "23TYLJAVA", name: "Programming", faculty: "Ms. Sega Patidar", baseTotal: 7 },
  { srNo: 10, code: "23TYLA3(QA)", name: "Quantitative Aptitude", faculty: "Mr. Yuvaraj S", baseTotal: 6 },
  { srNo: 11, code: "21TYLS3", name: "Soft Skills", faculty: "Mouna Muthamma CP", baseTotal: 8 },
  { srNo: 12, code: "MMC204", name: "Software Engineering", faculty: "Ms. Kiruthika T", baseTotal: 28 },
  { srNo: 13, code: "MMC205", name: "Web Application Development", faculty: "Ms. Daya Rameshbhai Thummar", baseTotal: 26 },
];

interface AttendanceSubject {
  srNo: number;
  code: string;
  name: string;
  faculty: string;
  attended: number;
  total: number;
  percentage: number;
}

interface AttendanceViewProps {
  role: "student" | "teacher";
  attendancePct: number;
  updateAttendancePct: (pct: number) => void;
}

interface ClassSession {
  date: string;
  day: string;
  status: "Present" | "Absent" | "OD-Approved";
}

// Stateful helper to retrieve detailed, deterministic subject-wise attendance metrics for any student USN
function getStudentSubjects(usn: string, basePct: number): AttendanceSubject[] {
  const localKey = `attendance_subjects_${usn}`;
  const saved = localStorage.getItem(localKey);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      // fallback
    }
  }

  // Derive a numeric seed from the USN to add realistic subject-wise variety
  let seedNum = 73;
  const match = usn.match(/\d+/);
  if (match) {
    seedNum = parseInt(match[0], 10);
  }

  const subjects = BASE_SUBJECTS.map((sub, idx) => {
    const total = sub.baseTotal;
    // Add some random-looking but completely deterministic variance around basePct
    // e.g., variance between -12% and +12%
    const variance = (((seedNum * 13 + idx * 7) % 25) - 12) / 100;
    let targetPct = (basePct / 100) + variance;
    targetPct = Math.max(0.1, Math.min(1.0, targetPct));

    let attended = Math.round(total * targetPct);
    attended = Math.max(0, Math.min(total, attended));
    const percentage = total > 0 ? (attended / total) * 100 : 0;

    return {
      srNo: sub.srNo,
      code: sub.code,
      name: sub.name,
      faculty: sub.faculty,
      attended,
      total,
      percentage,
    };
  });

  // Balanced aggregate checklist
  let totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
  let totalClasses = subjects.reduce((sum, s) => sum + s.total, 0);
  const diffAttended = Math.round((basePct / 100) * totalClasses) - totalAttended;
  if (diffAttended !== 0) {
    const targetIdx = 0; // Adjust MMC203
    let newAttended = subjects[targetIdx].attended + diffAttended;
    newAttended = Math.max(0, Math.min(subjects[targetIdx].total, newAttended));
    subjects[targetIdx].attended = newAttended;
    subjects[targetIdx].percentage = subjects[targetIdx].total > 0 ? (subjects[targetIdx].attended / subjects[targetIdx].total) * 100 : 0;
  }

  localStorage.setItem(localKey, JSON.stringify(subjects));
  return subjects;
}

// Stateful helper to retrieve date-by-date delivery registry lists for students per subject
function getOrGenerateClassDates(usn: string, code: string, attended: number, total: number): ClassSession[] {
  const localKey = `dates_v2_${usn}_${code}`;
  const saved = localStorage.getItem(localKey);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.length === total) {
        return parsed;
      }
    } catch (e) {
      // ignore
    }
  }

  // Generate dynamic log map
  const sessions: ClassSession[] = [];
  let current = new Date("2026-04-15");
  let classesGenerated = 0;

  const statuses: ("Present" | "Absent" | "OD-Approved")[] = [];
  for (let i = 0; i < attended; i++) {
    if (i === 1 && (code === "MMC203" || code === "MMC204")) {
      statuses.push("OD-Approved");
    } else {
      statuses.push("Present");
    }
  }
  for (let i = 0; i < (total - attended); i++) {
    statuses.push("Absent");
  }

  // Predictable pseudo-random distribution based on USN and code
  let seed = code.charCodeAt(0) + code.charCodeAt(1) + (usn.charCodeAt(usn.length - 1) || 0);
  const pseudoRandom = () => {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };

  for (let i = statuses.length - 1; i > 0; i--) {
    const j = Math.floor(pseudoRandom() * (i + 1));
    const temp = statuses[i];
    statuses[i] = statuses[j];
    statuses[j] = temp;
  }

  while (classesGenerated < total) {
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Mon-Fri
      const dateStr = current.toLocaleDateString("en-US", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      });
      const dayStr = current.toLocaleDateString("en-US", { weekday: "short" });

      sessions.push({
        date: dateStr,
        day: dayStr,
        status: statuses[classesGenerated] || "Present",
      });
      classesGenerated++;
    }
    current.setDate(current.getDate() + 1);
  }

  const result = sessions.reverse();
  localStorage.setItem(localKey, JSON.stringify(result));
  return result;
}

// Helper to calculate attendance buffers and actionable academic counseling recommendations
function getAttendanceRecommendation(attended: number, total: number) {
  if (total === 0) {
    return { 
      text: "No classes logged yet for this subject.", 
      style: "text-gray-500 bg-gray-50 border-gray-200" 
    };
  }
  const currentPct = (attended / total) * 100;
  if (currentPct >= 75) {
    const maxMiss = Math.floor((attended * 4) / 3 - total);
    if (maxMiss <= 0) {
      return {
        text: "You are exactly on the 75.00% benchmark. You cannot afford to miss any upcoming class session.",
        style: "text-amber-700 bg-amber-50/70 border-amber-300"
      };
    } else {
      return {
        text: `Safe Zone: You have a healthy attendance record. You can safely miss the next ${maxMiss} upcoming class ${maxMiss === 1 ? "session" : "sessions"} without falling below the 75.00% limit.`,
        style: "text-emerald-750 bg-emerald-50 border-emerald-250"
      };
    }
  } else {
    const reqConsecutive = Math.ceil(3 * total - 4 * attended);
    return {
      text: `Defaulter Warning: You are currently below the required 75.00% benchmark. You must attend the next ${reqConsecutive} consecutive class ${reqConsecutive === 1 ? "session" : "sessions"} to restore exam eligibility.`,
      style: "text-rose-700 bg-rose-50 border-rose-250 animate-pulse"
    };
  }
}

export default function AttendanceView({ role, attendancePct, updateAttendancePct }: AttendanceViewProps) {
  const isTeacher = role === "teacher";

  // Shared state of 100 general students loaded alphabetically from localStorage (synced with StudentsView)
  const [studentPool, setStudentPool] = useState<StudentRecord[]>(() => {
    const saved = localStorage.getItem("portal_student_records");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return get100Students();
  });

  // Logged-in student details lookup (mostly for Student profile mode)
  const [loggedInUsn, setLoggedInUsn] = useState<string>(() => {
    const profileStr = localStorage.getItem("portal_profile");
    if (profileStr) {
      try {
        return JSON.parse(profileStr).rollNo || "1CR25MC073";
      } catch (e) {
        // ignore
      }
    }
    return "1CR25MC073";
  });

  // STATE: Current subjects state of active student
  const [subjects, setSubjects] = useState<AttendanceSubject[]>([]);

  // Synchronize student subjects state on mount or when overall aggregate / USN shifts
  useEffect(() => {
    const list = getStudentSubjects(loggedInUsn, attendancePct);
    setSubjects(list);
  }, [loggedInUsn, attendancePct]);

  // General searching & expandable accordion rows inside student view
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "low" | "clear">("all");
  const [expandedCourseCode, setExpandedCourseCode] = useState<string | null>("MMC203");

  // TEACHER MODE SUB-SECTION STATE: 'daily_roll' (Mark Attendance) | 'adjuster' (Edit/Correction Panel) | 'analytics'
  const [teacherTab, setTeacherTab] = useState<"daily_roll" | "adjuster" | "analytics">("daily_roll");

  // DAILY MARKS ATTENDANCE LOG STATES
  const [selectedCourse, setSelectedCourse] = useState<string>("MMC203");
  const [selectedSection, setSelectedSection] = useState<"Sec-A" | "Sec-B">("Sec-A");
  const [lectureDate, setLectureDate] = useState<string>("2026-06-16");
  const [dailySearchTerm, setDailySearchTerm] = useState<string>("");
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Mark Daily states: Map of USN to 'Present' | 'Absent' | 'OD-Approved'
  const [attendanceStatuses, setAttendanceStatuses] = useState<Record<string, "Present" | "Absent" | "OD-Approved">>({});

  // INDIVIDUAL CORRECTION / EDIT BOARD STATES
  const [adjusterSearch, setAdjusterSearch] = useState<string>("");
  const [selectedAdjusterStudent, setSelectedAdjusterStudent] = useState<StudentRecord | null>(null);
  const [adjusterSubjects, setAdjusterSubjects] = useState<AttendanceSubject[]>([]);
  const [editingSubjectCode, setEditingSubjectCode] = useState<string | null>(null);

  // Directly editable fields inside inline Correction Panel
  const [editingAttended, setEditingAttended] = useState<number>(0);
  const [editingTotal, setEditingTotal] = useState<number>(0);
  const [editingDates, setEditingDates] = useState<ClassSession[]>([]);

  // Initialize selected student for adjuster to first in list if none selected
  useEffect(() => {
    if (!selectedAdjusterStudent && studentPool.length > 0) {
      setSelectedAdjusterStudent(studentPool[0]);
    }
  }, [studentPool, selectedAdjusterStudent]);

  // Load subject array for edited student
  useEffect(() => {
    if (selectedAdjusterStudent) {
      const list = getStudentSubjects(selectedAdjusterStudent.usn, selectedAdjusterStudent.attendancePct);
      setAdjusterSubjects(list);
      setEditingSubjectCode(null);
    }
  }, [selectedAdjusterStudent]);

  // Initialize mass mark daily attendance registry list
  useEffect(() => {
    const studentsInSection = studentPool.filter(s => s.section === selectedSection);
    const initialStatuses: Record<string, "Present" | "Absent" | "OD-Approved"> = {};
    studentsInSection.forEach(st => {
      initialStatuses[st.usn] = "Present"; // default and conventional standard
    });
    setAttendanceStatuses(initialStatuses);
    setSuccessBanner(null);
  }, [selectedSection, selectedCourse, studentPool]);

  // Save changes to localStorage on any student pool modification
  const saveStudentPool = (updated: StudentRecord[]) => {
    setStudentPool(updated);
    localStorage.setItem("portal_student_records", JSON.stringify(updated));
  };

  // ---------------------------------------------------------
  // WRITING & MUTATING ACTIONS FOR REGISTRY PORTLET (TEACHER)
  // ---------------------------------------------------------

  // Action: Increment / Decrement subject attendance inline for active student (student mode)
  const handleAdjustSubjectAttendance = (index: number, change: number) => {
    const updated = [...subjects];
    const sub = updated[index];
    const newAttended = sub.attended + change;

    if (newAttended >= 0 && newAttended <= sub.total) {
      sub.attended = newAttended;
      sub.percentage = sub.total > 0 ? (sub.attended / sub.total) * 100 : 0;
      setSubjects(updated);

      localStorage.setItem(`attendance_subjects_${loggedInUsn}`, JSON.stringify(updated));

      // Recalculate and trigger callback
      const sumAtt = updated.reduce((sum, s) => sum + s.attended, 0);
      const sumTot = updated.reduce((sum, s) => sum + s.total, 0);
      const newAggBySub = sumTot > 0 ? (sumAtt / sumTot) * 100 : 0;
      updateAttendancePct(newAggBySub);

      // Sync into student pool in local storage
      const poolUpdated = studentPool.map(st => {
        if (st.usn === loggedInUsn) {
          return {
            ...st,
            attendancePct: parseFloat(newAggBySub.toFixed(2)),
            status: newAggBySub >= 75 ? ("Safe" as const) : ("Below Benchmark" as const)
          };
        }
        return st;
      });
      saveStudentPool(poolUpdated);

      // Sync stateful dates
      const savedDates = getOrGenerateClassDates(loggedInUsn, sub.code, sub.attended, sub.total);
      localStorage.setItem(`dates_v2_${loggedInUsn}_${sub.code}`, JSON.stringify(savedDates));
    }
  };

  // Action: Submit mass daily roll attendance sheet (BULK MARK)
  const handleSubmitDailyAttendance = (e: React.FormEvent) => {
    e.preventDefault();

    const targetSectionStudents = studentPool.filter(s => s.section === selectedSection);
    let presentCount = 0;
    let absentCount = 0;
    let odCount = 0;

    const matchedCourseObj = BASE_SUBJECTS.find(sub => sub.code === selectedCourse);
    const courseName = matchedCourseObj ? matchedCourseObj.name : "Selected Subject";

    const updatedPool = studentPool.map(student => {
      // Check if student belongs to section
      if (student.section !== selectedSection) return student;

      const markValue = attendanceStatuses[student.usn] || "Present";
      if (markValue === "Present") presentCount++;
      else if (markValue === "Absent") absentCount++;
      else if (markValue === "OD-Approved") odCount++;

      // Retrieve student subjects
      const subAttendance = getStudentSubjects(student.usn, student.attendancePct);
      const subIdx = subAttendance.findIndex(sub => sub.code === selectedCourse);

      if (subIdx !== -1) {
        // Increment total class and attended if present/OD
        subAttendance[subIdx].total += 1;
        if (markValue === "Present" || markValue === "OD-Approved") {
          subAttendance[subIdx].attended += 1;
        }
        subAttendance[subIdx].percentage = (subAttendance[subIdx].attended / subAttendance[subIdx].total) * 100;
        localStorage.setItem(`attendance_subjects_${student.usn}`, JSON.stringify(subAttendance));

        // Inject date entry
        const savedDates = getOrGenerateClassDates(student.usn, selectedCourse, subAttendance[subIdx].attended - (markValue !== "Absent" ? 1 : 0), subAttendance[subIdx].total - 1);
        const dayOfWeekStr = new Date(lectureDate).toLocaleDateString("en-US", { weekday: "short" });
        const cleanDateStr = new Date(lectureDate).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });

        const newSessionLog: ClassSession = {
          date: cleanDateStr,
          day: dayOfWeekStr,
          status: markValue
        };

        const updatedDates = [newSessionLog, ...savedDates];
        localStorage.setItem(`dates_v2_${student.usn}_${selectedCourse}`, JSON.stringify(updatedDates));
      }

      // Compute aggregate percentage
      const totalAtt = subAttendance.reduce((sum, s) => sum + s.attended, 0);
      const totalLectures = subAttendance.reduce((sum, s) => sum + s.total, 0);
      const newAggPercent = totalLectures > 0 ? (totalAtt / totalLectures) * 100 : 0;

      // If updating the active student, trigger app-level callback
      if (student.usn === loggedInUsn) {
        updateAttendancePct(newAggPercent);
      }

      return {
        ...student,
        attendancePct: parseFloat(newAggPercent.toFixed(2)),
        status: newAggPercent >= 75 ? ("Safe" as const) : ("Below Benchmark" as const)
      };
    });

    saveStudentPool(updatedPool);
    setSuccessBanner(
      `✓ Successfully saved attendance register for section ${selectedSection} in "${courseName}" on ${new Date(lectureDate).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}. Saved ${presentCount} Present, ${absentCount} Absent, & ${odCount} On-Duty logs.`
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Action: Launch Correction panel for single subject of selected student (teacher mode)
  const handleInitiateSubjectEdit = (sub: AttendanceSubject) => {
    setEditingSubjectCode(sub.code);
    setEditingAttended(sub.attended);
    setEditingTotal(sub.total);

    const savedDates = getOrGenerateClassDates(selectedAdjusterStudent!.usn, sub.code, sub.attended, sub.total);
    setEditingDates(savedDates);
  };

  // Action: Live dynamic toggle of specific class session inside expanded Correction console
  const handleToggleSessionLogStatus = (sessionIndex: number) => {
    const list = [...editingDates];
    const session = list[sessionIndex];
    
    // Cycle status: Present -> Absent -> OD-Approved -> Present
    let nextStatus: typeof session.status;
    if (session.status === "Present") nextStatus = "Absent";
    else if (session.status === "Absent") nextStatus = "OD-Approved";
    else nextStatus = "Present";

    session.status = nextStatus;
    setEditingDates(list);

    // Compute live adjusted attendance numbers based on interactive date logs
    const newAtt = list.filter(s => s.status === "Present" || s.status === "OD-Approved").length;
    setEditingAttended(newAtt);
  };

  // Action: Direct inputs save back from student editor
  const handleSaveIndividualAdjustments = (subjectCode: string) => {
    if (editingAttended < 0 || editingTotal < 0) {
      alert("Attendance numbers cannot be negative.");
      return;
    }
    if (editingAttended > editingTotal) {
      alert("Attended lectures count cannot exceed total classes conducted.");
      return;
    }
    if (editingTotal === 0) {
      alert("Total classes conducted must be greater than zero.");
      return;
    }

    const targetUsn = selectedAdjusterStudent!.usn;

    // 1. Update subjects list
    const updatedSubjects = adjusterSubjects.map(sub => {
      if (sub.code === subjectCode) {
        return {
          ...sub,
          attended: editingAttended,
          total: editingTotal,
          percentage: (editingAttended / editingTotal) * 100
        };
      }
      return sub;
    });

    setAdjusterSubjects(updatedSubjects);
    localStorage.setItem(`attendance_subjects_${targetUsn}`, JSON.stringify(updatedSubjects));

    // 2. Clear or update dates length to match the new total
    let currentDates = [...editingDates];
    if (currentDates.length !== editingTotal) {
      currentDates = getOrGenerateClassDates(targetUsn, subjectCode, editingAttended, editingTotal);
    } else {
      // Dates match length, just overwrite with edited array
      localStorage.setItem(`dates_v2_${targetUsn}_${subjectCode}`, JSON.stringify(currentDates));
    }

    // 3. Recalculate Aggregate
    const totalAtt = updatedSubjects.reduce((sum, s) => sum + s.attended, 0);
    const totalLectures = updatedSubjects.reduce((sum, s) => sum + s.total, 0);
    const newAgg = totalLectures > 0 ? (totalAtt / totalLectures) * 100 : 0;

    // 4. Save back to general pool
    const poolUpdated = studentPool.map(st => {
      if (st.usn === targetUsn) {
        const revised = {
          ...st,
          attendancePct: parseFloat(newAgg.toFixed(2)),
          status: newAgg >= 75 ? ("Safe" as const) : ("Below Benchmark" as const)
        };
        // Update selection reference in track
        setSelectedAdjusterStudent(revised);
        return revised;
      }
      return st;
    });

    saveStudentPool(poolUpdated);

    // If edited student is Prabhu, sync immediate main view
    if (targetUsn === loggedInUsn) {
      updateAttendancePct(newAgg);
      setSubjects(updatedSubjects);
    }

    setEditingSubjectCode(null);
    alert(`Success: Standardized corrections saved for ${selectedAdjusterStudent?.name}. Overall Cumulative Attendance is now ${newAgg.toFixed(2)}%`);
  };

  // Helper: toggle select all state in bulk roll list
  const handleMassMarkAll = (status: "Present" | "Absent" | "OD-Approved") => {
    const studentsInSection = studentPool.filter(s => s.section === selectedSection);
    const updated: Record<string, "Present" | "Absent" | "OD-Approved"> = {};
    studentsInSection.forEach(st => {
      updated[st.usn] = status;
    });
    setAttendanceStatuses(updated);
  };

  // ---------------------------------------------------------
  // RENDER SLOTS & TABS PREPARATION (COMMON & STUDENT)
  // ---------------------------------------------------------

  const filteredSubjects = subjects.filter((sub) => {
    const matchesSearch =
      sub.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.faculty.toLowerCase().includes(searchTerm.toLowerCase());

    if (statusFilter === "low") {
      return matchesSearch && sub.percentage < 75;
    }
    if (statusFilter === "clear") {
      return matchesSearch && sub.percentage >= 75;
    }
    return matchesSearch;
  });

  const aggregatePct = attendancePct;
  const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const totalClasses = subjects.reduce((sum, s) => sum + s.total, 0);
  const coursesBelowThreshold = subjects.filter((s) => s.percentage < 75).length;

  // Prepare simple dynamic Recharts datasets comparing Course Pct
  const chartData = subjects.map(sub => ({
    name: sub.code,
    fullName: sub.name,
    "Attendance Pct": parseFloat(sub.percentage.toFixed(1)),
    "Min Req": 75.00
  }));

  // Filter students for Teacher Bulk Register roll search
  const bulkSearchedStudents = studentPool
    .filter(s => s.section === selectedSection)
    .filter(s =>
      s.name.toLowerCase().includes(dailySearchTerm.toLowerCase()) ||
      s.usn.toLowerCase().includes(dailySearchTerm.toLowerCase())
    );

  // Filter student registry results for the search input in individual corrector panel
  const adjusterFilteredStudentRef = studentPool.filter(s =>
    s.name.toLowerCase().includes(adjusterSearch.toLowerCase()) ||
    s.usn.toLowerCase().includes(adjusterSearch.toLowerCase())
  );

  return (
    <div id="attendance-view" className="space-y-6">
      {/* Dynamic Header Badge for role context awareness */}
      <div className="bg-slate-800 text-white p-4 rounded-xl shadow-xs border border-slate-705 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 self-start sm:self-center">
          <div className="p-2.5 bg-blue-600 rounded-lg text-white">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider font-sans">
              {isTeacher ? "FACULTY PORTAL: ADVANCED ATTENDANCE SUITE" : "STUDENT PORTAL: ACADEMIC ATTENDANCE REGISTRY"}
            </h3>
            <p className="text-[11px] text-slate-300 font-mono mt-0.5">
              Authorized Gateway: {isTeacher ? "Senior Advisor Dashboard (Dr. Anish Sharma)" : `Registered Student: ${loggedInUsn}`}
            </p>
          </div>
        </div>

        {/* If teacher, render horizontal workspace segment controls */}
        {isTeacher && (
          <div className="flex flex-wrap items-center bg-slate-900 border border-slate-700 p-0.5 rounded-lg font-mono text-[10px] font-black self-stretch sm:self-auto">
            <button
              onClick={() => setTeacherTab("daily_roll")}
              className={`flex-1 sm:flex-initial px-3.5 py-2.5 rounded-md transition-all uppercase cursor-pointer flex items-center justify-center gap-1.5 ${
                teacherTab === "daily_roll"
                  ? "bg-blue-600 text-white font-black"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Bulk Daily Register</span>
            </button>
            <button
              onClick={() => setTeacherTab("adjuster")}
              className={`flex-1 sm:flex-initial px-3.5 py-2.5 rounded-md transition-all uppercase cursor-pointer flex items-center justify-center gap-1.5 ${
                teacherTab === "adjuster"
                  ? "bg-blue-600 text-white font-black"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Modify & Edit Roll</span>
            </button>
            <button
              onClick={() => setTeacherTab("analytics")}
              className={`flex-1 sm:flex-initial px-3.5 py-2.5 rounded-md transition-all uppercase cursor-pointer flex items-center justify-center gap-1.5 ${
                teacherTab === "analytics"
                  ? "bg-blue-600 text-white font-black"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Section Analytics</span>
            </button>
          </div>
        )}
      </div>

      {successBanner && (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-lg shadow-xs flex items-start gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-emerald-900 font-bold leading-relaxed">{successBanner}</div>
        </div>
      )}

      {/* ======================================================== */}
      // TEACHER PORTLET: MARK DAY LECTURE ROLL SHEET (BULK INTERACTION)
      {/* ======================================================== */}
      {isTeacher && teacherTab === "daily_roll" && (
        <div className="space-y-6">
          <form onSubmit={handleSubmitDailyAttendance} className="bg-white border border-[#d2d0ce] rounded-xl overflow-hidden shadow-xs">
            <div className="p-5 border-b border-gray-150 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest font-sans flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4 text-blue-600" />
                  <span>Mark Session Attendance Registry sheet</span>
                </h4>
                <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                  Authorized delivery log: Feed raw session logs dynamically into student aggregate metrics.
                </p>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 font-bold text-white text-xs rounded shadow-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all self-start md:self-center"
              >
                <Save className="w-4 h-4" />
                <span>Submit Lecture Attendance Log</span>
              </button>
            </div>

            {/* Selector Grid bar */}
            <div className="p-4 bg-white border-b border-gray-150 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-black uppercase text-gray-400 mb-1 tracking-wider font-mono">Course/Subject Module</label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="w-full text-xs font-bold text-gray-700 bg-white border border-gray-300 p-2 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                >
                  {BASE_SUBJECTS.map(sub => (
                    <option key={sub.code} value={sub.code}>
                      [{sub.code}] {sub.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-gray-400 mb-1 tracking-wider font-mono">Batch Target Section</label>
                <div className="flex items-center gap-1 bg-[#f3f2f1] p-1 rounded border border-gray-200">
                  <button
                    type="button"
                    onClick={() => setSelectedSection("Sec-A")}
                    className={`flex-1 py-1.5 text-center text-xs font-black rounded-sm cursor-pointer ${selectedSection === "Sec-A" ? "bg-white text-[#003966] shadow-xs border border-gray-200" : "text-gray-500 hover:text-gray-800"}`}
                  >
                    Section A (Roll 1-50)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSection("Sec-B")}
                    className={`flex-1 py-1.5 text-center text-xs font-black rounded-sm cursor-pointer ${selectedSection === "Sec-B" ? "bg-white text-[#003966] shadow-xs border border-gray-200" : "text-gray-500 hover:text-gray-800"}`}
                  >
                    Section B (Roll 51-100)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-gray-400 mb-1 tracking-wider font-mono">Lecture Delivery Date</label>
                <input
                  type="date"
                  value={lectureDate}
                  onChange={(e) => setLectureDate(e.target.value)}
                  className="w-full text-xs font-bold text-gray-700 bg-white border border-gray-300 p-2 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden font-mono"
                />
              </div>
            </div>

            {/* Quick Filter Search and Bulk Markers bar */}
            <div className="p-4 bg-[#faf9f8] border-b border-gray-150 flex flex-col md:flex-row items-center gap-3 justify-between">
              <div className="relative w-full md:max-w-md">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Quick Search student by name or USN..."
                  value={dailySearchTerm}
                  onChange={(e) => setDailySearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 w-full text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white text-gray-800 font-semibold"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto font-mono text-[10px]">
                <span className="text-gray-400 font-black uppercase">Mass Select:</span>
                <button
                  type="button"
                  onClick={() => handleMassMarkAll("Present")}
                  className="bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded font-black uppercase hover:bg-green-100 cursor-pointer"
                >
                  ✓ All Present
                </button>
                <button
                  type="button"
                  onClick={() => handleMassMarkAll("Absent")}
                  className="bg-rose-50 text-rose-700 border border-rose-250 px-3 py-1.5 rounded font-black uppercase hover:bg-rose-100 cursor-pointer"
                >
                  ✗ All Absent
                </button>
                <button
                  type="button"
                  onClick={() => handleMassMarkAll("OD-Approved")}
                  className="bg-blue-50 text-blue-750 border border-blue-200 px-3 py-1.5 rounded font-black uppercase hover:bg-blue-100 cursor-pointer"
                >
                  ⚜ All OD
                </button>
              </div>
            </div>

            {/* Scrollable Students Listing Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f0f5fa] border-b border-gray-200 text-[#003966] text-[10px] font-black uppercase tracking-wider font-mono">
                    <th className="py-2.5 px-4 w-12 text-center">SL</th>
                    <th className="py-2.5 px-4">USN ID</th>
                    <th className="py-2.5 px-4">Student Name</th>
                    <th className="py-2.5 px-4 text-center">Cumulative Pct</th>
                    <th className="py-2.5 px-4 text-center w-64">Register Mark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-xs text-gray-700">
                  {bulkSearchedStudents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-gray-400 font-black uppercase font-mono">
                        No active section students detected for your search criteria.
                      </td>
                    </tr>
                  ) : (
                    bulkSearchedStudents.map((st, sIdx) => {
                      const isLow = st.attendancePct < 75;
                      const activeMark = attendanceStatuses[st.usn] || "Present";

                      return (
                        <tr key={st.usn} className={`hover:bg-slate-50/50 ${activeMark === "Absent" ? "bg-rose-50/10" : ""}`}>
                          <td className="py-2 px-4 text-center font-bold text-gray-400">{sIdx + 1}</td>
                          <td className="py-2 px-4 font-bold font-mono text-gray-800">{st.usn}</td>
                          <td className="py-2 px-4 font-black text-gray-700 uppercase tracking-tight">{st.name}</td>
                          <td className="py-2 px-4 text-center">
                            <span className={`inline-block font-black font-mono text-[10px] px-1.5 py-0.5 rounded ${isLow ? "bg-amber-50 text-amber-600 border border-amber-200" : "bg-emerald-50 text-emerald-700 border border-emerald-250"}`}>
                              {st.attendancePct.toFixed(2)}%
                            </span>
                          </td>
                          <td className="py-2 px-4">
                            <div className="flex items-center justify-center bg-gray-100 p-0.5 rounded border border-gray-200 font-mono text-[10px] font-black">
                              <button
                                type="button"
                                onClick={() => setAttendanceStatuses(prev => ({ ...prev, [st.usn]: "Present" }))}
                                className={`flex-1 py-1 px-2.5 rounded text-center transition-all cursor-pointer ${
                                  activeMark === "Present"
                                    ? "bg-green-600 text-white font-black shadow-xs"
                                    : "text-gray-500 hover:text-gray-800"
                                }`}
                              >
                                PRESENT
                              </button>
                              <button
                                type="button"
                                onClick={() => setAttendanceStatuses(prev => ({ ...prev, [st.usn]: "Absent" }))}
                                className={`flex-1 py-1 px-2.5 rounded text-center transition-all cursor-pointer ${
                                  activeMark === "Absent"
                                    ? "bg-rose-600 text-white font-black shadow-xs"
                                    : "text-gray-500 hover:text-gray-800"
                                }`}
                              >
                                ABSENT
                              </button>
                              <button
                                type="button"
                                onClick={() => setAttendanceStatuses(prev => ({ ...prev, [st.usn]: "OD-Approved" }))}
                                className={`flex-1 py-1 px-2.5 rounded text-center transition-all cursor-pointer ${
                                  activeMark === "OD-Approved"
                                    ? "bg-blue-600 text-white font-black shadow-xs"
                                    : "text-gray-500 hover:text-gray-800"
                                }`}
                              >
                                OD
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-slate-50 border-t border-gray-150 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-[10px] text-gray-500 font-semibold font-mono">
                * Cumulative statistics and historical date sheets will automatically compute and balance when you submit.
              </span>
              <button
                type="submit"
                className="px-6 py-3 bg-[#0066b2] hover:bg-blue-750 text-white font-black text-xs rounded uppercase tracking-widest flex items-center gap-2 cursor-pointer transition-all self-stretch sm:self-auto shadow-xs"
              >
                <Save className="w-4 h-4 animate-pulse" />
                <span>Submit Section Registry Class sheet</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================================================== */}
      // TEACHER PORTLET: INDIVIDUAL STUDENT CORRECTION & LOG EDIT MODE
      {/* ======================================================== */}
      {isTeacher && teacherTab === "adjuster" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT PANEL: Student Selector Search list (4 cols) */}
          <div className="lg:col-span-4 bg-white border border-[#d2d0ce] rounded-xl p-4 space-y-4 shadow-2xs">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest font-sans flex items-center gap-1.5 border-b border-gray-150 pb-2">
              <Search className="w-4 h-4 text-blue-600" />
              <span>Lookup Student Rec</span>
            </h4>

            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Type USN or Student Name..."
                value={adjusterSearch}
                onChange={(e) => setAdjusterSearch(e.target.value)}
                className="pl-8 pr-3 py-2 w-full text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white text-gray-800 font-semibold"
              />
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-gray-100 pr-1">
              {adjusterFilteredStudentRef.length === 0 ? (
                <div className="py-6 text-center text-gray-400 font-bold font-mono text-[10px]">
                  No matching student records found.
                </div>
              ) : (
                adjusterFilteredStudentRef.map(st => {
                  const isSelected = selectedAdjusterStudent?.usn === st.usn;
                  const isLow = st.attendancePct < 75;

                  return (
                    <button
                      key={st.usn}
                      onClick={() => {
                        setSelectedAdjusterStudent(st);
                        setEditingSubjectCode(null);
                      }}
                      className={`w-full p-2.5 text-left rounded-md transition-all block cursor-pointer text-xs ${
                        isSelected
                          ? "bg-blue-50 border border-blue-200 text-slate-900"
                          : "hover:bg-slate-50 border border-transparent text-gray-650"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold uppercase truncate max-w-[150px]">{st.name}</span>
                        <span className={`text-[9px] font-black font-mono border rounded px-1 ${isLow ? "bg-rose-50 text-rose-600 border-rose-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}>
                          {st.attendancePct.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[9.5px] text-gray-400 font-bold font-mono mt-0.5">
                        <span>{st.usn} &bull; {st.section}</span>
                        <span>CGPA: {st.cgpa.toFixed(2)}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT PANEL: Individual Student Subject Table & Expanded Action Console (8 cols) */}
          <div className="lg:col-span-8 bg-white border border-[#d2d0ce] rounded-xl shadow-xs overflow-hidden">
            {selectedAdjusterStudent ? (
              <div>
                <div className="p-4 bg-slate-50 border-b border-gray-150 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div>
                    <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest font-mono">
                      Target Audit Trail & Correction Profile
                    </span>
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight mt-0.5">
                      {selectedAdjusterStudent.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[10px]">
                    <span className="bg-slate-800 text-white font-bold px-2 py-1 rounded">
                      USN: {selectedAdjusterStudent.usn}
                    </span>
                    <span className="bg-[#003966] text-white font-bold px-2 py-1 rounded">
                      Section: {selectedAdjusterStudent.section}
                    </span>
                    <span className={`font-black px-2 py-1 rounded text-white ${selectedAdjusterStudent.attendancePct >= 75 ? "bg-emerald-600 animate-pulse" : "bg-rose-600"}`}>
                      Aggregate: {selectedAdjusterStudent.attendancePct.toFixed(2)}%
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-gray-200 text-[#003966] text-[10px] font-black uppercase tracking-wider font-mono">
                        <th className="py-2">Subject Code</th>
                        <th className="py-2">Subject Title</th>
                        <th className="py-2 text-center">Sessions Logged</th>
                        <th className="py-2 text-right">Percentage</th>
                        <th className="py-2 text-center w-36">Audit Console</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-150">
                      {adjusterSubjects.map(sub => {
                        const isEditedThisOne = editingSubjectCode === sub.code;
                        const isUnderThreshold = sub.percentage < 75;

                        return (
                          <React.Fragment key={sub.code}>
                            <tr className={`hover:bg-slate-50/50 ${isEditedThisOne ? "bg-blue-50/20" : ""}`}>
                              <td className="py-3 font-bold font-mono text-gray-850">{sub.code}</td>
                              <td className="py-3 font-bold text-gray-700 uppercase tracking-tight truncate max-w-[170px]">{sub.name}</td>
                              <td className="py-3 text-center font-black text-gray-800">
                                {sub.attended} / {sub.total}
                              </td>
                              <td className="py-3 text-right">
                                <span className={`font-black font-mono text-[11px] ${isUnderThreshold ? "text-amber-600 bg-amber-50 rounded px-1.5 py-0.5 border border-amber-200" : "text-emerald-700"}`}>
                                  {sub.percentage.toFixed(2)}%
                                </span>
                              </td>
                              <td className="py-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleInitiateSubjectEdit(sub)}
                                  className="px-2.5 py-1 text-[10px] bg-slate-100 hover:bg-slate-200 hover:text-slate-950 font-bold uppercase rounded border border-gray-300 text-gray-600 flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
                                >
                                  <Edit2 className="w-3 h-3 text-blue-600" />
                                  <span>Edit Options</span>
                                </button>
                              </td>
                            </tr>

                            {/* COLLAPSED SINGLE COURSE CORRECTION CONSOLE */}
                            {isEditedThisOne && (
                              <tr>
                                <td colSpan={5} className="bg-slate-50/90 p-5 outline outline-gray-200/50 rounded-b border-l-4 border-blue-600">
                                  <div className="space-y-4">
                                    <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                                      <h5 className="text-[10px] font-black text-[#003966] uppercase tracking-wider font-mono flex items-center gap-1">
                                        <Sliders className="w-3.5 h-3.5 text-blue-600" />
                                        <span>Subject Attendance Adjustment Interface ({sub.code})</span>
                                      </h5>
                                      <button
                                        type="button"
                                        onClick={() => setEditingSubjectCode(null)}
                                        className="text-gray-400 hover:text-gray-700 font-extrabold uppercase font-mono text-[10.5px]"
                                      >
                                        ✗ Cancel Console
                                      </button>
                                    </div>

                                    {/* Action Controllers Row: inputs and direct plus/minus */}
                                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                                      {/* Numeric inputs */}
                                      <div className="sm:col-span-5 grid grid-cols-2 gap-3">
                                        <div>
                                          <label className="block text-[8.5px] font-black uppercase text-gray-400 mb-1 font-mono">Pds. Attended</label>
                                          <input
                                            type="number"
                                            value={editingAttended}
                                            onChange={(e) => {
                                              const count = parseInt(e.target.value, 10) || 0;
                                              setEditingAttended(Math.min(editingTotal, Math.max(0, count)));
                                            }}
                                            className="w-full text-xs font-bold text-gray-800 bg-white border border-gray-300 p-2 rounded focus:ring-1 focus:ring-blue-500 font-mono"
                                          />
                                        </div>

                                        <div>
                                          <label className="block text-[8.5px] font-black uppercase text-gray-400 mb-1 font-mono">Pds. Total</label>
                                          <input
                                            type="number"
                                            value={editingTotal}
                                            onChange={(e) => {
                                              const tot = parseInt(e.target.value, 10) || 0;
                                              setEditingTotal(Math.max(0, tot));
                                            }}
                                            className="w-full text-xs font-bold text-gray-800 bg-white border border-gray-300 p-2 rounded focus:ring-1 focus:ring-blue-500 font-mono"
                                          />
                                        </div>
                                      </div>

                                      {/* Rapid tweak +/- indicators */}
                                      <div className="sm:col-span-4 flex items-center gap-1">
                                        <div className="flex-1 flex flex-col items-center">
                                          <span className="text-[7.5px] text-gray-400 font-extrabold font-mono uppercase mb-0.5">Tweak Attended</span>
                                          <div className="flex self-stretch">
                                            <button
                                              type="button"
                                              onClick={() => setEditingAttended(prev => Math.max(0, prev - 1))}
                                              className="flex-1 font-mono font-bold bg-white active:bg-slate-200 border border-gray-300 py-1.5 rounded-l text-gray-600 hover:bg-slate-50 cursor-pointer"
                                            >
                                              -
                                            </button>
                                            <button
                                              type="button"
                                              disabled={editingAttended >= editingTotal}
                                              onClick={() => setEditingAttended(prev => Math.min(editingTotal, prev + 1))}
                                              className="flex-1 font-mono font-bold bg-white active:bg-slate-200 border-l-0 border border-gray-300 py-1.5 rounded-r text-gray-600 hover:bg-slate-50 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                            >
                                              +
                                            </button>
                                          </div>
                                        </div>

                                        <div className="flex-1 flex flex-col items-center">
                                          <span className="text-[7.5px] text-gray-400 font-extrabold font-mono uppercase mb-0.5">Tweak Total</span>
                                          <div className="flex self-stretch">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                const newTot = Math.max(0, editingTotal - 1);
                                                setEditingTotal(newTot);
                                                if (editingAttended > newTot) {
                                                  setEditingAttended(newTot);
                                                }
                                              }}
                                              className="flex-1 font-mono font-bold bg-white active:bg-slate-200 border border-gray-300 py-1.5 rounded-l text-gray-600 hover:bg-slate-50 cursor-pointer"
                                            >
                                              -
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setEditingTotal(prev => prev + 1)}
                                              className="flex-1 font-mono font-bold bg-white active:bg-slate-200 border-l-0 border border-gray-300 py-1.5 rounded-r text-gray-600 hover:bg-slate-50 cursor-pointer"
                                            >
                                              +
                                            </button>
                                          </div>
                                        </div>
                                      </div>

                                      {/* Live Dynamic adjusted preview */}
                                      <div className="sm:col-span-3 bg-[#e8f1f5]/85 border border-[#c8daf0] p-2.5 rounded text-center">
                                        <span className="text-[8.5px] font-black uppercase text-gray-400 tracking-wider font-mono block">Adjusted Percent</span>
                                        <span className="text-sm font-black font-mono text-[#003966] block mt-0.5">
                                          {editingTotal > 0 ? ((editingAttended / editingTotal) * 100).toFixed(2) : "0.00"}%
                                        </span>
                                      </div>
                                    </div>

                                    {/* STATEFUL DATES ADJUSTMENT BOARD */}
                                    <div className="space-y-2 border-t border-gray-200 pt-3.5">
                                      <div className="flex items-center justify-between">
                                        <span className="text-[9px] font-black text-slate-800 uppercase tracking-widest font-mono">
                                          Interactive Lecture session logger
                                        </span>
                                        <span className="text-[8.5px] text-gray-400 font-extrabold uppercase font-mono">
                                          * Click any session to circle status Present ➔ Absent ➔ OD 📈
                                        </span>
                                      </div>

                                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-1.5 text-[8.5px] max-h-36 overflow-y-auto pr-1">
                                        {editingDates.map((session, sIdx) => {
                                          let btnTheme = "bg-green-50 text-green-700 border-green-200";
                                          if (session.status === "Absent") {
                                            btnTheme = "bg-red-50 text-red-700 border-red-200";
                                          } else if (session.status === "OD-Approved") {
                                            btnTheme = "bg-blue-50 text-blue-750 border-blue-200";
                                          }

                                          return (
                                            <button
                                              key={sIdx}
                                              type="button"
                                              onClick={() => handleToggleSessionLogStatus(sIdx)}
                                              className={`p-1.5 rounded border text-left flex flex-col justify-between font-semibold transition-all hover:scale-[1.02] cursor-pointer ${btnTheme}`}
                                            >
                                              <div className="flex items-center justify-between text-[7px] font-mono opacity-80 uppercase font-black w-full">
                                                <span>Lec #{editingTotal - sIdx}</span>
                                                <span>{session.day}</span>
                                              </div>
                                              <div className="text-[9.5px] font-black text-slate-800 my-0.5 font-mono">{session.date}</div>
                                              <div className="text-[7.5px] font-black uppercase tracking-wider font-mono">
                                                ● {session.status.split("-")[0]}
                                              </div>
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>

                                    {/* Action row */}
                                    <div className="flex items-center gap-2 justify-end border-t border-gray-200 pt-3">
                                      <button
                                        type="button"
                                        onClick={() => setEditingSubjectCode(null)}
                                        className="px-4 py-2 bg-white text-gray-500 font-bold border rounded uppercase font-mono text-[9.5px] cursor-pointer hover:bg-gray-100"
                                      >
                                        Cancel
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleSaveIndividualAdjustments(sub.code)}
                                        className="px-4 py-2 bg-[#0066b2] hover:bg-blue-750 text-white font-black rounded uppercase font-mono text-[9.5px] cursor-pointer flex items-center gap-1.5"
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                        <span>Apply and Save Corrections</span>
                                      </button>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-gray-400 font-black uppercase font-mono">
                Searching and loading records...
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      // TEACHER PORTLET: SECTION ANALYTICS PORTAL
      {/* ======================================================== */}
      {isTeacher && teacherTab === "analytics" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-3xs">
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest font-mono">Avg Attendance (Sec-A)</span>
              <span className="text-2xl font-black block text-slate-800 mt-1 font-mono">
                {(studentPool.filter(s => s.section === "Sec-A").reduce((sum, s) => sum + s.attendancePct, 0) / 50).toFixed(2)}%
              </span>
              <p className="text-[9px] text-gray-400 font-semibold font-mono mt-2">Section cumulative ledger score</p>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-3xs">
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest font-mono">Avg Attendance (Sec-B)</span>
              <span className="text-2xl font-black block text-slate-800 mt-1 font-mono">
                {(studentPool.filter(s => s.section === "Sec-B").reduce((sum, s) => sum + s.attendancePct, 0) / 50).toFixed(2)}%
              </span>
              <p className="text-[9px] text-gray-400 font-semibold font-mono mt-2">Section cumulative ledger score</p>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-3xs">
              <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest font-mono">Defaulters watchlist (&lt;75%)</span>
              <span className="text-2xl font-black block text-amber-600 mt-1 font-mono animate-pulse">
                {studentPool.filter(s => s.attendancePct < 75).length} / 100
              </span>
              <p className="text-[9px] text-gray-400 font-semibold font-mono mt-2">Requires counseling actions</p>
            </div>
          </div>

          <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-gray-150 pb-3 mb-4">
              <div>
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-[#0066b2]" />
                  <span>Interactive Coursewise Registry Performance Bar</span>
                </h4>
                <p className="text-[9.5px] font-mono text-gray-500">Comparing academic course percentage statistics across the current active roll.</p>
              </div>
              <span className="text-[9px] bg-slate-100 border border-gray-300 font-black font-mono text-gray-600 rounded px-2.5 py-1 uppercase">
                Active Term: Sem II (MCA)
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="name" fontSize={9} fontWeight="bold" fontFamily="monospace" stroke="#9ca3af" />
                  <YAxis domain={[0, 100]} fontSize={9} fontWeight="bold" fontFamily="monospace" stroke="#9ca3af" />
                  <RechartsTooltip contentStyle={{ fontSize: 10, fontFamily: "sans-serif", fontWeight: "bold" }} />
                  <RechartsLegend wrapperStyle={{ fontSize: 9, fontWeight: "bold", paddingTop: 10 }} />
                  <ReferenceLine y={75} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 'Passing Threshold (75%)', fill: '#f59e0b', fontSize: 8, position: 'top', fontWeight: 'bold' }} />
                  <Bar dataKey="Attendance Pct" fill="#0066b2" radius={[4, 4, 0, 0]} />
                </RechartsBarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      // STUDENT PORTAL VIEW (PRESERVED & ENHANCED WITH RECHARTS)
      {/* ======================================================== */}
      {!isTeacher && (
        <div id="student-attendance-view" className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4.5 rounded-lg border border-gray-150 shadow-3xs flex flex-col justify-between">
              <div>
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block font-mono">
                  Cumulative lectures
                </span>
                <span className="text-2xl font-black text-gray-800 block mt-1 font-mono">
                  {totalAttended}/{totalClasses}
                </span>
              </div>
              <p className="text-[9.5px] text-gray-400 font-semibold font-mono mt-2">
                Aggregate periods logged across all labs and lectures
              </p>
            </div>

            <div className="bg-white p-4.5 rounded-lg border border-gray-150 shadow-3xs flex flex-col justify-between">
              <div>
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block font-mono">
                  Global Attendance
                </span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className={`text-2xl font-black font-mono ${aggregatePct >= 75 ? "text-green-600 animate-pulse" : "text-amber-600"}`}>
                    {aggregatePct.toFixed(2)}%
                  </span>
                  <span className="text-[9px] text-gray-400 font-bold font-mono">overall</span>
                </div>
              </div>
              <div className="mt-2">
                {aggregatePct >= 75 ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[8px] font-black bg-emerald-50 text-emerald-700 uppercase border border-emerald-250 font-mono">
                    ✓ Academic Standard Met
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[8px] font-black bg-amber-50 text-amber-750 uppercase border border-amber-250 animate-pulse font-mono">
                    ⚠ Defaulter Watchlist
                  </span>
                )}
              </div>
            </div>

            <div className="bg-white p-4.5 rounded-lg border border-gray-150 shadow-3xs flex flex-col justify-between">
              <div>
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block font-mono">
                  Passing Standard Status
                </span>
                <span className="text-2xl font-black text-gray-800 block mt-1 font-mono">
                  {BASE_SUBJECTS.length - coursesBelowThreshold}/{BASE_SUBJECTS.length}
                </span>
              </div>
              <p className="text-[9.5px] text-gray-400 font-semibold font-mono mt-2">
                Courses passing the minimum 75.00% benchmark
              </p>
            </div>

            <div className="bg-white p-4.5 rounded-lg border border-gray-150 shadow-3xs flex flex-col justify-between">
              <div>
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block font-mono">
                  Required Threshold
                </span>
                <span className="text-2xl font-black text-blue-600 block mt-1 font-mono">
                  75.00%
                </span>
              </div>
              <p className="text-[9.5px] text-gray-400 font-semibold font-mono mt-2">
                Collegiate criteria for examination permits
              </p>
            </div>
          </div>

          {/* Interactive Recharts course-by-course overview */}
          <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-gray-150 pb-3 mb-4">
              <div>
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-[#0066b2]" />
                  <span>Recharts Core Course Breakdown comparer</span>
                </h4>
                <p className="text-[9.5px] font-mono text-gray-500">Checking current performance logs against the 75% baseline in real-time.</p>
              </div>
              <span className="text-[9px] bg-slate-50 border border-gray-300 font-semibold font-mono text-gray-600 rounded px-2.5 py-1">
                Section: Sec-B
              </span>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="name" fontSize={8} fontWeight="bold" fontFamily="monospace" stroke="#9ca3af" />
                  <YAxis domain={[0, 100]} fontSize={8} fontWeight="bold" fontFamily="monospace" stroke="#9ca3af" />
                  <RechartsTooltip contentStyle={{ fontSize: 9, fontFamily: "sans-serif", fontWeight: "bold" }} />
                  <RechartsLegend wrapperStyle={{ fontSize: 8, fontWeight: "bold", paddingTop: 5 }} />
                  <ReferenceLine y={75} stroke="#f59e0b" strokeDasharray="3 3" />
                  <Bar dataKey="Attendance Pct" fill="#0066b2" radius={[4, 4, 0, 0]} />
                </RechartsBarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ======================================================== */}
          {/* NEW: VISUAL COURSE CARD SELECTOR & DETAILS INSPECTOR    */}
          {/* ======================================================== */}
          <div className="bg-slate-50 border border-gray-200 rounded-2xl p-5 space-y-6">
            <div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-blue-650" />
                <span>Interactive Subject Attendance Navigator</span>
              </h3>
              <p className="text-[11px] text-gray-550 font-semibold leading-normal mt-0.5">
                All of your registered semester subjects are displayed below. Click on any subject card to inspect its full dates registry and real-time buffer warnings.
              </p>
            </div>

            {/* Quick-select Card Carousel/Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-3">
              {subjects.map((sub) => {
                const isSelected = expandedCourseCode === sub.code;
                const isLow = sub.percentage < 75;

                return (
                  <button
                    key={sub.code}
                    type="button"
                    onClick={() => setExpandedCourseCode(sub.code)}
                    className={`p-3.5 rounded-xl border text-left transition-all relative flex flex-col justify-between h-28 cursor-pointer group ${
                      isSelected
                        ? "bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-400 ring-offset-2"
                        : "bg-white hover:bg-slate-50 border-gray-200 hover:border-gray-350 text-slate-750 shadow-2xs"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className={`font-mono font-black text-[10px] tracking-wider uppercase ${isSelected ? "text-blue-100" : "text-gray-400"}`}>
                          {sub.code}
                        </span>
                        <span className={`w-2 h-2 rounded-full ${isLow ? "bg-amber-500 animate-pulse" : "bg-emerald-500"}`} />
                      </div>
                      <p className={`text-[10px] font-black line-clamp-2 mt-1 leading-snug ${isSelected ? "text-white" : "text-slate-800"}`} title={sub.name}>
                        {sub.name}
                      </p>
                    </div>

                    <div className="mt-2 pt-2 border-t border-dashed border-gray-200/20 flex items-end justify-between">
                      <span className={`text-[11px] font-mono font-black ${isSelected ? "text-amber-300" : isLow ? "text-amber-600" : "text-emerald-600"}`}>
                        {sub.percentage.toFixed(1)}%
                      </span>
                      <span className={`text-[9px] font-semibold font-mono ${isSelected ? "text-blue-100" : "text-gray-400"}`}>
                        {sub.attended}/{sub.total} L
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Focused Subject detailed Inspector Container */}
            {(() => {
              const selectedSub = subjects.find(s => s.code === (expandedCourseCode || "MMC203")) || subjects[0];
              if (!selectedSub) return null;

              const recommendation = getAttendanceRecommendation(selectedSub.attended, selectedSub.total);
              const sessions = getOrGenerateClassDates(loggedInUsn, selectedSub.code, selectedSub.attended, selectedSub.total);

              return (
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs animate-in fade-in duration-200">
                  {/* Inspector Header */}
                  <div className="bg-slate-900 text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black bg-blue-600 text-white px-2 py-0.5 rounded text-[10px] tracking-widest">
                          {selectedSub.code}
                        </span>
                        <h4 className="text-xs font-black uppercase tracking-tight text-white">
                          {selectedSub.name}
                        </h4>
                      </div>
                      <p className="text-[10px] text-gray-450 font-semibold">
                        Instructor: <strong className="text-gray-250">{selectedSub.faculty}</strong> &bull; Department of Computer Applications
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right sm:text-right">
                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Attendance Status</p>
                        <p className={`text-xs font-black font-mono ${selectedSub.percentage >= 75 ? "text-emerald-400" : "text-amber-400"}`}>
                          {selectedSub.percentage >= 75 ? "✓ ELIGIBLE FOR EXAMS" : "⚠ SHORTAGE IN ATTENDANCE"}
                        </p>
                      </div>
                      <div className={`px-4 py-2 rounded-lg font-mono text-center flex flex-col justify-center ${
                        selectedSub.percentage >= 75 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      }`}>
                        <span className="text-sm font-black leading-none">{selectedSub.percentage.toFixed(2)}%</span>
                        <span className="text-[8px] font-semibold mt-0.5">SCORE</span>
                      </div>
                    </div>
                  </div>

                  {/* Inspector Body Details */}
                  <div className="p-5 space-y-5 bg-slate-50/50">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                      {/* Left: Quick Performance Summary & Buffer Warning */}
                      <div className="md:col-span-5 space-y-4">
                        <div className="bg-white p-4 rounded-xl border border-gray-150 space-y-3">
                          <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider font-mono block">
                            Lecture Attendance Progress
                          </span>
                          <div className="flex items-baseline gap-1">
                            <span className="text-xl font-black font-mono text-slate-800">{selectedSub.attended}</span>
                            <span className="text-xs text-gray-400 font-semibold font-mono">attended out of</span>
                            <span className="text-xl font-black font-mono text-slate-800">{selectedSub.total}</span>
                            <span className="text-xs text-gray-400 font-semibold font-mono">periods logged</span>
                          </div>

                          {/* Interactive progress bar */}
                          <div className="space-y-1.5 pt-1">
                            <div className="w-full bg-slate-100 rounded-full h-2.5 relative overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  selectedSub.percentage >= 75 ? "bg-emerald-500" : "bg-amber-500"
                                }`}
                                style={{ width: `${selectedSub.percentage}%` }}
                              />
                              <div className="absolute top-0 bottom-0 left-[75%] w-0.5 bg-red-500/80" title="Passing Limit: 75%" />
                            </div>
                            <div className="flex justify-between text-[8.5px] font-mono font-black uppercase text-gray-400">
                              <span>0%</span>
                              <span className="text-red-500 font-bold">75% Target limit</span>
                              <span>100%</span>
                            </div>
                          </div>
                        </div>

                        {/* Recommendation Buffer Box */}
                        <div className={`p-4 rounded-xl border ${recommendation.style} transition-all`}>
                          <div className="flex items-start gap-2.5">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <div>
                              <span className="text-[9.5px] font-black uppercase tracking-wider block mb-0.5 font-mono">
                                Academic Registry Counseling Advisory
                              </span>
                              <p className="text-[11px] leading-relaxed font-semibold">
                                {recommendation.text}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right: Chronological Session Registry Sheet */}
                      <div className="md:col-span-7 space-y-2.5">
                        <div className="flex items-center justify-between border-b border-gray-200 pb-1.5">
                          <span className="text-[10px] font-black text-blue-900 uppercase tracking-wider font-mono flex items-center gap-1">
                            <CalendarDays className="w-4 h-4 text-blue-600" />
                            <span>Detailed Lecture Session Registry Trails &bull; {selectedSub.code}</span>
                          </span>
                          <span className="text-[9px] text-gray-500 font-black uppercase font-mono">
                            Logs: {selectedSub.attended} Present &bull; {selectedSub.total - selectedSub.attended} Absent
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[9.5px] max-h-[170px] overflow-y-auto pr-1">
                          {sessions.map((session, sIdx) => {
                            let statusStyle = "bg-green-50 text-green-700 border-green-200";
                            let dotStyle = "bg-green-500";

                            if (session.status === "Absent") {
                              statusStyle = "bg-rose-50 text-rose-700 border-rose-150";
                              dotStyle = "bg-rose-500";
                            } else if (session.status === "OD-Approved") {
                              statusStyle = "bg-blue-50 text-blue-700 border-blue-200";
                              dotStyle = "bg-blue-500";
                            }

                            return (
                              <div key={sIdx} className={`p-2 rounded-lg border flex flex-col justify-between font-semibold shadow-3xs ${statusStyle}`}>
                                <div className="flex items-center justify-between text-[7.5px] opacity-75 font-black uppercase font-mono mb-0.5">
                                  <span>Lec #{selectedSub.total - sIdx}</span>
                                  <span>{session.day}</span>
                                </div>
                                <div className="text-[10px] font-black text-slate-800 my-0.5 font-mono">{session.date}</div>
                                <div className="flex items-center gap-1 text-[8px] uppercase font-black font-mono tracking-tight mt-1">
                                  <span className={`w-1.5 h-1.5 rounded-full ${dotStyle}`} />
                                  <span>{session.status.split("-")[0]}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Search Table filtering bar */}
          <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-3xs flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by Course Code, Name, or Faculty..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 w-full text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white text-gray-800 font-semibold"
              />
            </div>

            <div className="flex gap-2 w-full md:w-auto font-mono text-[10px] font-black">
              <button
                onClick={() => setStatusFilter("all")}
                className={`flex-1 sm:flex-initial px-3 py-2 rounded text-center cursor-pointer uppercase ${
                  statusFilter === "all"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-105 hover:bg-gray-200 text-gray-600"
                }`}
              >
                All Subjects
              </button>
              <button
                onClick={() => setStatusFilter("low")}
                className={`flex-1 sm:flex-initial px-3 py-2 rounded text-center cursor-pointer uppercase flex items-center justify-center gap-1.5 ${
                  statusFilter === "low"
                    ? "bg-amber-600 text-white"
                    : "bg-gray-105 hover:bg-gray-200 text-gray-600"
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" /> Below 75%
              </button>
              <button
                onClick={() => setStatusFilter("clear")}
                className={`flex-1 sm:flex-initial px-3 py-2 rounded text-center cursor-pointer uppercase ${
                  statusFilter === "clear"
                    ? "bg-green-600 text-white"
                    : "bg-gray-105 hover:bg-gray-200 text-gray-600"
                }`}
              >
                On Track
              </button>
            </div>
          </div>

          {/* Interactive Subject list table */}
          <div className="bg-white rounded-lg border border-gray-150 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f0f5fa] border-b border-gray-200 text-[#003966] text-[10.5px] font-black uppercase tracking-wider font-mono">
                    <th className="py-3 px-4 w-12 text-center">SR</th>
                    <th className="py-3 px-4">Course Code</th>
                    <th className="py-3 px-4">Subject Title</th>
                    <th className="py-3 px-4">Faculty Name</th>
                    <th className="py-3 px-4 text-center">Periods Attended</th>
                    <th className="py-3 px-4 text-right">Percentage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-xs text-gray-700">
                  {filteredSubjects.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-gray-400 font-extrabold font-mono uppercase tracking-wider text-[10px]">
                        No matching subject modules found.
                      </td>
                    </tr>
                  ) : (
                    filteredSubjects.map((sub) => {
                      const isLow = sub.percentage < 75;
                      const isSelected = expandedCourseCode === sub.code;

                      return (
                        <tr 
                          key={sub.code} 
                          onClick={() => setExpandedCourseCode(sub.code)}
                          className={`hover:bg-blue-50/15 cursor-pointer transition-all ${isLow ? "bg-amber-50/20" : ""} ${isSelected ? "bg-blue-50/10 font-bold border-l-4 border-blue-600" : ""}`}
                        >
                          <td className="py-3 px-4 text-center font-bold text-gray-400">{sub.srNo}</td>
                          <td className="py-3 px-4 font-black font-mono tracking-wider text-gray-800">{sub.code}</td>
                          <td className="py-3 px-4 font-bold text-gray-700 uppercase tracking-tight">{sub.name}</td>
                          <td className="py-3 px-4 text-gray-500 font-semibold">{sub.faculty}</td>
                          <td className="py-3 px-4 text-center">
                            <span className={`font-extrabold px-3 py-1.5 rounded-full text-[11px] inline-flex items-center gap-1.5 ${
                              isSelected ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-600 border border-blue-100"
                            }`}>
                              <span>{sub.attended} / {sub.total}</span>
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className={`font-black font-mono text-[11px] ${isLow ? "text-amber-600 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5" : "text-green-600"}`}>
                              {sub.percentage.toFixed(2)}%
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-50 border-t border-gray-200 font-black text-[#003966] text-xs">
                    <td colSpan={4} className="py-4 px-4 text-right font-extrabold uppercase font-mono">
                      Total Course Aggregation Metrics
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="bg-[#003966] text-white font-mono px-3 py-1 rounded text-xs leading-none">
                        {totalAttended} / {totalClasses}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <span className={`text-sm font-black font-mono ${aggregatePct >= 75 ? "text-green-700" : "text-amber-700 font-extrabold"}`}>
                        {aggregatePct.toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic help section footer */}
      <div className="bg-blue-50/50 p-4 border border-blue-150 rounded-xl flex gap-3.5 items-start">
        <Sparkles className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5 animate-pulse" />
        <div className="text-xs text-blue-900 leading-relaxed font-semibold">
          <p className="font-black uppercase tracking-wider mb-1 font-sans">
            Authentication Level Endorsement
          </p>
          {isTeacher ? (
            <p>
              Advisory Role Enabled: You can fill new daily roll sheets on behalf of faculty or choose the <strong className="text-blue-750">Modify & Edit Roll</strong> tab to alter individual student attendance. All modifications will write back into local storage to update dashboards in real-time.
            </p>
          ) : (
            <p>
              Student Role Enabled: If you find incorrect session records, please do not attempt to change counts. Tap the <strong className="text-blue-700 font-extrabold">Show Dates</strong> badge inside any course profile row to retrieve accurate academic logged dates, and present valid OD vouchers to Dr. Anish Sharma.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
