/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Gauge,
  User,
  BookOpen,
  Calendar,
  Clock,
  Library,
  CreditCard,
  FileText,
  Building,
  UserCheck,
  MessageSquare,
  LogOut,
  GraduationCap,
  Users,
  Sparkles,
  Brain
} from "lucide-react";
import { SidebarTab, StudentProfile, TeacherProfile } from "../types";

interface SidebarProps {
  activeTab: SidebarTab;
  setActiveTab: (tab: SidebarTab) => void;
  profile: StudentProfile;
  teacherProfile: TeacherProfile;
  role: "student" | "teacher";
  issuedBooksCount: number;
  onLogout: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  profile,
  teacherProfile,
  role,
  issuedBooksCount,
  onLogout,
}: SidebarProps) {
  const isStudent = role === "student";

  const menuItems = isStudent
    ? [
        { id: "DASHBOARD" as SidebarTab, label: "DASHBOARD", icon: Gauge },
        { id: "PREPARATION" as SidebarTab, label: "PREPARATION", icon: Brain },
        { id: "PROFILE" as SidebarTab, label: "PROFILE", icon: User },
        { id: "STUDENTS" as SidebarTab, label: "STUDENTS DIRECTORY", icon: Users },
        { id: "SYLLABUS" as SidebarTab, label: "SYLLABUS", icon: BookOpen },
        { id: "CALENDAR" as SidebarTab, label: "FACULTY EVENTS", icon: Calendar },
        { id: "TIME TABLE" as SidebarTab, label: "TIME TABLE", icon: Clock },
        { id: "ATTENDANCE" as SidebarTab, label: "ATTENDANCE", icon: FileText },
      ]
    : [
        { id: "DASHBOARD" as SidebarTab, label: "DASHBOARD", icon: Gauge },
        { id: "AI PREP" as SidebarTab, label: "EXAM SECTION", icon: Sparkles },
        { id: "PROFILE" as SidebarTab, label: "FACULTY PROFILE", icon: GraduationCap },
        { id: "STUDENTS" as SidebarTab, label: "STUDENTS REGISTRY", icon: Users },
        { id: "ATTENDANCE" as SidebarTab, label: "MARK ATTENDANCE", icon: FileText },
        { id: "SYLLABUS" as SidebarTab, label: "SYLLABUS UPDATES", icon: BookOpen },
        { id: "CALENDAR" as SidebarTab, label: "CALENDAR PLANNER", icon: Calendar },
        { id: "TIME TABLE" as SidebarTab, label: "TIME TABLE", icon: Clock },
        { id: "CONTACT MENTOR" as SidebarTab, label: "STUDENT COUNSELING", icon: UserCheck },
        { id: "BLOGS" as SidebarTab, label: "BLOGS", icon: MessageSquare },
      ];

  return (
    <aside id="sidebar-container" className="w-full md:w-64 flex-shrink-0 bg-white border-r border-gray-100 flex flex-col md:h-screen sticky top-0 overflow-y-auto">
      {/* Dynamic Profile Card based on Active Role */}
      <div id="sidebar-profile-card" className="p-4 border-b border-gray-100 bg-gray-50/50">
        <div className="flex items-start gap-3">
          <div className="w-16 h-16 rounded overflow-hidden border border-gray-200 bg-gray-200 flex-shrink-0 shadow-sm relative flex items-center justify-center">
            {isStudent ? (
              profile.avatar ? (
                <img
                  id="student-avatar"
                  src={profile.avatar}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  id="student-avatar"
                  src="/src/assets/images/student_avatar_1780675127610.png"
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(profile.name)}&backgroundColor=0275d8`;
                  }}
                />
              )
            ) : (
              teacherProfile.avatar ? (
                <img
                  id="teacher-avatar"
                  src={teacherProfile.avatar}
                  alt={teacherProfile.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#334155] flex items-center justify-center text-white font-extrabold uppercase text-lg">
                  {teacherProfile.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
              )
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h2 id="profile-student-name" className="text-sm font-bold text-gray-800 uppercase tracking-tight leading-tight truncate">
              {isStudent ? profile.name : teacherProfile.name}
            </h2>
            {isStudent ? (
              <div className="mt-1.5 space-y-0.5 text-[11px] text-gray-500 font-medium">
                <p>Roll No. : {profile.rollNo}</p>
                <p>{profile.sem}</p>
                <p>{profile.course}</p>
                <p>Sec-B</p>
              </div>
            ) : (
              <div className="mt-1.5 space-y-0.5 text-[11px] text-gray-500 font-medium">
                <p className="font-bold text-slate-700">{teacherProfile.role}</p>
                <p className="truncate text-[10px]">{teacherProfile.dept}</p>
                <p>Room: {teacherProfile.cabin}</p>
                <span className="inline-block mt-1 px-1.5 py-0.5 bg-slate-800 text-white rounded-[3px] text-[9px] font-bold">FACULTY</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav id="sidebar-nav" className="flex-1 py-3 px-2 space-y-0.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              id={`nav-item-${item.id.toLowerCase().replace(" ", "-")}`}
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded text-xs font-bold transition-all duration-150 text-left cursor-pointer ${
                isActive
                  ? "bg-[#0066b2] text-white shadow-sm shadow-[#0066b2]/10"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-white" : "text-gray-500"}`} />
              <span className="uppercase tracking-wider">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Logout Session Button base */}
      <div className="p-3 border-t border-gray-100">
        <button
          id="sidebar-btn-logout"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-rose-250 hover:border-rose-350 bg-rose-50/20 hover:bg-rose-50 text-rose-700 text-xs font-bold rounded cursor-pointer transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" /> SIGN OUT SESSIONS
        </button>
      </div>
    </aside>
  );
}
