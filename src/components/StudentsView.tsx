/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Search, 
  GraduationCap, 
  Filter, 
  Download, 
  UserCheck, 
  Award, 
  Mail, 
  Phone, 
  BookOpen, 
  AlertCircle, 
  FileText, 
  X, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight, 
  BarChart3, 
  LineChart, 
  Users, 
  TrendingUp, 
  Sparkles 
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
  LineChart as RechartsLineChart,
  Line,
  ReferenceLine
} from "recharts";

export interface IatSubjectMarks {
  subject: string;
  code: string;
  marks: number; // out of 50
}

export interface StudentIatData {
  iat1: IatSubjectMarks[];
  iat2: IatSubjectMarks[];
  iat3: IatSubjectMarks[];
  iat1Pct: number;
  iat2Pct: number;
  iat3Pct: number;
  overallPct: number;
}

export interface StudentRecord {
  usn: string;
  name: string;
  email: string;
  phone: string;
  degree: string;
  degreeCgpa: number;
  section: string;
  cgpa: number;
  tenthPct: number;
  twelfthPct: number;
  attendancePct: number;
  status: "Safe" | "Below Benchmark";
  iat?: StudentIatData;
}

/**
 * Computes deterministic but completely distinct IAT marks for every student.
 * High-performing students (like Prabhu) score excellent marks (42-49/50).
 * Other students' scores have realistic variations, including failing/under-performance (< 20/50)
 * to fulfill the tutor/advisor counseling alerts.
 */
export function getIatDataForStudent(seed: number, isPrabhu: boolean): StudentIatData {
  const subjects = [
    { name: "Data Structures (DS)", code: "DS" },
    { name: "Machine Learning (ML)", code: "ML" },
    { name: "Advanced Java", code: "A-JAVA" },
    { name: "Software Engineering (SE)", code: "SE" },
    { name: "Web Technologies (web)", code: "WEB" }
  ];

  const getMark = (iatNum: number, subIdx: number) => {
    if (isPrabhu) {
      // Prabhu Kumar B V scores exceptionally high: 43 - 49 marks range
      return 43 + ((seed * 3 + iatNum * 11 + subIdx * 5) % 8);
    }
    
    // Deterministic ranges based on seed categories:
    // Approximately 17% of students (seed % 6 === 0) will have weak performances with critical alerts.
    const isWeak = seed % 6 === 0;
    const isMid = seed % 3 === 0;

    if (isWeak) {
      // Weak performer: scores 12 to 26 out of 50. Often falls below the 20 benchmark.
      return 12 + ((seed * 7 + iatNum * 13 + subIdx * 19) % 15);
    } else if (isMid) {
      // Mid performer: scores 21 to 38 out of 50.
      return 21 + ((seed * 7 + iatNum * 13 + subIdx * 19) % 17);
    } else {
      // High performer: scores 34 to 49 out of 50.
      return 33 + ((seed * 7 + iatNum * 13 + subIdx * 19) % 17);
    }
  };

  const iat1 = subjects.map((sub, idx) => ({
    subject: sub.name,
    code: sub.code,
    marks: getMark(1, idx)
  }));

  const iat2 = subjects.map((sub, idx) => ({
    subject: sub.name,
    code: sub.code,
    marks: getMark(2, idx)
  }));

  const iat3 = subjects.map((sub, idx) => ({
    subject: sub.name,
    code: sub.code,
    marks: getMark(3, idx)
  }));

  const iat1Sum = iat1.reduce((sum, item) => sum + item.marks, 0);
  const iat2Sum = iat2.reduce((sum, item) => sum + item.marks, 0);
  const iat3Sum = iat3.reduce((sum, item) => sum + item.marks, 0);

  const iat1Pct = parseFloat(((iat1Sum / 250) * 100).toFixed(1));
  const iat2Pct = parseFloat(((iat2Sum / 250) * 100).toFixed(1));
  const iat3Pct = parseFloat(((iat3Sum / 250) * 100).toFixed(1));
  const overallPct = parseFloat(((iat1Pct + iat2Pct + iat3Pct) / 3).toFixed(1));

  return {
    iat1,
    iat2,
    iat3,
    iat1Pct,
    iat2Pct,
    iat3Pct,
    overallPct
  };
}

/// Generates 100 realistic student records deterministically, sorted alphabetically by name
export function get100Students(): StudentRecord[] {
  const saved = localStorage.getItem("portal_student_records");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      // Auto-migrate: Verify if PRABHU KUMAR B V is present and has the correct USN 1CR25MC073
      const prabhu = parsed.find((s: any) => s.name === "PRABHU KUMAR B V");
      if (prabhu && prabhu.usn === "1CR25MC073") {
        return parsed;
      }
      // If not correct, clear the stale cache so we regenerate with correct USN mapping below
      localStorage.removeItem("portal_student_records");
    } catch (e) {
      // ignore
    }
  }

  const firstNames = [
    "Abhishek", "Aishwarya", "Alok", "Amit", "Ananya", "Aniket", "Anjali", "Arjun", "Deepak", "Divya",
    "Gaurav", "Harish", "Ishaan", "Karan", "Kavya", "Manish", "Meera", "Manoj", "Neha", "Nikhil",
    "Pooja", "Pranav", "Priya", "Rahul", "Rohan", "Sandeep", "Sanjay", "Shreya", "Sneha", "Siddharth",
    "Suresh", "Tanvi", "Varun", "Vijay", "Vikram", "Yash", "Aditya", "Amrita", "Bhuvan", "Chaitra"
  ];

  const lastNames = [
    "Sharma", "Verma", "Patil", "Iyer", "Nair", "Joshi", "Kumar", "Singh", "Reddy", "Mehta",
    "Sen", "Roy", "Rao", "Das", "Bose", "Kulkarni", "Deshmukh", "Gupta", "Mishra", "Pandey",
    "Chaudhary", "Shetty", "Pillai", "Menon", "Prasad", "Gowda", "Bhat", "Hegde", "Acharya", "Saxena"
  ];

  interface RawIdentity {
    name: string;
    email: string;
    phone: string;
    seed: number;
    degree: string;
  }

  const rawIdentities: RawIdentity[] = [];
  const degrees = ["BCA", "B.Sc (Comp Science)", "B.Tech (IT)", "B.Com (Computer Science)", "B.Voc (Software Dev)"];

  // Anchor Prabhu Kumar B V as one of the 100 students
  rawIdentities.push({
    name: "PRABHU KUMAR B V",
    email: "prabhukumarbv87@gmail.com",
    phone: "+91-9884523091",
    seed: 73,
    degree: "BCA"
  });

  // Generate 99 more students deterministically
  for (let i = 1; i <= 99; i++) {
    const nameSeed = (i * 17) % firstNames.length;
    const surnameSeed = (i * 23) % lastNames.length;
    const fName = firstNames[nameSeed];
    const lName = lastNames[surnameSeed];
    const name = `${fName} ${lName}`.toUpperCase();
    const deg = degrees[i % degrees.length];

    if (name === "PRABHU KUMAR B V") {
      const altFName = firstNames[(nameSeed + 1) % firstNames.length];
      const altName = `${altFName} ${lName}`.toUpperCase();
      rawIdentities.push({
        name: altName,
        email: `${altFName.toLowerCase()}.${lName.toLowerCase()}${i}@college.edu`,
        phone: `+91-9${((i * 13) % 900000000 + 100000000)}`,
        seed: i,
        degree: deg
      });
    } else {
      rawIdentities.push({
        name,
        email: `${fName.toLowerCase()}.${lName.toLowerCase()}${i}@college.edu`,
        phone: `+91-9${((i * 13) % 900000000 + 100000000)}`,
        seed: i,
        degree: deg
      });
    }
  }

  // Arrange the 100 student identities alphabetically by name
  rawIdentities.sort((a, b) => a.name.localeCompare(b.name));

  const students: StudentRecord[] = [];

  // Find where PRABHU KUMAR B V falls alphabetically to map swap correctly
  const prabhuIdx = rawIdentities.findIndex(r => r.name === "PRABHU KUMAR B V");
  const prabhuSeqUsn = `1CR25MC${String(prabhuIdx + 1).padStart(3, "0")}`;

  // Assign USNs sequentially like 1, 2, 3... 100, and assign section A (first 50) then B (next 50)
  for (let idx = 0; idx < rawIdentities.length; idx++) {
    const idNum = idx + 1; // 1 to 100
    const usnNum = String(idNum).padStart(3, "0");
    const seqUsn = `1CR25MC${usnNum}`;

    let usn = seqUsn;
    const raw = rawIdentities[idx];

    // Align PRABHU KUMAR B V with 1CR25MC073
    if (raw.name === "PRABHU KUMAR B V") {
      usn = "1CR25MC073";
    } else if (seqUsn === "1CR25MC073") {
      // Swap the USN of whoever would have gotten 073 sequentially with Prabhu's sequential position
      usn = prabhuSeqUsn;
    }

    // Section assignment: first 50 students as section A, remaining as section B
    const section = idNum <= 50 ? "Sec-A" : "Sec-B";

    const seed = raw.seed;

    // Deterministic metrics ranges
    const cgpa = raw.name === "PRABHU KUMAR B V" ? 8.85 : parseFloat(((seed * 7) % 35 / 10 + 6.5).toFixed(2));
    const tenthPct = raw.name === "PRABHU KUMAR B V" ? 92.4 : parseFloat(((seed * 11) % 25 + 71.5).toFixed(1));
    const twelfthPct = raw.name === "PRABHU KUMAR B V" ? 89.6 : parseFloat(((seed * 13) % 25 + 70.0).toFixed(1));
    const attendancePct = raw.name === "PRABHU KUMAR B V" ? 76.26 : parseFloat(((seed * 9) % 41 + 58.5).toFixed(2));
    const degreeCgpa = raw.name === "PRABHU KUMAR B V" ? 8.42 : parseFloat(((seed * 3) % 21 / 10 + 7.0).toFixed(2));

    const iatData = getIatDataForStudent(seed, raw.name === "PRABHU KUMAR B V");

    students.push({
      usn,
      name: raw.name,
      email: raw.email,
      phone: raw.phone,
      degree: raw.degree,
      degreeCgpa,
      section,
      cgpa,
      tenthPct,
      twelfthPct,
      attendancePct,
      status: attendancePct >= 75 ? "Safe" : "Below Benchmark",
      iat: iatData
    });
  }

  return students;
}

interface StudentsViewProps {
  role?: "student" | "teacher";
  loggedInEmail?: string;
  mode?: "registry" | "counseling";
}

export default function StudentsView({ role = "student", loggedInEmail = "", mode = "registry" }: StudentsViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [attendanceFilter, setAttendanceFilter] = useState<"all" | "low" | "on-track">("all");
  const [cgpaFilter, setCgpaFilter] = useState<"all" | "outstanding" | "avg">("all");
  const [selectedSection, setSelectedSection] = useState<"all" | "Sec-A" | "Sec-B">("all");
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [highlightedIatTab, setHighlightedIatTab] = useState<"iat1" | "iat2" | "iat3" | null>(null);
  
  // Tab control state: switch between student list, IAT marks register, and dynamic PowerBI dashboard workspace
  const [activeIatTab, setActiveIatTab] = useState<"STUDENTS" | "IAT1" | "IAT2" | "IAT3" | "POWERBI">("STUDENTS");
  
  // PowerBI embedded selector for rendering individual comparative visual graphs
  const [powerBiViewStudentUsn, setPowerBiViewStudentUsn] = useState<string>("1CR25MC074"); // default state

  // State pool holding all edited/unedited students
  const [studentPool, setStudentPool] = useState<StudentRecord[]>(() => get100Students());

  // Interactive Attendance Editor variables
  const [editAttendanceMode, setEditAttendanceMode] = useState(false);
  const [tempAttendance, setTempAttendance] = useState(0);

  // Power BI Individual Student Dashboard Modal State
  const [powerBiStudentDashboard, setPowerBiStudentDashboard] = useState<StudentRecord | null>(null);
  const [powerBiChartTab, setPowerBiChartTab] = useState<"line" | "bar">("line");

  // Auto-sync edit states when selected student shifts
  useEffect(() => {
    if (selectedStudent) {
      setTempAttendance(selectedStudent.attendancePct);
      setEditAttendanceMode(false);
    }
  }, [selectedStudent]);

  // Sync edits dynamically back to local storage
  useEffect(() => {
    localStorage.setItem("portal_student_records", JSON.stringify(studentPool));
  }, [studentPool]);

  // Save modified student attendance
  const handleSaveAttendance = () => {
    const updatedPct = parseFloat(tempAttendance.toFixed(2));
    if (isNaN(updatedPct) || updatedPct < 0 || updatedPct > 100) {
      alert("Please enter a valid attendance percentage between 0 and 100");
      return;
    }
    setStudentPool(prev => prev.map(s => {
      if (s.usn === selectedStudent!.usn) {
        return {
          ...s,
          attendancePct: updatedPct,
          status: updatedPct >= 75 ? "Safe" : "Below Benchmark"
        };
      }
      return s;
    }));
    setSelectedStudent(prev => prev ? {
      ...prev,
      attendancePct: updatedPct,
      status: updatedPct >= 75 ? "Safe" : "Below Benchmark"
    } : null);
    setEditAttendanceMode(false);
  };

  // Retrieve the base list of 100 students
  let allStudents = studentPool;

  // Apply conditional criteria based on roles
  if (role === "student") {
    // Student section: which person has logged in through their email id, only their data should be visible
    const studentMail = loggedInEmail || "prabhukumarbv87@gmail.com";
    allStudents = allStudents.filter(s => s.email.toLowerCase() === studentMail.toLowerCase());
    // Safe fallback if for some reason the array was empty
    if (allStudents.length === 0) {
      allStudents = [studentPool.find(s => s.email === "prabhukumarbv87@gmail.com")!];
    }
  } else {
    // Teacher section: sorted alphabetically
    allStudents = [...allStudents].sort((a, b) => a.name.localeCompare(b.name));
  }

  // Filter students based on UI selections
  const filteredStudents = allStudents.filter((student) => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.usn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAttendance = 
      role === "teacher"
        ? (attendanceFilter === "all" ||
           (attendanceFilter === "low" && (student.iat?.overallPct ?? 0) < 60) ||
           (attendanceFilter === "on-track" && (student.iat?.overallPct ?? 0) >= 80))
        : (attendanceFilter === "all" ||
           (attendanceFilter === "low" && student.attendancePct < 75) ||
           (attendanceFilter === "on-track" && student.attendancePct >= 75));

    const matchesCgpa = 
      cgpaFilter === "all" ||
      (cgpaFilter === "outstanding" && student.cgpa >= 8.5) ||
      (cgpaFilter === "avg" && student.cgpa < 8.5);

    const matchesSection = 
      selectedSection === "all" || student.section === selectedSection;

    return matchesSearch && matchesAttendance && matchesCgpa && matchesSection;
  });

  // Metric aggregates for student registry summary cards
  const totalCount = allStudents.length;
  const defaultersCount = allStudents.filter(s => s.attendancePct < 75).length;
  const highAchieversCount = allStudents.filter(s => s.cgpa >= 8.5).length;
  const avgAttendance = allStudents.reduce((sum, s) => sum + s.attendancePct, 0) / totalCount;

  // Compute PowerBI Class Metrics over all 100 students
  const classOverallIatAvg = (studentPool.reduce((sum, s) => sum + (s.iat?.overallPct ?? 0), 0) / 100).toFixed(1);
  
  // Count how many of the 100 students have any subject mark < 20 in any IAT
  const getCriticalAlertsCount = () => {
    let count = 0;
    const candidates = studentPool;
    candidates.forEach(s => {
      let isLow = false;
      [s.iat?.iat1, s.iat?.iat2, s.iat?.iat3].forEach(iat => {
        iat?.forEach(sub => {
          if (sub.marks < 20) isLow = true;
        });
      });
      if (isLow) count++;
    });
    return count;
  };
  const criticalCounsellingAlerts = getCriticalAlertsCount();

  // Highlight subject-wise failure numbers (under-performance metrics) in all 100 students
  const getSubjectFails = () => {
    const subjects = ["DS", "ML", "A-JAVA", "SE", "WEB"];
    const failsMap: Record<string, number> = { "DS": 0, "ML": 0, "A-JAVA": 0, "SE": 0, "WEB": 0 };
    
    studentPool.forEach(s => {
      [s.iat?.iat1, s.iat?.iat2, s.iat?.iat3].forEach(iat => {
        iat?.forEach(sub => {
          if (sub.marks < 20) {
            failsMap[sub.code] = (failsMap[sub.code] || 0) + 1;
          }
        });
      });
    });
    return failsMap;
  };
  const subjectFails = getSubjectFails();

  // Find selected student for PowerBI comparative view cockpit
  const powerBiStudent = studentPool.find(s => s.usn === powerBiViewStudentUsn) || studentPool[0];

  return (
    <div id="students-directory-root" className="space-y-6">
      
      {/* Stats Summary Banner */}
      <div className={`grid grid-cols-1 md:grid-cols-${(role === "teacher" || mode === "registry") ? "3" : "4"} gap-4`}>
        <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">
              Total Student Registry
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black text-gray-800">
                {allStudents.length}
              </span>
              <span className="text-xs text-gray-400 font-bold">Record(s)</span>
            </div>
          </div>
          <p className="text-[10px] text-gray-500 font-bold mt-2 font-mono uppercase tracking-wider">
            MCA 2025 Cohort Records
          </p>
        </div>

        {mode !== "registry" && (
          <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">
                Advisory Red Alerts
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-black text-rose-600">
                  {criticalCounsellingAlerts}
                </span>
                <span className="text-xs text-rose-500 font-bold">Scores &lt; 20</span>
              </div>
            </div>
            <p className="text-[10px] text-rose-700 font-bold mt-2 uppercase text-[9px] tracking-tight">
              Targeted counseling candidates identified
            </p>
          </div>
        )}

        <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">
              Academic Distinction
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black text-green-600">
                {highAchieversCount}
              </span>
              <span className="text-xs text-green-500 font-bold">&gt;= 8.5 CGPA</span>
            </div>
          </div>
          <p className="text-[10px] text-green-700 font-bold mt-2 uppercase text-[9px] tracking-tight">
            High academic honor students profile
          </p>
        </div>

        {role === "teacher" ? (
          <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">
                Batch Avg IAT Score
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-black text-blue-600">
                  {(allStudents.reduce((sum, s) => sum + (s.iat?.overallPct ?? 0), 0) / allStudents.length).toFixed(1)}%
                </span>
              </div>
            </div>
            <p className="text-[10px] text-blue-500 font-semibold mt-2 uppercase text-[9px] tracking-tight">
              Average across all assessment tests
            </p>
          </div>
        ) : (
          <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">
                Batch Avg Attendance
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-black text-blue-600">
                  {avgAttendance.toFixed(2)}%
                </span>
              </div>
            </div>
            <p className="text-[10px] text-gray-500 font-bold mt-2">
              Satisfactory attendance participate
            </p>
          </div>
        )}
      </div>

      {/* Super Buttons Dashboard Switcher Bar */}
      {mode !== "registry" && (
        <div id="super-buttons-panel" className="bg-gradient-to-r from-slate-50 to-[#f0f5fa] border border-[#0066b2]/15 p-3 rounded-xl shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <button
              id="super-btn-students"
              onClick={() => setActiveIatTab("STUDENTS")}
              className={`px-3 py-2 rounded-lg font-black text-[11px] tracking-wider uppercase flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                activeIatTab === "STUDENTS"
                  ? "bg-[#003966] text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-250 hover:border-gray-300"
              }`}
            >
              <Users className="w-4 h-4" />
              1. Student Registry
            </button>
            
            <button
              id="super-btn-iat1"
              onClick={() => setActiveIatTab("IAT1")}
              className={`px-3 py-2 rounded-lg font-black text-[11px] tracking-wider uppercase flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                activeIatTab === "IAT1"
                  ? "bg-[#0066b2] text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-250 hover:border-gray-300"
              }`}
            >
              <FileText className="w-4 h-4" />
              2. IAT-1 Marks
            </button>

            <button
              id="super-btn-iat2"
              onClick={() => setActiveIatTab("IAT2")}
              className={`px-3 py-2 rounded-lg font-black text-[11px] tracking-wider uppercase flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                activeIatTab === "IAT2"
                  ? "bg-[#4f448c] text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-250 hover:border-gray-300"
              }`}
            >
              <FileText className="w-4 h-4" />
              3. IAT-2 Marks
            </button>

            <button
              id="super-btn-iat3"
              onClick={() => setActiveIatTab("IAT3")}
              className={`px-3 py-2 rounded-lg font-black text-[11px] tracking-wider uppercase flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                activeIatTab === "IAT3"
                  ? "bg-[#b08d57] text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-250 hover:border-gray-300"
              }`}
            >
              <FileText className="w-4 h-4" />
              4. IAT-3 Marks
            </button>

            <button
              id="super-btn-powerbi"
              onClick={() => setActiveIatTab("POWERBI")}
              className={`px-4 py-2 rounded-lg font-black text-[11px] tracking-widest uppercase flex items-center gap-1.5 transition-all cursor-pointer shadow-md bg-gradient-to-r ${
                activeIatTab === "POWERBI"
                  ? "from-[#ff8533] to-[#e65c00] text-white border-none"
                  : "bg-white text-orange-700 hover:bg-orange-50/50 border border-orange-200/50"
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              📊 PowerBI Dashboard
            </button>
          </div>

          <div className="text-[10px] bg-white px-3 py-1.5 border border-gray-150 rounded-lg font-black uppercase text-gray-500 tracking-wider font-mono shadow-xs">
            Interactive Workspace: <span className="font-extrabold text-[#0066b2]">{
              activeIatTab === "STUDENTS" ? "General Directory" : 
              activeIatTab === "POWERBI" ? "Full Cohort Analytics Cockpit" : 
              `Scoresheet - ${activeIatTab}`
            }</span>
          </div>
        </div>
      )}

      {/* Conditionally Rendered Core Workplace Panels */}
      
      {/* -------------------- WORKSPACE 1: STANDARD STUDENTS DIRECTORY LIST -------------------- */}
      {activeIatTab === "STUDENTS" && (
        <div className="space-y-4">
          {/* Control Filters */}
          <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs space-y-3 animate-fade-in">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  id="student-search-input"
                  type="text"
                  placeholder="Search by student name or USN..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-350 rounded-md text-xs font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                />
              </div>

              <div className="flex flex-wrap gap-2 w-full md:w-auto items-center justify-end text-xs font-bold text-gray-600">
                <span className="text-[10px] text-gray-400 uppercase tracking-wider font-black">Quick Filters:</span>
                
                {/* Section selection filter */}
                <select
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value as any)}
                  className="border border-gray-300 rounded py-1.5 px-2 bg-white text-xs text-gray-700 focus:ring-1 focus:ring-blue-500"
                >
                  <option value="all">All Sections</option>
                  <option value="Sec-A">Section A</option>
                  <option value="Sec-B">Section B</option>
                </select>

                {/* Attendance or IAT selection filter */}
                {role === "teacher" ? (
                  <select
                    value={attendanceFilter}
                    onChange={(e) => setAttendanceFilter(e.target.value as any)}
                    className="border border-gray-300 rounded py-1.5 px-2 bg-white text-xs text-gray-700 focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="all">All IAT Scores</option>
                    <option value="low">Underperforming IAT (&lt; 60%)</option>
                    <option value="on-track">Outstanding IAT (&gt;= 80%)</option>
                  </select>
                ) : (
                  <select
                    value={attendanceFilter}
                    onChange={(e) => setAttendanceFilter(e.target.value as any)}
                    className="border border-gray-300 rounded py-1.5 px-2 bg-white text-xs text-gray-700 focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="all">All Attendance Profiles</option>
                    <option value="low">Low Attendance (&lt; 75%)</option>
                    <option value="on-track">Satisfactory (&gt;= 75%)</option>
                  </select>
                )}

                {/* CGPA selection filter */}
                <select
                  value={cgpaFilter}
                  onChange={(e) => setCgpaFilter(e.target.value as any)}
                  className="border border-gray-300 rounded py-1.5 px-2 bg-white text-xs text-gray-700 focus:ring-1 focus:ring-blue-500"
                >
                  <option value="all">All MCA Grades</option>
                  <option value="outstanding">Outstanding CGPA (&gt;= 8.5)</option>
                  <option value="avg">Below 8.5 CGPA</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-lg border border-gray-150 shadow-sm overflow-hidden whitespace-nowrap animate-fade-in">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse table-auto">
                <thead>
                  <tr className="bg-[#f0f5fa] border-b border-gray-200 text-[#003966] text-[11px] font-black uppercase tracking-wider">
                    <th className="py-3 px-4 w-16 text-center">Si No</th>
                    <th className="py-3 px-4 w-40">USN (Reg Code)</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4 w-24">Section</th>
                    {mode !== "counseling" && (
                      <th className="py-3 px-4 text-center w-40">Degree Core GPA</th>
                    )}
                    <th className="py-3 px-4 text-center w-31">MCA CGPA</th>
                    {role === "teacher" ? (
                      <>
                        <th className="py-3 px-3 text-center w-28 bg-blue-50/10 text-blue-950 border-l border-gray-150">IAT-1 Marks</th>
                        <th className="py-3 px-3 text-center w-28 bg-purple-50/10 text-purple-950 border-l border-gray-150">IAT-2 Marks</th>
                        <th className="py-3 px-3 text-center w-28 bg-amber-50/10 text-amber-950 border-l border-gray-150">IAT-3 Marks</th>
                        <th className="py-3 px-4 text-center w-36 bg-blue-50/20 text-blue-900 border-l border-gray-150 font-black">Overall IAT Avg %</th>
                      </>
                    ) : (
                      <>
                        <th className="py-3 px-4 text-center w-36 bg-emerald-50/10 text-emerald-950 border-l border-gray-150">Attendance %</th>
                        {mode !== "registry" && (
                          <th className="py-3 px-4 text-center w-32 bg-blue-50/20 text-blue-900 border-l border-gray-150">IAT Overall Avg %</th>
                        )}
                      </>
                    )}
                    {mode === "counseling" && (
                      <th className="py-3 px-4 text-center w-28 bg-[#f2c811]/10 text-[#003966] border-l border-gray-150">Details</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-xs text-gray-700">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={role === "teacher" ? 10 : (mode === "registry" ? 7 : 8)} className="py-8 text-center text-gray-400 font-bold uppercase tracking-wider">
                        No student profile matches the query criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((stud) => {
                      const isStar = stud.cgpa >= 8.5;
                      const siNo = allStudents.findIndex(s => s.usn === stud.usn) + 1;

                      return (
                        <tr
                          id={`student-row-${stud.usn}`}
                          key={stud.usn}
                          className="hover:bg-blue-50/15 active:bg-blue-100/30 transition-colors cursor-pointer select-none"
                          onClick={() => setSelectedStudent(stud)}
                          title="Click of row to view detailed report card"
                        >
                          {/* Si No */}
                          <td className="py-3 px-4 text-center font-bold text-gray-500 font-mono">
                            {siNo}
                          </td>

                          {/* USN code */}
                          <td className="py-3 px-4 font-black text-gray-850 tracking-wider font-mono">
                            {stud.usn}
                          </td>

                          {/* Name Card */}
                          <td className="py-3 px-4">
                            <div className="flex flex-col">
                              <span className="font-extrabold text-gray-850 flex items-center gap-1.5">
                                {stud.name}
                                {isStar && (
                                  <Award className="w-3.5 h-3.5 text-amber-500" title="Distinction Merit Profile" />
                                )}
                              </span>
                              <span className="text-[10px] text-gray-400 font-bold">
                                {stud.email}
                              </span>
                            </div>
                          </td>

                          {/* Section */}
                          <td className="py-3 px-4 text-gray-500 font-extrabold">
                            {stud.section}
                          </td>

                          {/* Degree CGPA */}
                          {mode !== "counseling" && (
                            <td className="py-3 px-4 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <span className="text-gray-500 font-semibold italic text-[11px]">
                                  {stud.degree}
                                </span>
                                <span className="px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-gray-50 text-gray-600 border border-gray-150">
                                  {stud.degreeCgpa.toFixed(2)}
                                </span>
                              </div>
                            </td>
                          )}

                          {/* MCA CGPA Score */}
                          <td className="py-3 px-4 text-center">
                            <span className={`px-2 py-0.5 rounded text-[11px] font-black font-mono ${isStar ? "bg-green-50 text-green-700 border border-green-150" : "bg-gray-50 text-gray-700 border border-gray-150"}`}>
                               {stud.cgpa.toFixed(2)}
                             </span>
                          </td>

                          {/* Semester Attendance % / IAT Marks Columns */}
                          {role === "teacher" ? (
                            <>
                              <td 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setHighlightedIatTab("iat1");
                                  setSelectedStudent(stud);
                                }}
                                title="Click to view IAT-1 subject-wise marks details"
                                className="py-3 px-3 text-center bg-blue-50/5 hover:bg-blue-100/50 border-l border-gray-100 font-bold text-blue-700 font-mono text-[11px] cursor-pointer transition-all hover:scale-[1.02]"
                              >
                                <span className="hover:underline">
                                  {stud.iat ? stud.iat.iat1.reduce((sum, s) => sum + s.marks, 0) : 0}
                                </span>
                                <span className="text-[10px] text-gray-400 font-normal"> /250</span>
                              </td>
                              <td 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setHighlightedIatTab("iat2");
                                  setSelectedStudent(stud);
                                }}
                                title="Click to view IAT-2 subject-wise marks details"
                                className="py-3 px-3 text-center bg-purple-50/5 hover:bg-purple-100/50 border-l border-gray-100 font-bold text-purple-700 font-mono text-[11px] cursor-pointer transition-all hover:scale-[1.02]"
                              >
                                <span className="hover:underline">
                                  {stud.iat ? stud.iat.iat2.reduce((sum, s) => sum + s.marks, 0) : 0}
                                </span>
                                <span className="text-[10px] text-gray-400 font-normal"> /250</span>
                              </td>
                              <td 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setHighlightedIatTab("iat3");
                                  setSelectedStudent(stud);
                                }}
                                title="Click to view IAT-3 subject-wise marks details"
                                className="py-3 px-3 text-center bg-amber-50/5 hover:bg-amber-100/50 border-l border-gray-100 font-bold text-amber-700 font-mono text-[11px] cursor-pointer transition-all hover:scale-[1.02]"
                              >
                                <span className="hover:underline">
                                  {stud.iat ? stud.iat.iat3.reduce((sum, s) => sum + s.marks, 0) : 0}
                                </span>
                                <span className="text-[10px] text-gray-400 font-normal"> /250</span>
                              </td>
                              <td 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setHighlightedIatTab(null);
                                  setSelectedStudent(stud);
                                }}
                                title="Click to view overall average marks details"
                                className="py-3 px-4 text-center bg-blue-50/10 hover:bg-blue-100/40 border-l border-gray-100 font-black text-blue-850 font-mono text-[12px] cursor-pointer transition-all hover:scale-[1.02]"
                              >
                                <span className="inline-block px-2 py-0.5 rounded font-black bg-blue-50 border border-blue-150 hover:bg-blue-100">
                                  {stud.iat?.overallPct}%
                                </span>
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="py-3 px-4 text-center bg-emerald-50/5 border-l border-gray-100 font-bold text-gray-700 font-mono text-[11px]">
                                <span className={`inline-block px-2 py-0.5 rounded font-black ${stud.attendancePct >= 75 ? "text-emerald-700 bg-emerald-50 border border-emerald-150" : "text-rose-700 bg-rose-50 border border-rose-150 font-extrabold animate-pulse"}`}>
                                  {stud.attendancePct.toFixed(2)}%
                                </span>
                              </td>
                              {mode !== "registry" && (
                                <td className="py-3 px-4 text-center bg-blue-50/10 border-l border-gray-100 font-black text-blue-700 font-mono text-[13px]">
                                  {stud.iat?.overallPct}%
                                </td>
                              )}
                            </>
                          )}

                          {/* Details column button for student counseling */}
                          {mode === "counseling" && (
                            <td className="py-3 px-4 text-center border-l border-gray-150">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPowerBiStudentDashboard(stud);
                                }}
                                className="px-3 py-1.5 bg-[#f2c811] hover:bg-[#d9b30c] text-[#003966] font-black text-[10px] tracking-wider uppercase rounded-md shadow-xs transition-all cursor-pointer inline-flex items-center gap-1 active:scale-95 hover:shadow-xs font-mono"
                              >
                                <BarChart3 className="w-3.5 h-3.5 text-[#003966]" />
                                Details
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Table count footprint */}
            <div className="bg-gray-50 p-3 border-t border-gray-150 flex justify-between items-center text-[11px] text-gray-500 font-bold uppercase tracking-wider">
              <span>Displaying {filteredStudents.length} of {allStudents.length} student record(s)</span>
              <span>College code: 1CR (East Point campus MCA dept)</span>
            </div>
          </div>
        </div>
      )}

      {/* -------------------- WORKSPACE 2, 3, 4: DETAILED EXAM SCORE SHEETS (IAT-1, IAT-2, IAT-3) -------------------- */}
      {(activeIatTab === "IAT1" || activeIatTab === "IAT2" || activeIatTab === "IAT3") && (
        <div className="space-y-4 animate-fade-in">
          {/* Section banner */}
          <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                Active Score Ledger: {activeIatTab === "IAT1" ? "First" : activeIatTab === "IAT2" ? "Second" : "Third"} Internal Assessment Test (IAT)
              </h3>
              <p className="text-xs text-gray-500 font-medium mt-1">
                Displaying real-time classroom gradebook out of 50 marks per core subject. Rows displaying pastel red highlight points scoring under of <span className="font-extrabold text-rose-600">20 marks bench guidelines</span>.
              </p>
            </div>
            
            {/* Quick interactive parameters */}
            <div className="flex gap-2">
              <input
                id="scoresheet-local-search"
                type="text"
                placeholder="Quick lookup by USN/Name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-md text-xs font-semibold focus:outline-none bg-slate-50 w-56"
              />
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-150 shadow-sm overflow-hidden whitespace-nowrap">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse table-auto text-xs">
                <thead>
                  <tr className="bg-[#f0f5fa] border-b border-gray-250 text-[#003966] text-[10px] font-black uppercase tracking-wider">
                    <th className="py-3 px-4 w-12 text-center">Si No</th>
                    <th className="py-3 px-4 w-32">USN</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4 w-20">Section</th>
                    <th className="py-3 px-3 text-center w-24">DS (50)</th>
                    <th className="py-3 px-3 text-center w-24">ML (50)</th>
                    <th className="py-3 px-3 text-center w-24">Java (50)</th>
                    <th className="py-3 px-3 text-center w-24">SE (50)</th>
                    <th className="py-3 px-3 text-center w-24">Web (50)</th>
                    <th className="py-3 px-4 text-center w-28 bg-[#f5f8ff] text-blue-900 font-black border-l border-gray-200">Test Pct %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-8 text-center text-gray-400 font-bold uppercase tracking-wider">
                        No student profile matches current criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((stud) => {
                      const siNo = allStudents.findIndex(s => s.usn === stud.usn) + 1;
                      const iatKey = activeIatTab === "IAT1" ? "iat1" : activeIatTab === "IAT2" ? "iat2" : "iat3";
                      const iatPctKey = activeIatTab === "IAT1" ? "iat1Pct" : activeIatTab === "IAT2" ? "iat2Pct" : "iat3Pct";
                      
                      const marksArray = stud.iat?.[iatKey] ?? [];
                      const dsMark = marksArray[0]?.marks ?? 0;
                      const mlMark = marksArray[1]?.marks ?? 0;
                      const javaMark = marksArray[2]?.marks ?? 0;
                      const seMark = marksArray[3]?.marks ?? 0;
                      const webMark = marksArray[4]?.marks ?? 0;
                      const pctScore = stud.iat?.[iatPctKey] ?? 0;

                      // Check if any mark is failing (<20)
                      const hasFails = dsMark < 20 || mlMark < 20 || javaMark < 20 || seMark < 20 || webMark < 20;

                      const renderCellMark = (mScore: number) => {
                        const low = mScore < 20;
                        return (
                          <div className="flex flex-col items-center justify-center">
                            <span className={`font-mono font-bold text-xs ${low ? "text-rose-600 font-black" : "text-gray-700"}`}>
                              {mScore}
                            </span>
                            {low && (
                              <span className="text-[8px] bg-rose-100 text-rose-700 px-1 py-0.5 mt-0.5 rounded-xs font-black uppercase leading-none">
                                Under 20
                              </span>
                            )}
                          </div>
                        );
                      };

                      return (
                        <tr
                          key={stud.usn}
                          onClick={() => setSelectedStudent(stud)}
                          className={`hover:bg-blue-50/10 active:bg-blue-100/20 cursor-pointer transition-colors ${
                            hasFails ? "bg-rose-50/20" : ""
                          }`}
                          title="Click of row to inspect detailing dashboard profile"
                        >
                          <td className="py-2.5 px-4 text-center text-gray-500 font-mono font-bold">{siNo}</td>
                          <td className="py-2.5 px-4 font-mono font-bold text-gray-800">{stud.usn}</td>
                          <td className="py-2.5 px-4">
                            <div className="font-extrabold text-[#003966] uppercase flex items-center gap-1.5">
                              {stud.name}
                              {hasFails && <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" title="Remedial Target Alert" />}
                            </div>
                          </td>
                          <td className="py-2.5 px-4 font-bold text-gray-500">{stud.section}</td>
                          
                          {/* DS */}
                          <td className={`py-2 px-2 text-center border-l border-gray-100 ${dsMark < 20 ? "bg-rose-50/40" : ""}`}>
                            {renderCellMark(dsMark)}
                          </td>
                          
                          {/* ML */}
                          <td className={`py-2 px-2 text-center border-l border-gray-100 ${mlMark < 20 ? "bg-rose-50/40" : ""}`}>
                            {renderCellMark(mlMark)}
                          </td>

                          {/* Java */}
                          <td className={`py-2 px-2 text-center border-l border-gray-100 ${javaMark < 20 ? "bg-rose-50/40" : ""}`}>
                            {renderCellMark(javaMark)}
                          </td>

                          {/* SE */}
                          <td className={`py-2 px-2 text-center border-l border-gray-100 ${seMark < 20 ? "bg-rose-50/40" : ""}`}>
                            {renderCellMark(seMark)}
                          </td>

                          {/* Web */}
                          <td className={`py-2 px-2 text-center border-l border-gray-100 ${webMark < 20 ? "bg-rose-50/40" : ""}`}>
                            {renderCellMark(webMark)}
                          </td>

                          {/* Pct */}
                          <td className="py-2.5 px-4 text-center bg-[#f5f8ff] border-l border-gray-200 font-black text-[#003966] font-mono text-sm">
                            {pctScore.toFixed(1)}%
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="bg-slate-50 p-3 border-t border-gray-150 flex justify-end items-center text-[10px] text-gray-500 font-bold uppercase tracking-wider">
              <span>Class Aggregate Pass Benchmark: &gt;= 20/50 | Total Registrants Evaluated: 100</span>
            </div>
          </div>
        </div>
      )}

      {/* -------------------- WORKSPACE 5: STUNNING POWERBI ANALYTICS COCKPIT -------------------- */}
      {activeIatTab === "POWERBI" && (
        <div className="space-y-6 animate-fade-in whitespace-normal">
          
          {/* Quick Informational Alert */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-l-4 border-orange-500 p-4 rounded-r-lg shadow-xs flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-orange-600 mt-0.5 shrink-0 animate-bounce" />
            <div>
              <h4 className="text-xs font-black text-orange-800 uppercase tracking-wider">PowerBI Interactive Advisory Cockpit (Offline Loaded)</h4>
              <p className="text-xs text-orange-700 font-medium mt-1">
                Tutor-Advisor dashboard comparing interactive parameters. Locate courses aggregate patterns, detect student qualification curves, inspect red flags and isolate students with low evaluations score of <strong>less than 20 for 50 in each subject</strong>.
              </p>
            </div>
          </div>

          {/* High-Level Corporate KPI Blocks */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-orange-200/60 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block font-mono">Cohort Mean Avg %</span>
                <span className="text-3xl font-black text-orange-600 block mt-1 font-mono">{classOverallIatAvg}%</span>
              </div>
              <p className="text-[10px] text-gray-400 font-bold mt-2">Overall class standard aggregates</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#0066b2]/15 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block font-mono">Failing Red Flags</span>
                <span className="text-3xl font-black text-[#0066b2] block mt-1 font-mono">{criticalCounsellingAlerts}</span>
              </div>
              <p className="text-[10px] text-rose-600 font-extrabold mt-2 uppercase tracking-wide flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                Score &lt; 20 in any test
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block font-mono">Elite Scorers (&gt;80)</span>
                <span className="text-3xl font-black text-emerald-600 block mt-1 font-mono">
                  {studentPool.filter(s => (s.iat?.overallPct ?? 0) >= 80).length}
                </span>
              </div>
              <p className="text-[10px] text-emerald-600 font-extrabold mt-2 uppercase tracking-wide">Excellent Placement Targets</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block font-mono">Total Course Modules</span>
                <span className="text-3xl font-black text-[#4f448c] block mt-1 font-mono">5 Core</span>
              </div>
              <p className="text-[10px] text-gray-400 font-bold mt-2">DS, ML, Java, SE, Web</p>
            </div>
          </div>

          {/* Core Analytics Blocks: Left Heatmap Graph, Right Dynamic Student Profile comparison Selector */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left Box: Underperformance Subject Alert Heatmap */}
            <div className="bg-white p-5 rounded-xl border border-gray-150 shadow-xs space-y-4">
              <div>
                <h4 className="text-xs font-black text-gray-800 uppercase tracking-wider flex items-center gap-2">
                  <AlertTriangle className="w-4.5 h-4.5 text-rose-500" />
                  Subject Defaulters Alert Rate (Failing &lt; 20/50 counts)
                </h4>
                <p className="text-[11px] text-gray-500 font-semibold mt-1">
                  How many students scored below 20 for 50 in each subject across all IAT records?
                </p>
              </div>

              {/* Graphical Custom Bars for PowerBI */}
              <div className="space-y-4 pt-2">
                {[
                  { name: "Machine Learning (ML)", code: "ML", count: subjectFails.ML, color: "bg-rose-500", rawName: "Machine Learning (ML)" },
                  { name: "Data Structures (DS)", code: "DS", count: subjectFails.DS, color: "bg-orange-500", rawName: "Data Structures (DS)" },
                  { name: "Advanced Java", code: "A-JAVA", count: subjectFails["A-JAVA"], color: "bg-amber-500", rawName: "Advanced Java" },
                  { name: "Web Technologies (web)", code: "WEB", count: subjectFails.WEB, color: "bg-blue-500", rawName: "Web Technologies (web)" },
                  { name: "Software Engineering (SE)", code: "SE", count: subjectFails.SE, color: "bg-teal-500", rawName: "Software Engineering (SE)" }
                ].map((item) => {
                  // maximum failure in dataset defaults to ~35 for scaling of bar representation
                  const pctWidth = Math.min(100, Math.round((item.count / 30) * 100));
                  return (
                    <div key={item.code} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-gray-700">{item.name}</span>
                        <span className="text-[11px] text-rose-600 font-extrabold uppercase bg-rose-50 px-2 py-0.5 rounded">
                          {item.count} Student Defaulter(s)
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden flex">
                        <div 
                          className={`h-full ${item.color} rounded-full transition-all duration-1000`} 
                          style={{ width: `${pctWidth}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-3 bg-rose-50/30 border border-rose-150 rounded-lg text-[10px] text-rose-800 font-bold uppercase tracking-wide mt-2">
                ⚠️ DS and ML courses exhibit heavy counts under the benchmark. Advisors must initiate remedial slots for these courses immediately.
              </div>
            </div>

            {/* Right Box: Dynamic Individual Profile Visualizer Workspace */}
            <div className="bg-white p-5 rounded-xl border border-gray-150 shadow-xs space-y-4">
              <div>
                <h4 className="text-xs font-black text-gray-800 uppercase tracking-wider flex items-center gap-2">
                  <LineChart className="w-4.5 h-4.5 text-[#0066b2]" />
                  Comparative Student Analytics Cockpit
                </h4>
                <p className="text-[11px] text-gray-500 font-semibold mt-1">
                  Select any student from the cohort of 100 below to load their customized dashboard values dynamically.
                </p>
              </div>

              {/* Selector */}
              <div className="flex gap-2">
                <span className="text-xs text-gray-400 font-black flex items-center uppercase shrink-0 font-mono">Cohort Dropdown:</span>
                <select
                  value={powerBiViewStudentUsn}
                  onChange={(e) => setPowerBiViewStudentUsn(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg py-1.5 px-3 bg-slate-50 text-xs font-mono font-bold text-gray-800 focus:outline-none"
                >
                  {studentPool.map(s => (
                    <option key={s.usn} value={s.usn}>
                      {s.usn} - {s.name} ({s.section})
                    </option>
                  ))}
                </select>
              </div>

              {/* Render dynamic student statistics details */}
              {powerBiStudent && (
                <div className="border border-[#0066b2]/10 bg-[#f9fbfd] p-4 rounded-xl space-y-3.5 text-xs">
                  
                  {/* Student Title Card */}
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <div>
                      <h4 className="font-extrabold text-[#003966] uppercase tracking-wide text-sm flex items-center gap-1.5">
                        {powerBiStudent.name}
                        {powerBiStudent.cgpa >= 8.5 && (
                          <Award className="w-4 h-4 text-amber-500 block" />
                        )}
                      </h4>
                      <p className="text-[10px] text-gray-400 font-bold tracking-wider uppercase font-mono">
                        USN: {powerBiStudent.usn} | CLASS: {powerBiStudent.section}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[9px] uppercase font-bold text-gray-400 block font-mono">MCA CGPA</span>
                      <span className="text-xs bg-emerald-550 text-white px-2 py-0.5 rounded font-mono font-black">
                        {powerBiStudent.cgpa.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Progressive evaluation track bars (IAT-1 vs IAT-2 vs IAT-3) */}
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-black tracking-widest text-gray-400 block font-mono">Progress across evaluations</span>
                    
                    <div className="space-y-1.5 text-[10px]">
                      <div>
                        <div className="flex justify-between font-bold text-gray-700">
                          <span>IAT-1 Percentage:</span>
                          <span className="font-mono">{powerBiStudent.iat?.iat1Pct}%</span>
                        </div>
                        <div className="w-full bg-gray-250 h-2 rounded-lg overflow-hidden">
                          <div className="bg-[#003966] h-full" style={{ width: `${powerBiStudent.iat?.iat1Pct}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between font-bold text-gray-700">
                          <span>IAT-2 Percentage:</span>
                          <span className="font-mono">{powerBiStudent.iat?.iat2Pct}%</span>
                        </div>
                        <div className="w-full bg-gray-250 h-2 rounded-lg overflow-hidden">
                          <div className="bg-[#0066b2] h-full" style={{ width: `${powerBiStudent.iat?.iat2Pct}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between font-bold text-gray-700">
                          <span>IAT-3 Percentage:</span>
                          <span className="font-mono">{powerBiStudent.iat?.iat3Pct}%</span>
                        </div>
                        <div className="w-full bg-gray-250 h-2 rounded-lg overflow-hidden">
                          <div className="bg-[#b08d57] h-full" style={{ width: `${powerBiStudent.iat?.iat3Pct}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Highlight of scores below 20 for 50 for this student */}
                  {(() => {
                    const failingSubjectsList: { test: string; subject: string; score: number }[] = [];
                    ["iat1", "iat2", "iat3"].forEach((testKey, tIdx) => {
                      const testName = tIdx === 0 ? "IAT-1" : tIdx === 1 ? "IAT-2" : "IAT-3";
                      const marksArr = powerBiStudent.iat?.[testKey as "iat1" | "iat2" | "iat3"] ?? [];
                      marksArr.forEach(sub => {
                        if (sub.marks < 20) {
                          failingSubjectsList.push({
                            test: testName,
                            subject: sub.subject,
                            score: sub.marks
                          });
                        }
                      });
                    });

                    return (
                      <div className="p-3 rounded-lg border text-[11px] leading-relaxed">
                        {failingSubjectsList.length === 0 ? (
                          <div className="flex items-center gap-2 text-emerald-800 bg-emerald-50 border-emerald-150 p-1.5 rounded font-extrabold uppercase">
                            <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 flex-shrink-0" />
                            <span>No Academic Warns. All scores are comfortably above 20 benchmark.</span>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <div className="text-rose-700 font-extrabold uppercase tracking-wide flex items-center gap-1">
                              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                              <span>Struggling Warning: {failingSubjectsList.length} alert(s) found</span>
                            </div>
                            <ul className="list-disc list-inside text-gray-600 font-semibold pl-1">
                              {failingSubjectsList.map((alert, idx) => (
                                <li key={idx} className="marker:text-rose-500">
                                  In <span className="font-extrabold text-gray-800">{alert.test}</span>, scored <span className="font-black text-rose-600 font-mono">{alert.score}/50</span> (less than 20) in <span className="underline">{alert.subject}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => setSelectedStudent(powerBiStudent)}
                      className="px-3.5 py-1.5 bg-[#003966] text-white font-black uppercase text-[9px] tracking-widest rounded-lg hover:bg-[#002f55] transition-all cursor-pointer shadow-xs"
                    >
                      View Full Details Profile
                    </button>
                  </div>

                </div>
              )}

            </div>
          </div>

          {/* Actionable Red-Alert Cohort Counseling Consultation Table */}
          <div className="bg-white rounded-xl border border-rose-150 shadow-xs p-5 space-y-4">
            <div>
              <h4 className="text-xs font-black text-rose-800 uppercase tracking-widest flex items-center gap-2 font-mono">
                🛑 Urgent Counseling Red-Alert Desk (Tutor Records)
              </h4>
              <p className="text-[11px] text-[#4d0011] font-semibold mt-1">
                The checklist below auto-discovers all students among academic registros who have scored <strong>less than 20 out of 50</strong> in any exam subject. Click of a row item to drilldown!
              </p>
            </div>

            <div className="overflow-x-auto border border-rose-100 rounded-lg">
              <table className="w-full text-left font-semibold text-xs border-collapse table-auto">
                <thead>
                  <tr className="bg-rose-50/70 border-b border-rose-150 text-rose-900 text-[10px] font-black uppercase tracking-wider">
                    <th className="py-2.5 px-4 w-12 text-center">No</th>
                    <th className="py-2.5 px-4 w-32">USN (Reg Code)</th>
                    <th className="py-2.5 px-4">Counseling Target Scholar</th>
                    <th className="py-2.5 px-3 text-center">Class Section</th>
                    <th className="py-2.5 px-3 text-center">Evaluation Test</th>
                    <th className="py-2.5 px-4">Alert Cause Course Code</th>
                    <th className="py-2.5 px-3 text-center">Syllabus Score</th>
                    <th className="py-2.5 px-4 text-center">Remedial Handshake Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rose-100 text-rose-950 font-mono">
                  {(() => {
                    const lowScoresDataset: { stud: StudentRecord; test: string; subjectName: string; marks: number; code: string }[] = [];
                    studentPool.forEach(s => {
                      ["iat1", "iat2", "iat3"].forEach((testKey, tIdx) => {
                        const testName = tIdx === 0 ? "IAT-1" : tIdx === 1 ? "IAT-2" : "IAT-3";
                        const submarks = s.iat?.[testKey as "iat1" | "iat2" | "iat3"] ?? [];
                        submarks.forEach(sub => {
                          if (sub.marks < 20) {
                            lowScoresDataset.push({
                              stud: s,
                              test: testName,
                              subjectName: sub.subject,
                              marks: sub.marks,
                              code: sub.code
                            });
                          }
                        });
                      });
                    });

                    if (lowScoresDataset.length === 0) {
                      return (
                        <tr>
                          <td colSpan={8} className="py-6 text-center text-emerald-600 font-extrabold uppercase">
                            No critical alerts detected! Complete class holds satisfactory records.
                          </td>
                        </tr>
                      );
                    }

                    return lowScoresDataset.slice(0, 15).map((row, index) => (
                      <tr 
                        key={index} 
                        className="hover:bg-rose-50/40 cursor-pointer text-xs"
                        onClick={() => setSelectedStudent(row.stud)}
                        title="Click to coordinate direct action profile modal"
                      >
                        <td className="py-2.5 px-4 text-center text-rose-550 font-bold">{index + 1}</td>
                        <td className="py-2.5 px-4 font-black">{row.stud.usn}</td>
                        <td className="py-2.5 px-4 font-sans font-extrabold text-rose-900 uppercase">{row.stud.name}</td>
                        <td className="py-2.5 px-3 text-center font-black">{row.stud.section}</td>
                        <td className="py-2.5 px-3 text-center font-extrabold text-blue-700 font-sans">{row.test}</td>
                        <td className="py-2.5 px-4 font-sans font-bold text-gray-700">{row.subjectName}</td>
                        <td className="py-2.5 px-3 text-center font-black text-rose-600 bg-rose-50/50">{row.marks}/50</td>
                        <td className="py-2 px-4 text-center">
                          <button
                            className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-[9px] uppercase px-2.5 py-1 rounded inline-flex items-center gap-1 cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedStudent(row.stud);
                            }}
                          >
                            <UserCheck className="w-3 h-3" />
                            Launch Counseling
                          </button>
                        </td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
            
            <div className="bg-rose-50/30 p-2 border-t border-rose-100 flex justify-between text-[10px] text-rose-900 font-bold uppercase tracking-wider font-mono">
              <span>* Showing top 15 records in diagnostic heap index. Total failed scores entries in class log: {
                (() => {
                  let totalAlerts = 0;
                  studentPool.forEach(s => {
                    [s.iat?.iat1, s.iat?.iat2, s.iat?.iat3].forEach(iat => {
                      iat?.forEach(sub => {
                        if (sub.marks < 20) totalAlerts++;
                      });
                    });
                  });
                  return totalAlerts;
                })()
              } alerts</span>
              <span>1CR Department database coordination ledger</span>
            </div>
          </div>

        </div>
      )}

      {/* -------------------- DYNAMIC MODAL DETAIL PANELS (DASHBOARD REPORT CARDS) -------------------- */}
      {selectedStudent && (
        <div 
          id="student-details-modal-overlay" 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in" 
          onClick={() => setSelectedStudent(null)}
        >
          <div 
            id="student-details-modal" 
            className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-150 transform transition-all duration-300 scale-100 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-[#f0f5fa] px-6 py-4 border-b border-gray-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#0066b2]" />
                <span className="text-xs font-black uppercase text-gray-800 tracking-wider">
                  {mode === "registry" ? "Detailed Advisory Student Record" : "Detailed Advisory Student Record & IAT Dashboard"}
                </span>
              </div>
              <button 
                id="close-modal-btn"
                onClick={() => setSelectedStudent(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1.5 rounded-full hover:bg-gray-200/50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content - Scrollable to fit on smaller viewport sizes */}
            <div className="p-6 space-y-5 overflow-y-auto whitespace-normal select-text">
              {/* Profile Card Header */}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center border border-blue-200 text-blue-700 font-black uppercase tracking-wide text-lg shrink-0">
                  {selectedStudent.name.slice(0, 2)}
                </div>
                <div>
                  <h3 className="text-sm font-black text-gray-850 uppercase flex items-center gap-1.5">
                    {selectedStudent.name}
                    {selectedStudent.cgpa >= 8.5 && (
                      <Award className="w-4 h-4 text-amber-500" title="Distinction Merit Profile" />
                    )}
                  </h3>
                  <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider font-mono">
                    USN: {selectedStudent.usn} | CLASS: {selectedStudent.section}
                  </p>
                </div>
              </div>

              {/* Core Counseling & Contact Information */}
              <div className="bg-slate-50 border border-slate-150 rounded-lg p-4 space-y-3">
                <span className="text-[9px] uppercase font-black text-gray-400 block tracking-wider leading-none">Counseling Handshake Contacts</span>
                
                <div className="text-xs">
                  <span className="text-[9px] uppercase font-bold text-gray-400 block">
                    Advisory Registered Email
                  </span>
                  <div className="flex items-center gap-2 mt-0.5 text-gray-700 font-semibold">
                    <Mail className="w-3.5 h-3.5 text-[#0066b2]" />
                    <span className="font-mono">{selectedStudent.email}</span>
                  </div>
                </div>

                <div className="text-xs pt-1">
                  <span className="text-[9px] uppercase font-bold text-gray-400 block">
                    Student Mobile Contact
                  </span>
                  <div className="flex items-center gap-2 mt-0.5 text-gray-700 font-semibold font-mono">
                    <Phone className="w-3.5 h-3.5 text-[#0066b2]" />
                    <span>{selectedStudent.phone}</span>
                  </div>
                </div>
              </div>

              {/* Interactive Attendance Editor (Teacher Exclusive view) or display */}
              <div className="bg-emerald-50/20 border border-emerald-100/60 rounded-lg p-4 space-y-3">
                <span className="text-[9px] uppercase font-black text-emerald-800 block tracking-wider leading-none">Attendance Details & Control</span>
                
                {role === "teacher" ? (
                  editAttendanceMode ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-32 shrink-0">
                          <label className="block text-[9px] uppercase font-bold text-gray-500 font-mono mb-1">
                            Attendance Pct (%)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={tempAttendance}
                            onChange={(e) => setTempAttendance(parseFloat(e.target.value) || 0)}
                            className="w-full px-2.5 py-1.5 border border-gray-300 rounded text-xs font-mono font-bold text-gray-800"
                          />
                        </div>
                        <div className="flex-1">
                          <span className="block text-[9px] uppercase font-bold text-gray-500 font-mono mb-1">Status Preview</span>
                          <span className={`inline-block px-2.5 py-1 text-[11px] font-black rounded ${tempAttendance >= 75 ? "text-emerald-700 bg-emerald-50 border border-emerald-150" : "text-rose-700 bg-rose-50 border border-rose-150 animate-pulse"}`}>
                            {tempAttendance >= 75 ? "SAFE (>=75%)" : "DEFAULTER (<75%)"}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleSaveAttendance}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase px-3 py-1.5 rounded cursor-pointer transition-colors"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTempAttendance(selectedStudent.attendancePct);
                            setEditAttendanceMode(false);
                          }}
                          className="bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 text-[10px] font-black uppercase px-3 py-1.5 rounded cursor-pointer transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-gray-800 font-mono">
                            {selectedStudent.attendancePct.toFixed(2)}%
                          </span>
                          <span className={`inline-block px-1.5 py-0.5 text-[9px] font-black rounded ${selectedStudent.attendancePct >= 75 ? "text-emerald-700 bg-emerald-50 border border-emerald-150" : "text-rose-700 bg-rose-50 border border-rose-150"}`}>
                            {selectedStudent.attendancePct >= 75 ? "SAFE" : "DEFAULTER"}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400 font-medium mt-0.5">Satisfies 75% university benchmark guidelines</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setTempAttendance(selectedStudent.attendancePct);
                          setEditAttendanceMode(true);
                        }}
                        className="bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-black uppercase px-3 py-1.5 rounded cursor-pointer transition-all"
                      >
                        Update Attendance
                      </button>
                    </div>
                  )
                ) : (
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-gray-800 font-mono">
                          {selectedStudent.attendancePct.toFixed(2)}%
                        </span>
                        <span className={`inline-block px-1.5 py-0.5 text-[9px] font-black rounded ${selectedStudent.attendancePct >= 75 ? "text-emerald-700 bg-emerald-50 border border-emerald-150" : "text-rose-700 bg-rose-50 border border-rose-150"}`}>
                          {selectedStudent.attendancePct >= 75 ? "SAFE" : "DEFAULTER"}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 font-medium mt-0.5">Satisfies 75% university benchmark guidelines</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Dynamic Subject Marks Dashboard Indicator Table */}
              {true && (
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                    <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-wider font-mono">
                      Subject-wise Marks Dashboard (Maximum score of 50 each)
                    </h4>
                    <div className="flex gap-1 bg-gray-100 p-0.5 rounded-md border border-gray-200 self-start sm:self-auto shrink-0">
                      {(["all", "iat1", "iat2", "iat3"] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setHighlightedIatTab(tab === "all" ? null : tab)}
                          className={`px-2 py-0.5 text-[9px] font-black uppercase rounded transition-all cursor-pointer ${
                            (tab === "all" && highlightedIatTab === null) || highlightedIatTab === tab
                              ? "bg-blue-600 text-white shadow-xs"
                              : "text-gray-500 hover:text-gray-800 hover:bg-gray-200"
                          }`}
                        >
                          {tab === "all" ? "All" : tab === "iat1" ? "IAT 1" : tab === "iat2" ? "IAT 2" : "IAT 3"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="border border-gray-150 rounded-lg overflow-hidden bg-white text-xs">
                    <table className="w-full text-left border-collapse table-auto">
                      <thead>
                        <tr className="bg-gray-100/90 text-gray-700 text-[9px] font-black uppercase border-b border-gray-150 tracking-wider">
                          <th className="py-2 px-3">Subject Module</th>
                          <th className={`py-2 px-2 text-center w-16 transition-all duration-300 ${highlightedIatTab === "iat1" ? "bg-blue-600 text-white font-extrabold shadow-sm scale-105" : "text-gray-700"}`}>IAT-1</th>
                          <th className={`py-2 px-2 text-center w-16 transition-all duration-300 ${highlightedIatTab === "iat2" ? "bg-purple-600 text-white font-extrabold shadow-sm scale-105" : "text-gray-700"}`}>IAT-2</th>
                          <th className={`py-2 px-2 text-center w-16 transition-all duration-300 ${highlightedIatTab === "iat3" ? "bg-amber-600 text-white font-extrabold shadow-sm scale-105" : "text-gray-700"}`}>IAT-3</th>
                          <th className="py-2 px-3 text-center w-18 bg-blue-50/50">Average</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-gray-700">
                        {["Data Structures (DS)", "Machine Learning (ML)", "Advanced Java", "Software Engineering (SE)", "Web Technologies (web)"].map((subName, sIdx) => {
                          const m1 = selectedStudent.iat?.iat1[sIdx]?.marks ?? 0;
                          const m2 = selectedStudent.iat?.iat2[sIdx]?.marks ?? 0;
                          const m3 = selectedStudent.iat?.iat3[sIdx]?.marks ?? 0;
                          
                          // Calculating normal average for display
                          const avgOf = parseFloat(((m1 + m2 + m3) / 3).toFixed(1));
                          
                          const isLow = (m: number) => m < 20;

                          return (
                            <tr key={sIdx} className="hover:bg-slate-50/50">
                              <td className="py-2 px-3 font-semibold text-gray-800">{subName}</td>
                              
                              <td className={`py-2 px-2 text-center font-bold transition-all duration-300 ${
                                highlightedIatTab === "iat1"
                                  ? "bg-blue-50/80 text-blue-800 font-black border-x border-blue-200"
                                  : isLow(m1)
                                  ? "text-rose-600 bg-rose-50/30 font-black font-mono"
                                  : "text-gray-700 font-mono"
                              }`}>
                                {m1}
                                {isLow(m1) && <span className="text-[8px] block text-rose-500 leading-none font-bold mt-0.5">Alert</span>}
                              </td>

                              <td className={`py-2 px-2 text-center font-bold transition-all duration-300 ${
                                highlightedIatTab === "iat2"
                                  ? "bg-purple-50/80 text-purple-800 font-black border-x border-purple-200"
                                  : isLow(m2)
                                  ? "text-rose-600 bg-rose-50/30 font-black font-mono"
                                  : "text-gray-700 font-mono"
                              }`}>
                                {m2}
                                {isLow(m2) && <span className="text-[8px] block text-rose-500 leading-none font-bold mt-0.5">Alert</span>}
                              </td>

                              <td className={`py-2 px-2 text-center font-bold transition-all duration-300 ${
                                highlightedIatTab === "iat3"
                                  ? "bg-amber-50/80 text-amber-800 font-black border-x border-amber-200"
                                  : isLow(m3)
                                  ? "text-rose-600 bg-rose-50/30 font-black font-mono"
                                  : "text-gray-700 font-mono"
                              }`}>
                                {m3}
                                {isLow(m3) && <span className="text-[8px] block text-rose-500 leading-none font-bold mt-0.5">Alert</span>}
                              </td>

                              <td className="py-2 px-3 text-center font-black text-blue-600 bg-blue-50/10 font-mono">
                                {avgOf}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  
                  {/* Recharts IAT Progression Trend Line */}
                  {(() => {
                    const studentTrendData = [
                      {
                        name: "IAT-1",
                        "Data Structures": selectedStudent.iat?.iat1[0]?.marks ?? 0,
                        "Machine Learning": selectedStudent.iat?.iat1[1]?.marks ?? 0,
                        "Advanced Java": selectedStudent.iat?.iat1[2]?.marks ?? 0,
                        "Software Engineering": selectedStudent.iat?.iat1[3]?.marks ?? 0,
                        "Web Technologies": selectedStudent.iat?.iat1[4]?.marks ?? 0,
                      },
                      {
                        name: "IAT-2",
                        "Data Structures": selectedStudent.iat?.iat2[0]?.marks ?? 0,
                        "Machine Learning": selectedStudent.iat?.iat2[1]?.marks ?? 0,
                        "Advanced Java": selectedStudent.iat?.iat2[2]?.marks ?? 0,
                        "Software Engineering": selectedStudent.iat?.iat2[3]?.marks ?? 0,
                        "Web Technologies": selectedStudent.iat?.iat2[4]?.marks ?? 0,
                      },
                      {
                        name: "IAT-3",
                        "Data Structures": selectedStudent.iat?.iat3[0]?.marks ?? 0,
                        "Machine Learning": selectedStudent.iat?.iat3[1]?.marks ?? 0,
                        "Advanced Java": selectedStudent.iat?.iat3[2]?.marks ?? 0,
                        "Software Engineering": selectedStudent.iat?.iat3[3]?.marks ?? 0,
                        "Web Technologies": selectedStudent.iat?.iat3[4]?.marks ?? 0,
                      },
                    ];

                    return (
                      <div className="mt-4 border border-gray-150 rounded-lg p-3.5 bg-white shadow-xs">
                        <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest block mb-2 font-mono">
                          📈 IAT Progression Trend (Recharts)
                        </span>
                        <div className="h-44 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <RechartsLineChart
                              data={studentTrendData}
                              margin={{ top: 10, right: 15, left: -25, bottom: 0 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                              <XAxis 
                                dataKey="name" 
                                stroke="#9ca3af" 
                                fontSize={9} 
                                fontWeight="bold" 
                                fontFamily="monospace"
                              />
                              <YAxis 
                                domain={[0, 50]} 
                                stroke="#9ca3af" 
                                fontSize={9} 
                                fontWeight="bold" 
                                fontFamily="monospace"
                              />
                              <RechartsTooltip 
                                contentStyle={{ 
                                  fontSize: "10px", 
                                  fontWeight: "bold",
                                  backgroundColor: "#ffffff",
                                  border: "1px solid #e5e7eb",
                                  borderRadius: "4px"
                                }} 
                              />
                              <RechartsLegend 
                                iconSize={8}
                                wrapperStyle={{ fontSize: "8px", fontWeight: "bold", paddingTop: "5px" }} 
                              />
                              <ReferenceLine y={20} stroke="#ef4444" strokeDasharray="3 3" />
                              <Line type="monotone" dataKey="Data Structures" stroke="#003966" strokeWidth={2.5} dot={{ r: 3 }} />
                              <Line type="monotone" dataKey="Machine Learning" stroke="#0066b2" strokeWidth={2.5} dot={{ r: 3 }} />
                              <Line type="monotone" dataKey="Advanced Java" stroke="#b08d57" strokeWidth={2.5} dot={{ r: 3 }} />
                              <Line type="monotone" dataKey="Software Engineering" stroke="#10b981" strokeWidth={1.5} strokeDasharray="4 4" dot={{ r: 3 }} />
                              <Line type="monotone" dataKey="Web Technologies" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3 }} />
                            </RechartsLineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    );
                  })()}


                  {/* Show alert advisory message if any scores fall under 20 */}
                  {(() => {
                    const itemsUnder = [];
                    const iats = [selectedStudent.iat?.iat1, selectedStudent.iat?.iat2, selectedStudent.iat?.iat3];
                    iats.forEach((iat, index) => {
                      iat?.forEach(sub => {
                        if (sub.marks < 20) {
                          itemsUnder.push(`${index === 0 ? "IAT-1" : index === 1 ? "IAT-2" : "IAT-3"}: ${sub.subject} (${sub.marks}/50)`);
                        }
                      });
                    });

                    if (itemsUnder.length > 0) {
                      return (
                        <div className="mt-3 p-3 bg-rose-50 border border-rose-150 rounded-lg text-[11px] leading-relaxed select-text text-rose-800">
                          <div className="font-extrabold uppercase tracking-wide flex items-center gap-1 text-rose-700">
                            <AlertTriangle className="w-4 h-4 text-rose-500" />
                            <span>Advisory Team Call-To-Action Alerts</span>
                          </div>
                          <p className="mt-1 font-semibold">
                            This student has evaluated <strong className="text-rose-700">less than 20 for 50</strong> in the following subjects:
                          </p>
                          <ul className="list-disc list-inside mt-1 space-y-0.5 font-bold font-mono pl-1 text-[10px]">
                            {itemsUnder.map((item, idx) => (
                              <li key={idx} className="marker:text-rose-600">{item}</li>
                            ))}
                          </ul>
                        </div>
                      );
                    }
                    
                    return (
                      <div className="mt-3 p-2.5 bg-emerald-50 border border-emerald-150 rounded-lg text-[10.5px] font-extrabold text-emerald-800 uppercase flex items-center gap-1.5 shadow-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Academic records cleared: all subject scores exceed 20 benchmark.</span>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Academic Performance Profile */}
              <div>
                <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest block mb-2 font-mono">
                  General Academic Profiles
                </span>
                <div className={`grid grid-cols-1 ${mode === "counseling" ? "sm:grid-cols-2" : "sm:grid-cols-3"} gap-3`}>
                  {mode !== "counseling" && (
                    <div className="bg-gray-50 border border-gray-150 p-3 rounded-lg text-center flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] text-gray-500 font-bold block uppercase">Admission Degree</span>
                        <span className="text-xs font-black text-gray-800 tracking-tight block mt-0.5">
                          {selectedStudent.degree}
                        </span>
                      </div>
                      <span className="text-[10px] text-emerald-600 font-black font-mono block uppercase mt-1">
                        GPA: {selectedStudent.degreeCgpa.toFixed(2)}
                      </span>
                    </div>
                  )}

                  <div className="bg-gray-50 border border-gray-150 p-3 rounded-lg text-center flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] text-gray-500 font-bold block uppercase">MCA Registry Score</span>
                      <span className="text-xs text-gray-400 font-bold block">Current CGPA Score</span>
                    </div>
                    <span className="text-sm font-black text-blue-600 block mt-1 font-mono">
                      {selectedStudent.cgpa.toFixed(2)} CGPA
                    </span>
                  </div>

                  <div className="bg-gray-50 border border-gray-150 p-3 rounded-lg text-center flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] text-gray-500 font-bold block uppercase">Semester Attendance</span>
                      <span className="text-xs text-gray-400 font-bold block">Overall status</span>
                    </div>
                    <span className={`text-sm font-black block mt-1 font-mono ${selectedStudent.attendancePct >= 75 ? "text-emerald-600" : "text-rose-600 font-extrabold animate-pulse"}`}>
                      {selectedStudent.attendancePct.toFixed(2)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Previous Qualification Milestones */}
              <div className="grid grid-cols-2 gap-3 text-xs border-t border-gray-100 pt-4 font-semibold">
                <div>
                  <span className="text-[9px] text-gray-400 font-bold block uppercase tracking-wider font-mono">
                    Secondary Pct (10th)
                  </span>
                  <span className="font-extrabold text-[#003966] font-mono block mt-0.5">
                    {selectedStudent.tenthPct}%
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 font-bold block uppercase tracking-wider font-mono">
                    Higher Sec Pct (12th)
                  </span>
                  <span className="font-extrabold text-[#003966] font-mono block mt-0.5">
                    {selectedStudent.twelfthPct}%
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-150 flex justify-end shrink-0">
              <button
                id="close-modal-footer-btn"
                onClick={() => setSelectedStudent(null)}
                className="bg-[#003966] hover:bg-[#002f55] text-white font-bold uppercase tracking-wider text-[10px] px-4 py-2 rounded shadow-xs cursor-pointer transition-colors"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------- POWER BI INTERACTIVE STUDENT ANALYTICS DASHBOARD MODAL -------------------- */}
      {powerBiStudentDashboard && (() => {
        // Compute subject-wise metrics dynamically
        const subjectAverages = [
          "Data Structures (DS)",
          "Machine Learning (ML)",
          "Advanced Java",
          "Software Engineering (SE)",
          "Web Technologies (web)"
        ].map((subName, sIdx) => {
          const m1 = powerBiStudentDashboard.iat?.iat1[sIdx]?.marks ?? 0;
          const m2 = powerBiStudentDashboard.iat?.iat2[sIdx]?.marks ?? 0;
          const m3 = powerBiStudentDashboard.iat?.iat3[sIdx]?.marks ?? 0;
          const avg = parseFloat(((m1 + m2 + m3) / 3).toFixed(1));
          return { name: subName, avg, m1, m2, m3 };
        });

        const trendData = [
          {
            name: "IAT-1",
            "Data Structures": powerBiStudentDashboard.iat?.iat1[0]?.marks ?? 0,
            "Machine Learning": powerBiStudentDashboard.iat?.iat1[1]?.marks ?? 0,
            "Advanced Java": powerBiStudentDashboard.iat?.iat1[2]?.marks ?? 0,
            "Software Engineering": powerBiStudentDashboard.iat?.iat1[3]?.marks ?? 0,
            "Web Technologies": powerBiStudentDashboard.iat?.iat1[4]?.marks ?? 0,
          },
          {
            name: "IAT-2",
            "Data Structures": powerBiStudentDashboard.iat?.iat2[0]?.marks ?? 0,
            "Machine Learning": powerBiStudentDashboard.iat?.iat2[1]?.marks ?? 0,
            "Advanced Java": powerBiStudentDashboard.iat?.iat2[2]?.marks ?? 0,
            "Software Engineering": powerBiStudentDashboard.iat?.iat2[3]?.marks ?? 0,
            "Web Technologies": powerBiStudentDashboard.iat?.iat2[4]?.marks ?? 0,
          },
          {
            name: "IAT-3",
            "Data Structures": powerBiStudentDashboard.iat?.iat3[0]?.marks ?? 0,
            "Machine Learning": powerBiStudentDashboard.iat?.iat3[1]?.marks ?? 0,
            "Advanced Java": powerBiStudentDashboard.iat?.iat3[2]?.marks ?? 0,
            "Software Engineering": powerBiStudentDashboard.iat?.iat3[3]?.marks ?? 0,
            "Web Technologies": powerBiStudentDashboard.iat?.iat3[4]?.marks ?? 0,
          },
        ];

        const barData = [
          {
            name: "Data Structures",
            "IAT-1": powerBiStudentDashboard.iat?.iat1[0]?.marks ?? 0,
            "IAT-2": powerBiStudentDashboard.iat?.iat2[0]?.marks ?? 0,
            "IAT-3": powerBiStudentDashboard.iat?.iat3[0]?.marks ?? 0,
          },
          {
            name: "Machine Learning",
            "IAT-1": powerBiStudentDashboard.iat?.iat1[1]?.marks ?? 0,
            "IAT-2": powerBiStudentDashboard.iat?.iat2[1]?.marks ?? 0,
            "IAT-3": powerBiStudentDashboard.iat?.iat3[1]?.marks ?? 0,
          },
          {
            name: "Advanced Java",
            "IAT-1": powerBiStudentDashboard.iat?.iat1[2]?.marks ?? 0,
            "IAT-2": powerBiStudentDashboard.iat?.iat2[2]?.marks ?? 0,
            "IAT-3": powerBiStudentDashboard.iat?.iat3[2]?.marks ?? 0,
          },
          {
            name: "Software Eng",
            "IAT-1": powerBiStudentDashboard.iat?.iat1[3]?.marks ?? 0,
            "IAT-2": powerBiStudentDashboard.iat?.iat2[3]?.marks ?? 0,
            "IAT-3": powerBiStudentDashboard.iat?.iat3[3]?.marks ?? 0,
          },
          {
            name: "Web Tech",
            "IAT-1": powerBiStudentDashboard.iat?.iat1[4]?.marks ?? 0,
            "IAT-2": powerBiStudentDashboard.iat?.iat2[4]?.marks ?? 0,
            "IAT-3": powerBiStudentDashboard.iat?.iat3[4]?.marks ?? 0,
          },
        ];

        // Find the lowest scoring subject
        const lowestSubject = [...subjectAverages].sort((a, b) => a.avg - b.avg)[0];

        // Actionable guidance based on low score
        const subjectAdviceMap: Record<string, string> = {
          "Data Structures (DS)": "We highly recommend scheduling a 1-on-1 tutoring slot. Focus immediately on core Pointer Arithmetic, Stack/Queue applications, and Recursion trees. Practice writing out memory traces on a physical whiteboard before coding.",
          "Machine Learning (ML)": "Concepts of Gradient Descent, Loss Optimization, and Multi-Class Classification require remedial focus. Prioritize reviewing the Linear Algebra preparatory sheets and practice fitting simple models on structured datasets.",
          "Advanced Java": "Needs solid debugging routines on JDBC integrations, safe concurrency pools, and Enterprise MVC components. Attend Saturday's Java architecture review lab and study standard design patterns.",
          "Software Engineering (SE)": "Focus on system requirements modeling, comprehensive State-Chart diagrams, and Agile task hierarchies. We advice reviewing real-world SRS case studies in the library repository.",
          "Web Technologies (web)": "Remedial exercises should target HTML5 layout structures, state synchronizations (Promises & fetch API), and routing middlewares in server scripts. Practice building simple, single-page application layouts first."
        };

        const activeAdvice = subjectAdviceMap[lowestSubject?.name] || "Continue active monitoring of subject marks and maintain high participation during active class hours.";

        return (
          <div 
            id="powerbi-dashboard-overlay" 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in animate-duration-300"
            onClick={() => setPowerBiStudentDashboard(null)}
          >
            <div 
              id="powerbi-desktop-window" 
              className="bg-[#f3f2f1] rounded-lg shadow-2xl max-w-5xl w-full overflow-hidden border-2 border-[#d2d0ce] transform transition-all duration-300 flex flex-col max-h-[92vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Power BI Window Title Bar representing fully operational PowerBI Desktop */}
              <div className="bg-[#292827] text-white px-4 py-2.5 flex items-center justify-between shrink-0 select-none">
                <div className="flex items-center gap-2">
                  <div className="bg-[#f2c811] p-1.5 rounded-xs flex items-center justify-center">
                    <BarChart3 className="w-4 h-4 text-[#292827] font-black" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider font-sans text-gray-100 flex items-center gap-1.5">
                    <span>Power BI Desktop Report View</span>
                    <span className="text-gray-400 font-normal">|</span>
                    <span className="text-[#f2c811] font-extrabold font-mono">1CR-MCA-COHORT-INTELLIGENCE.pbix</span>
                  </span>
                </div>
                <button 
                  onClick={() => setPowerBiStudentDashboard(null)}
                  className="text-gray-405 hover:text-white transition-colors p-1 hover:bg-[#3b3a39] rounded cursor-pointer"
                  title="Close Microsoft Power BI visual"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Power BI Workspace Ribbons (Mock Toolbar) */}
              <div className="bg-white border-b border-gray-250 px-4 py-1.5 flex flex-wrap items-center gap-4 text-[10.5px] text-gray-600 font-extrabold select-none shrink-0 shadow-xs border-t border-[#3b3a39]">
                <div className="flex items-center gap-3 border-r border-[#eae9e8] pr-3">
                  <span className="text-[#0066b2] border-b-2 border-[#0066b2] pb-0.5 px-1 cursor-pointer">Home</span>
                  <span className="hover:text-gray-900 cursor-pointer px-1">Insert</span>
                  <span className="hover:text-gray-900 cursor-pointer px-1">Modeling</span>
                  <span className="hover:text-gray-900 cursor-pointer px-1">View</span>
                  <span className="hover:text-gray-900 cursor-pointer px-1">Help</span>
                </div>
                <div className="flex items-center gap-3 text-gray-500 font-bold">
                  <button 
                    onClick={() => alert(`Refreshing current visuals datasets for ${powerBiStudentDashboard.name}`)}
                    className="hover:text-gray-805 flex items-center gap-1 cursor-pointer bg-slate-50 border border-gray-200 rounded px-2 py-0.5"
                  >
                    <span>🔄 Refresh Data</span>
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="hover:text-gray-805 flex items-center gap-1 cursor-pointer bg-slate-50 border border-gray-200 rounded px-2 py-0.5"
                  >
                    <span>📄 Export PDF</span>
                  </button>
                </div>
                <div className="ml-auto text-[9.5px] bg-slate-100 px-2 py-0.5 rounded font-mono font-black text-[#0066b2] uppercase tracking-wider">
                  Engine: cloud-live-visuals v4.2
                </div>
              </div>

              {/* Main Dashboard Canvas Pane */}
              <div className="flex flex-col md:flex-row flex-1 overflow-hidden min-h-0 bg-[#eae9e8] text-xs">
                
                {/* Visual Filters / Fields Pane (Left) */}
                <div className="w-full md:w-60 bg-[#f3f2f1] border-r border-[#d2d0ce] p-3.5 space-y-4 text-xs font-semibold shrink-0 select-none overflow-y-auto">
                  
                  {/* Applied Filters Block */}
                  <div className="bg-white border border-[#d2d0ce] rounded p-3 space-y-2.5">
                    <h4 className="text-[10px] font-extrabold uppercase text-gray-450 tracking-wider font-mono">Filters on this visual</h4>
                    <div className="space-y-1.5">
                      <div>
                        <span className="text-[9px] text-gray-400 uppercase font-black block">Active Student ID:</span>
                        <div className="border bg-slate-50 font-mono font-extrabold text-gray-850 px-2.5 py-1 rounded mt-0.5 max-w-full overflow-hidden text-ellipsis">
                          {powerBiStudentDashboard.usn}
                        </div>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-400 uppercase font-black block">Cohort Section:</span>
                        <div className="border bg-slate-50 font-sans font-extrabold text-gray-850 px-2.5 py-1 rounded mt-0.5">
                          MCA {powerBiStudentDashboard.section}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Schema Dictionary Fields Mock */}
                  <div className="space-y-2 border-t border-gray-255 pt-3">
                    <h4 className="text-[10px] font-extrabold uppercase text-gray-405 tracking-wider font-mono">Visualization Fields</h4>
                    <div className="space-y-1 bg-white border border-[#d2d0ce] rounded p-2 text-[10px] font-mono text-gray-600 block pl-1">
                      <label className="flex items-center gap-1.5 px-1 py-0.5">
                        <input type="checkbox" defaultChecked disabled className="text-[#0066b2] rounded" />
                        <span>iat_evals_subjects</span>
                      </label>
                      <label className="flex items-center gap-1.5 px-1 py-0.5">
                        <input type="checkbox" defaultChecked disabled className="text-[#0066b2] rounded" />
                        <span>attendance_percent</span>
                      </label>
                      <label className="flex items-center gap-1.5 px-1 py-0.5">
                        <input type="checkbox" defaultChecked disabled className="text-[#0066b2] rounded" />
                        <span>overall_mca_cgpa</span>
                      </label>
                      <label className="flex items-center gap-1.5 px-1 py-0.5">
                        <input type="checkbox" defaultChecked disabled className="text-[#0066b2] text-amber-500 rounded" />
                        <span>subject_scores_alerts</span>
                      </label>
                      <label className="flex items-center gap-1.5 px-1 py-0.5 text-[#0066b2] font-black">
                        <input type="checkbox" defaultChecked disabled className="text-[#0066b2] rounded" />
                        <span>smart_remedial_insight</span>
                      </label>
                    </div>
                  </div>

                  {/* Desktop Layout Legend */}
                  <div className="p-3 bg-blue-50/40 border border-blue-150 rounded leading-normal text-[10px] text-[#003966] font-semibold">
                    💡 <strong>Interactivity Note:</strong> Review the subject score matrices and the AI recommendation panel to formulate targeted counseling slots.
                  </div>
                </div>

                {/* Dashboard Report Grid Canvas (Right) */}
                <div className="flex-1 p-5 space-y-4 overflow-y-auto min-h-0 bg-white">
                  
                  {/* Canvas Header */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-gray-150 pb-3">
                    <div>
                      <h4 className="text-base font-black text-[#252423] uppercase tracking-tight flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-[#f2c811]" />
                        <span>COHORT TRANSCRIPT & EVALUATION VISUALIZER</span>
                      </h4>
                      <p className="text-[11px] text-gray-500 font-semibold font-mono mt-0.5 bg-[#f3f2f1] inline-block px-2 py-0.5 rounded border border-gray-200">
                        STUDENT NAME: <strong className="text-[#003966] text-sm">{powerBiStudentDashboard.name}</strong> / SECTION: {powerBiStudentDashboard.section}
                      </p>
                    </div>

                    <div className="text-[10px] bg-emerald-50 text-emerald-800 font-extrabold uppercase border border-emerald-250 px-3 py-1 rounded-full shadow-xs flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Power BI Managed Dashboard Live
                    </div>
                  </div>

                  {/* Visual KPI Cards Grid representing Microsoft PowerBI bento KPI visuals */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* CGPA visual card */}
                    <div className="bg-white border border-[#d2d0ce] hover:border-[#f2c811] hover:shadow-sm p-3.5 rounded flex flex-col justify-between transition-all">
                      <div>
                        <span className="text-[10px] font-black text-gray-400 block uppercase tracking-wider font-mono">MCA REGISTRY SCORE</span>
                        <span className="text-2xl font-black text-[#003966] block mt-1 font-mono">{powerBiStudentDashboard.cgpa.toFixed(2)} CGPA</span>
                      </div>
                      <p className="text-[9.5px] text-emerald-700 font-extrabold uppercase mt-2 font-mono flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        Active enrollment clearance
                      </p>
                    </div>

                    {/* Attendance visual card */}
                    <div className="bg-white border border-[#d2d0ce] hover:border-[#f2c811] hover:shadow-sm p-3.5 rounded flex flex-col justify-between transition-all">
                      <div>
                        <span className="text-[10px] font-black text-gray-400 block uppercase tracking-wider font-mono">SEMESTER ATTENDANCE LEVEL</span>
                        <span className={`text-2xl font-black block mt-1 font-mono ${powerBiStudentDashboard.attendancePct >= 75 ? "text-emerald-700 font-black" : "text-rose-600 font-black"}`}>
                          {powerBiStudentDashboard.attendancePct.toFixed(2)}%
                        </span>
                      </div>
                      <p className={`text-[9.5px] font-extrabold uppercase mt-2 font-mono flex items-center gap-1 ${powerBiStudentDashboard.attendancePct >= 75 ? "text-emerald-700" : "text-rose-700 font-black"}`}>
                        {powerBiStudentDashboard.attendancePct >= 75 ? "✅ ATTENDANCE STANDARD CLEARED" : "⚠️ WARNING: CRITICAL ATTENDANCE LOW"}
                      </p>
                    </div>

                    {/* IAT overall Average */}
                    <div className="bg-white border border-[#d2d0ce] hover:border-[#f2c811] hover:shadow-sm p-3.5 rounded flex flex-col justify-between transition-all">
                      <div>
                        <span className="text-[10px] font-black text-gray-400 block uppercase tracking-wider font-mono">IAT OVERALL COHORT AVG</span>
                        <span className="text-2xl font-black text-blue-700 block mt-1 font-mono">{powerBiStudentDashboard.iat?.overallPct}%</span>
                      </div>
                      <p className="text-[9.5px] text-blue-600 font-extrabold uppercase mt-2 font-mono">
                        Computed across 5 subjects & 3 IAT evaluations
                      </p>
                    </div>
                  </div>

                  {/* COGNITIVE AI INSIGHTS & REMEDIAL SUGGESTIONS PANEL 🧠 */}
                  <div className="bg-amber-50/45 border-l-4 border-amber-500 rounded-r-lg p-4 space-y-2.5 shadow-xs">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
                      <h4 className="text-xs font-black text-amber-950 uppercase tracking-wider font-sans">
                        Power BI Automated Smart Counseling Suggestions
                      </h4>
                    </div>

                    <div className="text-xs text-gray-850 leading-relaxed space-y-2 select-text">
                      <div className="bg-amber-500/10 border border-amber-200 p-2.5 rounded text-[11px] font-bold text-amber-900">
                        ⚠️ <strong>Critical Evaluation Deficit:</strong> Based on historical evaluations, the system has detected that <strong className="text-amber-950 border-b border-amber-950/40 uppercase">{powerBiStudentDashboard.name}</strong> scored the **LOWEST MARKS** in the subject module <span className="px-1.5 py-0.5 font-mono text-xs bg-white border rounded text-amber-800 font-extrabold">{lowestSubject?.name}</span> with an average evaluation score of <span className="text-xs font-mono font-black text-amber-950">{lowestSubject?.avg} for 50</span>.
                      </div>

                      <div className="p-3 bg-white border border-[#d2d0ce] rounded-lg space-y-1 shadow-2xs">
                        <span className="text-[9.5px] text-amber-700 font-black uppercase font-mono block">Actionable Advisor Remedial Guidance:</span>
                        <p className="font-semibold text-gray-700 leading-relaxed">
                          {activeAdvice}
                        </p>
                      </div>

                      {/* Diagnostic breakdown list */}
                      <div className="pt-1">
                        <span className="text-[9.5px] text-gray-400 font-black uppercase font-mono block mb-1">Interactive Diagnostic Insights checklist:</span>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10.5px] font-bold text-gray-600 pl-1 font-mono">
                          <li className="flex items-center gap-1.5">
                            <span className="text-amber-500">✔</span>
                            <span>Target subject average ({lowestSubject?.avg}/50) is below class median.</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <span className="text-amber-500">✔</span>
                            <span>Triggering system advisory: Schedule weekday slot for revision.</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <span className="text-amber-500">✔</span>
                            <span>Coaching status: Counselor direct action flag initiated.</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <span className="text-amber-500">✔</span>
                            <span>Attendance check: Attendance is {powerBiStudentDashboard.attendancePct}% for reference.</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* RECHARTS POWER BI INTERACTIVE ANALYTICS WORKSPACE */}
                  <div className="bg-white border border-[#d2d0ce] rounded-lg p-5 space-y-4 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-150 pb-3">
                      <div>
                        <h4 className="text-xs font-black text-[#252423] uppercase tracking-wider font-sans flex items-center gap-1.5">
                          <TrendingUp className="w-4 h-4 text-[#0066b2]" />
                          <span>Recharts Dynamic IAT Performance Engine</span>
                        </h4>
                        <p className="text-[10px] text-gray-500 font-semibold font-mono mt-0.5">
                          Advanced multi-series visual mapping of Internal Assessment Tests.
                        </p>
                      </div>

                      {/* Tab toggles */}
                      <div className="flex items-center bg-[#f3f2f1] border border-gray-200 p-0.5 rounded-md self-start sm:self-center font-mono text-[10px] font-black">
                        <button
                          type="button"
                          onClick={() => setPowerBiChartTab("line")}
                          className={`px-3 py-1.5 rounded-sm transition-all cursor-pointer ${
                            powerBiChartTab === "line"
                              ? "bg-white text-[#003966] shadow-xs font-black border border-gray-200"
                              : "text-gray-500 hover:text-gray-800"
                          }`}
                        >
                          📈 Progression Line
                        </button>
                        <button
                          type="button"
                          onClick={() => setPowerBiChartTab("bar")}
                          className={`px-3 py-1.5 rounded-sm transition-all cursor-pointer ${
                            powerBiChartTab === "bar"
                              ? "bg-white text-[#003966] shadow-xs font-black border border-gray-200"
                              : "text-gray-500 hover:text-gray-800"
                          }`}
                        >
                          📊 Grouped Columns
                        </button>
                      </div>
                    </div>

                    {/* Chart Render Area */}
                    <div className="h-64 w-full select-text" style={{ minWidth: 280 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        {powerBiChartTab === "line" ? (
                          <RechartsLineChart
                            data={trendData}
                            margin={{ top: 15, right: 30, left: -20, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#eae9e8" />
                            <XAxis 
                              dataKey="name" 
                              stroke="#6b7280" 
                              fontSize={10} 
                              fontWeight="bold" 
                              fontFamily="monospace"
                            />
                            <YAxis 
                              domain={[0, 50]} 
                              stroke="#6b7280" 
                              fontSize={10} 
                              fontWeight="bold" 
                              fontFamily="monospace"
                            />
                            <RechartsTooltip 
                              contentStyle={{ 
                                fontSize: "11px", 
                                fontFamily: "sans-serif", 
                                fontWeight: "bold",
                                backgroundColor: "#ffffff",
                                border: "1px solid #d2d0ce",
                                borderRadius: "4px"
                              }} 
                            />
                            <RechartsLegend 
                              wrapperStyle={{ fontSize: "10px", fontWeight: "bold", paddingTop: "10px" }} 
                            />
                            <ReferenceLine y={20} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Passing Cut-off (20)', fill: '#ef4444', fontSize: 9, position: 'top', fontWeight: 'bold' }} />
                            
                            <Line 
                              type="monotone" 
                              dataKey="Data Structures" 
                              stroke="#003966" 
                              strokeWidth={3} 
                              activeDot={{ r: 6 }} 
                            />
                            <Line 
                              type="monotone" 
                              dataKey="Machine Learning" 
                              stroke="#0066b2" 
                              strokeWidth={3} 
                              activeDot={{ r: 6 }} 
                            />
                            <Line 
                              type="monotone" 
                              dataKey="Advanced Java" 
                              stroke="#b08d57" 
                              strokeWidth={3} 
                              activeDot={{ r: 6 }} 
                            />
                            <Line 
                              type="monotone" 
                              dataKey="Software Engineering" 
                              stroke="#10b981" 
                              strokeWidth={2} 
                              strokeDasharray="5 5"
                              activeDot={{ r: 6 }} 
                            />
                            <Line 
                              type="monotone" 
                              dataKey="Web Technologies" 
                              stroke="#f59e0b" 
                              strokeWidth={3} 
                              activeDot={{ r: 6 }} 
                            />
                          </RechartsLineChart>
                        ) : (
                          <RechartsBarChart
                            data={barData}
                            margin={{ top: 15, right: 15, left: -20, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#eae9e8" />
                            <XAxis 
                              dataKey="name" 
                              stroke="#6b7280" 
                              fontSize={10} 
                              fontWeight="bold" 
                            />
                            <YAxis 
                              domain={[0, 50]} 
                              stroke="#6b7280" 
                              fontSize={10} 
                              fontWeight="bold" 
                              fontFamily="monospace"
                            />
                            <RechartsTooltip 
                              contentStyle={{ 
                                fontSize: "11px", 
                                fontFamily: "sans-serif", 
                                fontWeight: "bold",
                                backgroundColor: "#ffffff",
                                border: "1px solid #d2d0ce",
                                borderRadius: "4px"
                              }} 
                            />
                            <RechartsLegend 
                              wrapperStyle={{ fontSize: "10px", fontWeight: "bold", paddingTop: "10px" }} 
                            />
                            <ReferenceLine y={20} stroke="#ef4444" strokeDasharray="3 3" />
                            <Bar dataKey="IAT-1" fill="#003966" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="IAT-2" fill="#0066b2" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="IAT-3" fill="#b08d57" radius={[4, 4, 0, 0]} />
                          </RechartsBarChart>
                        )}
                      </ResponsiveContainer>
                    </div>

                    <p className="text-[10px] text-gray-500 text-center font-semibold font-mono bg-slate-50 border border-gray-150 p-2.5 rounded">
                      💡 <strong>Active Drilldown:</strong> The red dashed horizontal reference line marks the <span className="text-rose-600 font-bold">Passing Benchmark limit of 20 marks</span>. Values tracing under this line represent target candidates for remedial planning.
                    </p>
                  </div>

                  {/* Multi-test Comparison Chart Area (Using elegant customizable HTML bar charts) */}
                  <div className="bg-[#faf9f8] border border-[#d2d0ce] rounded-lg p-5 space-y-4">
                    <div>
                      <h4 className="text-xs font-black text-[#252423] uppercase tracking-wider font-sans">
                        Subject-wise Progressive Evaluation Visualizer Card
                      </h4>
                      <p className="text-[10px] text-gray-500 font-semibold font-mono mt-0.5">
                        Interactive Bars represent subject-wise performance across: IAT-1, IAT-2, and IAT-3. Maximum scale of 50.
                      </p>
                    </div>

                    {/* Chart list */}
                    <div className="space-y-4 pt-1">
                      {subjectAverages.map((sub, sIdx) => {
                        const isLowest = sub.name === lowestSubject?.name;
                        return (
                          <div key={sIdx} className="space-y-1.5">
                            
                            {/* Subject titles details */}
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className="text-gray-800 flex items-center gap-1.5 font-semibold">
                                <span className={`w-2.5 h-2.5 rounded-full ${isLowest ? "bg-amber-500 animate-pulse" : "bg-blue-650"}`} />
                                <span className={isLowest ? "font-black text-amber-950 underline" : ""}>{sub.name}</span>
                                {isLowest && (
                                  <span className="bg-amber-500/10 text-amber-950 font-black text-[9px] uppercase px-1.5 py-0.5 rounded border border-amber-300">
                                    Lowest Scoring Subject
                                  </span>
                                )}
                              </span>
                              <span className="text-[10px] text-blue-700 bg-blue-50/30 border border-blue-200/50 px-2 py-0.5 rounded font-mono font-black">
                                Avg: {sub.avg}/50
                              </span>
                            </div>

                            {/* Chart Bar Segments representation */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white border border-[#eae9e8] p-2.5 rounded">
                              {/* IAT-1 Bar */}
                              <div>
                                <div className="flex justify-between text-[9px] font-extrabold text-gray-400 uppercase font-mono">
                                  <span>IAT-1 Score</span>
                                  <span className={sub.m1 < 20 ? "text-rose-600 font-extrabold" : "text-gray-700 font-bold"}>{sub.m1}/50</span>
                                </div>
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-1">
                                  <div 
                                    className={`h-full ${sub.m1 < 20 ? "bg-rose-500 animate-pulse" : "bg-[#003966]"}`} 
                                    style={{ width: `${(sub.m1 / 50) * 100}%` }} 
                                  />
                                </div>
                              </div>

                              {/* IAT-2 Bar */}
                              <div>
                                <div className="flex justify-between text-[9px] font-extrabold text-gray-400 uppercase font-mono">
                                  <span>IAT-2 Score</span>
                                  <span className={sub.m2 < 20 ? "text-rose-600 font-extrabold" : "text-gray-700 font-bold"}>{sub.m2}/50</span>
                                </div>
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-1">
                                  <div 
                                    className={`h-full ${sub.m2 < 20 ? "bg-rose-500 animate-pulse" : "bg-[#0066b2]"}`} 
                                    style={{ width: `${(sub.m2 / 50) * 100}%` }} 
                                  />
                                </div>
                              </div>

                              {/* IAT-3 Bar */}
                              <div>
                                <div className="flex justify-between text-[9px] font-extrabold text-gray-400 uppercase font-mono">
                                  <span>IAT-3 Score</span>
                                  <span className={sub.m3 < 20 ? "text-rose-600 font-extrabold" : "text-gray-700 font-bold"}>{sub.m3}/50</span>
                                </div>
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-1">
                                  <div 
                                    className={`h-full ${sub.m3 < 20 ? "bg-rose-500 animate-pulse" : "bg-[#b08d57]"}`} 
                                    style={{ width: `${(sub.m3 / 50) * 100}%` }} 
                                  />
                                </div>
                              </div>
                            </div>

                          </div>
                        );
                      })}
                    </div>

                  </div>

                </div>

              </div>

              {/* Power BI Window Status Bar */}
              <div className="bg-[#252423] text-gray-300 border-t border-[#d2d0ce]/10 px-4 py-1.5 flex items-center justify-between shrink-0 select-none text-[9.5px] font-mono">
                <div className="flex items-center gap-3">
                  <span>Page 1 of 1</span>
                  <span>Filtered visual selection</span>
                </div>
                <div className="flex items-center gap-1 text-[#f2c811] font-black">
                  <span>✔ Dataset synchronized: 100% stable</span>
                </div>
              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
}
