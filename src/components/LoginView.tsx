/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Sparkles, GraduationCap, User, ShieldAlert, CheckCircle, ArrowRight, BookOpen, Key } from "lucide-react";

interface LoginViewProps {
  onLoginSuccess: (role: "student" | "teacher", email: string) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [activeTab, setActiveTab] = useState<"student" | "teacher">("student");
  
  // Custom credential local states with default prefilled credentials for seamless login
  const [studentEmail, setStudentEmail] = useState("prabhukumarbv87@gmail.com");
  const [studentPass, setStudentPass] = useState("password123");
  
  const [teacherEmail, setTeacherEmail] = useState("anish.sharma@college.edu");
  const [teacherPass, setTeacherPass] = useState("password123");
  
  const [errorText, setErrorText] = useState<string | null>(null);
  const [successText, setSuccessText] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);

    if (activeTab === "student") {
      if (!studentEmail.trim() || !studentEmail.includes("@")) {
        setErrorText("Please provide a valid Student Email Address.");
        return;
      }
      setSuccessText("Pre-authorization checked! Redirecting to student dashboard...");
      setTimeout(() => {
        onLoginSuccess("student", studentEmail.trim());
      }, 700);
    } else {
      if (!teacherEmail.trim() || !teacherEmail.includes("@")) {
        setErrorText("Please provide a valid Faculty Email Address.");
        return;
      }
      setSuccessText("Faculty clearance confirmed! Fetching advisor control panels...");
      setTimeout(() => {
        onLoginSuccess("teacher", teacherEmail.trim());
      }, 700);
    }
  };

  return (
    <div id="login-layout-container" className="min-h-screen bg-[#fafbfc] flex items-center justify-center p-4 antialiased animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-xl border border-gray-150 shadow-lg overflow-hidden flex flex-col">
        {/* Branding banner background design */}
        <div className="bg-[#003966] text-white p-6 relative overflow-hidden">
          {/* Subtle graphical background pattern circles */}
          <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-[#004e8c]/40 pointer-events-none" />
          <div className="absolute -left-12 -top-12 w-32 h-32 rounded-full bg-[#002b4d]/40 pointer-events-none" />
          
          <div className="relative z-10 flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-[#bfdbfe]" />
            <span className="text-[10px] font-black tracking-widest uppercase text-blue-150">STUDENT & ADVISOR INTRANET</span>
          </div>
          <h1 id="login-portal-title" className="relative z-10 text-xl font-black uppercase tracking-wide leading-tight">
            Nexus Campus Portal
          </h1>
          <p className="relative z-10 text-xs text-blue-100 font-semibold mt-1">
            Access courses, real-time syllabus tracking, leaves, library issued logs and direct advisor counseling.
          </p>
        </div>

        {/* Tab Role Switch Button Row */}
        <div id="login-role-selector" className="grid grid-cols-2 bg-gray-50 border-b border-gray-150 p-2 gap-1.5 text-xs font-black tracking-wider uppercase">
          <button
            id="login-tab-student"
            type="button"
            onClick={() => {
              setActiveTab("student");
              setErrorText(null);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded cursor-pointer transition-all duration-150 ${
              activeTab === "student"
                ? "bg-[#0066b2] text-white shadow-xs"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <User className="w-4 h-4" /> STUDENT CENTRAL
          </button>
          <button
            id="login-tab-teacher"
            type="button"
            onClick={() => {
              setActiveTab("teacher");
              setErrorText(null);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded cursor-pointer transition-all duration-150 ${
              activeTab === "teacher"
                ? "bg-slate-800 text-white shadow-xs"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <GraduationCap className="w-4 h-4" /> FACULTY PORTAL
          </button>
        </div>

        {/* Action center wrapper */}
        <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
          {/* Status alerts */}
          {errorText && (
            <div id="login-error-toast" className="p-3 bg-rose-50 border border-rose-150 text-rose-700 rounded text-xs font-semibold flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{errorText}</span>
            </div>
          )}

          {successText && (
            <div id="login-success-toast" className="p-3 bg-emerald-50 border border-emerald-150 text-emerald-800 rounded text-xs font-semibold flex items-start gap-2.5 animate-pulse">
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
              <span>{successText}</span>
            </div>
          )}

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-gray-750">
            {activeTab === "student" ? (
              /* Student Inputs code */
              <div id="login-form-student-fields" className="space-y-4">
                <div>
                  <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      id="login-input-student-email"
                      type="email"
                      placeholder="e.g. s1.student@college.edu"
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white font-sans font-semibold text-gray-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">
                    Password
                  </label>
                  <input
                    id="login-input-student-pass"
                    type="password"
                    placeholder="••••••••"
                    value={studentPass}
                    onChange={(e) => setStudentPass(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                  />
                </div>
              </div>
            ) : (
              /* Faculty/Teacher Inputs code */
              <div id="login-form-teacher-fields" className="space-y-4">
                <div>
                  <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">
                    Email Address
                  </label>
                  <input
                    id="login-input-teacher-email"
                    type="email"
                    placeholder="e.g. t1.faculty@college.edu"
                    value={teacherEmail}
                    onChange={(e) => setTeacherEmail(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white font-sans font-semibold text-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">
                    Password
                  </label>
                  <input
                    id="login-input-teacher-pass"
                    type="password"
                    placeholder="••••••••"
                    value={teacherPass}
                    onChange={(e) => setTeacherPass(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                  />
                </div>
              </div>
            )}

            <button
              id="login-btn-submit"
              type="submit"
              className={`w-full flex items-center justify-center gap-1.5 text-white font-bold py-2.5 rounded transition-all cursor-pointer shadow-xs ${
                activeTab === "student" ? "bg-[#0066b2] hover:bg-[#005594]" : "bg-slate-800 hover:bg-slate-900"
              }`}
            >
              Sign In to Your Workspace <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Institutional footer line */}
        <div className="bg-gray-50 p-3.5 border-t border-gray-150 text-center text-[9px] text-gray-400 font-extrabold uppercase tracking-widest">
          SYSTEM SECURE INTRA-PORTAL &bull; STABILIZED VER v4.19
        </div>
      </div>
    </div>
  );
}
