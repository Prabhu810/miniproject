/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { BookOpen, CheckSquare, Plus, Minus, HelpCircle, GraduationCap } from "lucide-react";
import { motion } from "motion/react";

interface SubjectSyllabus {
  id: string;
  code: string;
  name: string;
  units: { name: string; topic: string; completed: boolean }[];
  lecturesTotal: number;
  lecturesAttended: number;
}

interface SyllabusViewProps {
  role: "student" | "teacher";
  attendancePct: number;
  updateAttendancePct: (pct: number) => void;
}

export default function SyllabusView({ role, attendancePct, updateAttendancePct }: SyllabusViewProps) {
  // Setup detailed MCA Sem II subject lists
  const [subjects, setSubjects] = useState<SubjectSyllabus[]>([
    {
      id: "ds",
      code: "MCA-201",
      name: "Data Structures (DS)",
      units: [
        { name: "Unit I", topic: "Asymptotic Notation, Array representations, Linked lists", completed: true },
        { name: "Unit II", topic: "Stacks, Queues, Circular and Double-ended queues", completed: true },
        { name: "Unit III", topic: "Binary Search Trees, AVL Trees, B-Trees and Heap Sort", completed: false },
        { name: "Unit IV", topic: "Graph Search: BFS, DFS, Dijkstra Shortest Path, Prim's algorithms", completed: false },
        { name: "Unit V", topic: "Hashing collision methods, Map structures", completed: false },
      ],
      lecturesTotal: 30,
      lecturesAttended: 24, // 80%
    },
    {
      id: "ml",
      code: "MCA-202",
      name: "Machine Learning (ML)",
      units: [
        { name: "Unit I", topic: "Supervised vs Unsupervised, Regression, Gradient Descent", completed: true },
        { name: "Unit II", topic: "Classification: Logistic Regression, Support Vector Machines", completed: true },
        { name: "Unit III", topic: "Decision Trees, Random Forests, Ensemble Classifiers", completed: false },
        { name: "Unit IV", topic: "Clustering Algorithms: K-Means, DBSCAN, Hierarchical clustering", completed: false },
        { name: "Unit V", topic: "Neural Networks basics, feedforward, backpropagation", completed: false },
      ],
      lecturesTotal: 35,
      lecturesAttended: 26, // 74.2%
    },
    {
      id: "java",
      code: "MCA-203",
      name: "Advanced Java",
      units: [
        { name: "Unit I", topic: "Generic types, Collections Framework, Multithreading", completed: true },
        { name: "Unit II", topic: "Java Input/Output stream filters, Serialization, Socket details", completed: true },
        { name: "Unit III", topic: "Java Database Connectivity (JDBC), Transaction boundaries", completed: true },
        { name: "Unit IV", topic: "Servlet API, Lifecycle, Requests parameters, JSP standard tags", completed: false },
        { name: "Unit V", topic: "Enterprise JavaBeans (EJB), Spring MVC setup overview", completed: false },
      ],
      lecturesTotal: 28,
      lecturesAttended: 22, // 78.5%
    },
    {
      id: "se",
      code: "MCA-204",
      name: "Software Engineering (SE)",
      units: [
        { name: "Unit I", topic: "Software process models: Waterfall, Spiral, Agile methodologies (Scrum)", completed: true },
        { name: "Unit II", topic: "Requirement Analysis, SRS Standards, Use cases", completed: true },
        { name: "Unit III", topic: "COCOMO estimation models, cyclomatic complexity metric", completed: true },
        { name: "Unit IV", topic: "Black box testing, Boundary value selection, White box matrices", completed: false },
        { name: "Unit V", topic: "Software Maintenance, Version Git control systems", completed: false },
      ],
      lecturesTotal: 25,
      lecturesAttended: 18, // 72%
    },
    {
      id: "web",
      code: "MCA-205",
      name: "Web Technologies (web)",
      units: [
        { name: "Unit I", topic: "HTML5 structural elements, CSS3 variables, layouts", completed: true },
        { name: "Unit II", topic: "Modern ES6 Javascript execution, Promises, Async/Await APIs", completed: true },
        { name: "Unit III", topic: "Document Object Model manipulation, Events listening patterns", completed: true },
        { name: "Unit IV", topic: "React Components, Props, State hook bindings, Virtual DOM nodes", completed: true },
        { name: "Unit V", topic: "Node.js environment, REST APIs, JSON data transfer standards", completed: false },
      ],
      lecturesTotal: 32,
      lecturesAttended: 25, // 78.1%
    },
  ]);

  // Handle toggling the syllabus unit completed state
  const handleToggleUnit = (subjectIndex: number, unitIndex: number) => {
    if (role !== "teacher") return;
    const updated = [...subjects];
    updated[subjectIndex].units[unitIndex].completed = !updated[subjectIndex].units[unitIndex].completed;
    setSubjects(updated);
  };

  // Adjust lectures and recalculate aggregate attendance
  const handleAdjustLectures = (subjectIndex: number, amount: number) => {
    if (role !== "teacher") return;
    const updated = [...subjects];
    const sub = updated[subjectIndex];
    const newAttended = sub.lecturesAttended + amount;

    // Boundary criteria checking
    if (newAttended >= 0 && newAttended <= sub.lecturesTotal) {
      sub.lecturesAttended = newAttended;
      setSubjects(updated);

      // Recalculate total aggregate attendance percentage
      let totalAttended = 0;
      let totalLectures = 0;
      updated.forEach((s) => {
        totalAttended += s.lecturesAttended;
        totalLectures += s.lecturesTotal;
      });

      const newAggregate = (totalAttended / totalLectures) * 100;
      updateAttendancePct(newAggregate);
    }
  };

  const isTeacher = role === "teacher";

  return (
    <div id="syllabus-view-root" className="space-y-6">
      {/* Attendance Header Summary Card */}
      <div id="attendance-summary-banner" className="grid grid-cols-1 md:grid-cols-3 bg-white p-5 rounded-lg border border-gray-150 shadow-sm gap-4 items-center">
        <div className="md:col-span-2">
          <h2 className="text-sm font-extrabold uppercase text-gray-800 tracking-wider">
            {isTeacher ? "MCA Semester II Syllabus coverage Manager" : "MCA Semester II Syllabus Coverage & Progress Review"}
          </h2>
          <p className="text-xs text-gray-500 mt-1 font-medium leading-relaxed">
            {isTeacher 
              ? "As Faculty Advisor, toggle the completion checkboxes on course subjects below to record syllabus coverage." 
              : "View curriculum progression checked and certified by your faculty advisors. Toggling or editing these topics is restricted to authorized teaching advisors only."}
          </p>
        </div>
        <div className="bg-gray-50 p-4 border border-gray-200 rounded text-center">
          <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">
            Aggregated Attendance
          </span>
          <span id="aggregated-attendance-pct" className={`text-2xl font-black block mt-1 ${attendancePct >= 75 ? "text-green-600" : "text-amber-600 animate-pulse"}`}>
            {attendancePct.toFixed(2)}%
          </span>
          <span className="text-[10px] font-bold text-gray-500 mt-1 block">
            {attendancePct >= 75 ? "✓ Satisfies Requirements" : "⚠ Critically Low (Required 75%)"}
          </span>
        </div>
      </div>

      {/* Grid of Subjects */}
      <div id="subjects-list" className="grid grid-cols-1 gap-6">
        {subjects.map((sub, sIdx) => {
          const completedCount = sub.units.filter((u) => u.completed).length;
          const coveredPct = (completedCount / sub.units.length) * 100;
          const classAttendancePct = (sub.lecturesAttended / sub.lecturesTotal) * 100;

          return (
            <div
              id={`syllabus-subject-card-${sub.id}`}
              key={sub.id}
              className="bg-white rounded-lg border border-gray-150 shadow-sm overflow-hidden"
            >
              {/* Header block */}
              <div className="bg-gray-50 border-b border-gray-150 px-4 py-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <span className="text-[10px] bg-slate-200 text-slate-800 font-extrabold px-1.5 py-0.5 rounded tracking-wider mr-2">
                    {sub.code}
                  </span>
                  <h3 className="inline text-xs font-bold text-gray-800 uppercase tracking-wider">
                    {sub.name}
                  </h3>
                </div>
                             {/* Embedded Subject-wise Attendance controller - clean read-only view */}
                <div className="flex items-center gap-2 text-xs bg-gray-50/70 py-1.5 px-3 border border-gray-150 rounded">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Attendance:</span>
                  <span className="font-black text-gray-800 font-mono">
                    {sub.lecturesAttended}/{sub.lecturesTotal} ({classAttendancePct.toFixed(1)}%)
                  </span>
                </div>
              </div>

              {/* Sub contents */}
              <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Course Unit Checklist */}
                <div className="md:col-span-2 space-y-2.5">
                  <h4 className="text-[10px] font-extrabold text-blue-700 uppercase tracking-widest flex items-center gap-1.5 mb-3">
                    <CheckSquare className="w-3.5 h-3.5" /> Topics Syllabus Coverage Check
                  </h4>
                  <div className="space-y-2">
                    {sub.units.map((unit, uIdx) => (
                      <div
                        id={`syllabus-unit-row-${sub.id}-${uIdx}`}
                        key={uIdx}
                        onClick={() => {
                          if (isTeacher) {
                            handleToggleUnit(sIdx, uIdx);
                          }
                        }}
                        className={`p-2.5 rounded border text-xs flex items-start gap-2.5 transition-all duration-100 ${
                          isTeacher 
                            ? "cursor-pointer hover:border-gray-300" 
                            : "cursor-default"
                        } ${
                          unit.completed
                            ? "bg-emerald-50/40 border-emerald-150 text-gray-600 animate-pulse-once"
                            : "bg-white border-gray-200 text-gray-800"
                        }`}
                      >
                        <input
                          id={`syllabus-unit-checkbox-${sub.id}-${uIdx}`}
                          type="checkbox"
                          checked={unit.completed}
                          disabled={!isTeacher}
                          onChange={() => {}} // Controlled via row click
                          className={`mt-0.5 pointer-events-none text-emerald-650 focus:ring-emerald-500 rounded border-gray-300 ${!isTeacher ? 'opacity-80' : ''}`}
                        />
                        <div>
                          <span className="font-extrabold uppercase text-[10px] text-gray-400 block tracking-wider leading-none mb-1">
                            {unit.name}
                          </span>
                          <span className="font-semibold">{unit.topic}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Progress Indicators and Side notes */}
                <div className="space-y-4 bg-gray-50/50 p-4 border border-gray-150 rounded">
                  <h4 className="text-[10px] font-extrabold text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" /> Syllabus Metric
                  </h4>
                  
                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-gray-600 mb-1">
                      <span>Course Covered</span>
                      <span>{coveredPct.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                      <div
                        id={`syllabus-progress-bar-${sub.id}`}
                        style={{ width: `${coveredPct}%` }}
                        className="bg-emerald-500 h-full transition-all duration-300"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 text-[11px] text-gray-500 leading-relaxed font-semibold">
                    <div className="flex justify-between border-b border-gray-200/60 pb-1.5">
                      <span>Total Syllabus Units</span>
                      <span className="text-gray-800 font-bold">{sub.units.length} Units</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200/60 pb-1.5">
                      <span>Completed Units</span>
                      <span className="text-gray-800 font-bold">{completedCount} Completed</span>
                    </div>
                    <div className="flex justify-between pb-1">
                      <span>Attendance Grade</span>
                      <span className={`font-bold ${classAttendancePct >= 90 ? "text-green-600" : classAttendancePct >= 75 ? "text-blue-600" : "text-amber-500"}`}>
                        {classAttendancePct >= 90 ? "Excellent (A+)" : classAttendancePct >= 75 ? "Satisfactory (B)" : "Defaulter Risk (F)"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
