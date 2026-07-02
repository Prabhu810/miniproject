/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Bell,
  Calendar,
  Layers,
  CheckCircle,
  Briefcase,
  Clock,
  Eye,
  PlusCircle,
  X,
  FileText,
  Pin,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Announcement, Task, SidebarTab } from "../types";

interface DashboardViewProps {
  setActiveTab: (tab: SidebarTab) => void;
  announcements: Announcement[];
  addAnnouncement: (title: string, content: string, category: Announcement["category"]) => void;
  tasks: Task[];
  toggleTask: (id: string) => void;
  attendancePct: number;
  role?: "student" | "teacher";
  pendingLeavesCount?: number;
  calendarEvents?: any[];
  studentName?: string;
}

export default function DashboardView({
  setActiveTab,
  announcements,
  addAnnouncement,
  tasks,
  toggleTask,
  attendancePct,
  role = "student",
  pendingLeavesCount = 1,
  calendarEvents = [],
  studentName = "Prabhu Kumar B V",
}: DashboardViewProps) {
  const [showCompose, setShowCompose] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [composeTitle, setComposeTitle] = useState("");
  const [composeContent, setComposeContent] = useState("");
  const [composeCategory, setComposeCategory] = useState<Announcement["category"]>("General");

  const isStudent = role === "student";
  const studentFirstName = studentName.split(" ")[0];

  // Schedule sessions depending on role
  const scheduleSessions = isStudent ? [
    { time: "08:00 AM-09:00 AM", subject: "ML", room: "Lab-304", teacher: "Prof. S. Ranganathan" },
    { time: "09:00 AM-10:00 AM", subject: "SE", room: "Classroom 10", teacher: "Ms. Divya K." },
    { time: "10:20 AM-11:20 AM", subject: "DS", room: "Lab-203", teacher: "Dr. Anish Sharma" },
    { time: "11:20 AM-12:20 PM", subject: "Java", room: "Lab-206", teacher: "Prof. Srinivas G." },
    { time: "01:00 PM-02:00 PM", subject: "web", room: "Web Lab 1", teacher: "Mr. B.V. Babu" },
    { time: "02:00 PM-03:00 PM", subject: "ML", room: "Lab-304", teacher: "Prof. S. Ranganathan" },
  ] : [
    { time: "08:00 AM-09:30 AM", subject: "DS Research", room: "Seminar Hall", teacher: "Dr. Anish Sharma" },
    { time: "10:20 AM-11:20 AM", subject: "DS Lecture", room: "Lab-203", teacher: `${studentFirstName}'s Section` },
    { time: "11:20 AM-12:20 PM", subject: "Syllabus Review", room: "Office cabin", teacher: "Dept Committee" },
    { time: "01:00 PM-02:30 PM", subject: "Student counseling", room: "Lab-203", teacher: "Advisory Slot" },
    { time: "03:00 PM-04:00 PM", subject: "Staff Assembly", room: "Board Room", teacher: "HOD office" },
  ];

  // Active tasks count
  const pendingTasksCount = tasks.filter((t) => !t.completed).length;

  // Handles submitting the compose form
  const handleComposeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeTitle || !composeContent) return;
    addAnnouncement(composeTitle, composeContent, composeCategory);
    setComposeTitle("");
    setComposeContent("");
    setComposeCategory("General");
    setShowCompose(false);
  };

  const studentStats = [
    {
      id: "announcements-card",
      title: "Announcements",
      value: announcements.length,
      bg: "bg-[#800000]",
      icon: Bell,
      onClick: () => {
        const bulletinBoardEl = document.getElementById("bulletin-board-container");
        if (bulletinBoardEl) {
          bulletinBoardEl.scrollIntoView({ behavior: "smooth" });
        }
      },
    },
    {
      id: "attendance-card",
      title: "Attendance",
      value: `${attendancePct.toFixed(2)}%`,
      bg: "bg-[#b08d57]",
      icon: TrendingUp,
      status: attendancePct >= 75 ? "On Track" : "Low Attendance",
      onClick: () => setActiveTab("ATTENDANCE"),
    },
    {
      id: "assessment-card",
      title: "Assessment",
      value: "2",
      bg: "bg-[#4f448c]",
      icon: Layers,
      onClick: () => setActiveTab("TIME TABLE"),
    },
    {
      id: "calendar-card",
      title: "Faculty Events",
      value: `${calendarEvents.length} Notices`,
      bg: "bg-[#3b7197]",
      icon: Calendar,
      onClick: () => setActiveTab("CALENDAR"),
    },
    {
      id: "placement-card",
      title: "Placement",
      value: "4",
      bg: "bg-[#007a53]",
      icon: Briefcase,
      onClick: undefined,
    },
  ];

  const teacherStats = [
    {
      id: "announcements-card",
      title: "Circulars",
      value: announcements.length,
      bg: "bg-[#800000]",
      icon: Bell,
      onClick: () => {
        const bulletinBoardEl = document.getElementById("bulletin-board-container");
        if (bulletinBoardEl) {
          bulletinBoardEl.scrollIntoView({ behavior: "smooth" });
        }
      },
    },
    {
      id: "attendance-card",
      title: "Class Average",
      value: "79.80%",
      bg: "bg-[#b08d57]",
      icon: TrendingUp,
      status: "Safe Zone",
      onClick: undefined,
    },
    {
      id: "assessment-card",
      title: "Leaves Audit",
      value: pendingLeavesCount,
      bg: "bg-[#4f448c]",
      icon: FileText,
      onClick: undefined,
    },
    {
      id: "calendar-card",
      title: "My Schedules",
      value: `${calendarEvents.length} Active`,
      bg: "bg-[#3b7197]",
      icon: Calendar,
      onClick: () => {
        setActiveTab("CALENDAR");
      },
    },
    {
      id: "placement-card",
      title: "Enrolled",
      value: "45 Students",
      bg: "bg-[#007a53]",
      icon: Briefcase,
      onClick: () => setActiveTab("CONTACT MENTOR"),
    },
  ];

  const stats = isStudent ? studentStats : teacherStats;

  return (
    <div id="dashboard-view-root" className="space-y-6">
      {/* 5-Column Stats Widget Row */}
      <div id="stats-grid" className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              id={stat.id}
              key={stat.id}
              onClick={stat.onClick}
              className={`bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden flex flex-col justify-between transition-all duration-200 ${
                stat.onClick
                  ? "hover:shadow-md cursor-pointer hover:scale-[1.01]"
                  : "cursor-default"
              }`}
            >
              <div className="p-4 flex justify-between items-center">
                <span className="text-3xl font-extrabold text-gray-800 tracking-tight">
                  {stat.value}
                </span>
                <Icon className="w-5 h-5 text-gray-400" />
              </div>
              <div className={`p-2.5 ${stat.bg} text-center`}>
                <span className="text-xs uppercase font-extrabold text-white tracking-widest">
                  {stat.title}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Today's Schedule Interactive Block */}
      <div id="todays-schedule-card" className="bg-white rounded-lg border border-gray-150 shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 p-4 bg-gray-50 border-b border-gray-150">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-blue-200 text-blue-700 bg-blue-50/50 text-[11px] font-bold uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5" />
            TODAY'S SCHEDULE
          </span>
        </div>
        
        {/* Responsive Horizontal/Vertical list */}
        <div id="schedule-timeline-container" className="overflow-x-auto">
          <div className="min-w-[700px] flex md:grid md:grid-cols-6 border-b border-gray-100 divide-x divide-gray-100">
            {scheduleSessions.map((session, index) => {
              const [startTime] = session.time.split("-");
              return (
                <div
                  id={`schedule-item-${index}`}
                  key={index}
                  className="flex-1 p-4 text-center hover:bg-gray-50/70 transition-all duration-150 group cursor-pointer relative"
                >
                  <span className="text-[10px] text-gray-400 font-bold block mb-1 group-hover:text-blue-500 transition-colors">
                    {session.time}
                  </span>
                  <div className="text-sm font-extrabold text-gray-800 tracking-wide uppercase">
                    {session.subject}
                  </div>
                  <div className="mt-2 text-[10px] text-gray-500 font-semibold flex items-center justify-center gap-1">
                    <span className="px-1.5 py-0.5 rounded bg-gray-100/80 group-hover:bg-blue-50 text-gray-600 group-hover:text-blue-700">
                      {session.room}
                    </span>
                  </div>
                  <div className="mt-1 text-[9px] text-gray-400 italic">
                    {session.teacher}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Dynamic Grid: Bulletin Board and Faculty Planned Events */}
      <div id="dashboard-bottom-grid" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Bulletin Board Section */}
        <div id="bulletin-board-container" className="lg:col-span-2 bg-white rounded-lg border border-gray-150 shadow-sm overflow-hidden">
          {/* Header Ribbon */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3.5 bg-blue-50/40 border-b border-gray-150 gap-2.5">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 px-3 py-1 text-blue-800 bg-blue-150/40 text-[11px] font-bold uppercase tracking-wider rounded">
                <Pin className="w-3.5 h-3.5 text-blue-600 rotate-45" />
                BULLETIN BOARD
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold">
              <button
                id="bulletin-btn-view-all"
                onClick={() => {
                  setFilterCategory("All");
                }}
                className="flex items-center gap-1 bg-white hover:bg-gray-150 border border-gray-250 py-1.5 px-3 rounded text-gray-700 font-bold tracking-tight cursor-pointer shadow-xs"
              >
                <Eye className="w-3.5 h-3.5" /> View All Posts
              </button>
              <button
                id="bulletin-btn-compose"
                onClick={() => setShowCompose(!showCompose)}
                className="flex items-center gap-1 bg-[#0066b2] hover:bg-[#005594] text-white py-1.5 px-3 rounded font-bold tracking-tight cursor-pointer shadow-xs"
              >
                <PlusCircle className="w-3.5 h-3.5" /> Compose
              </button>
            </div>
          </div>

          {/* Compose Form slide */}
          <AnimatePresence>
            {showCompose && (
              <motion.div
                id="compose-post-form"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden border-b border-gray-150 bg-gray-50/50"
              >
                <form onSubmit={handleComposeSubmit} className="p-4 space-y-3 max-w-2xl">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-bold text-gray-700 uppercase tracking-widest">
                      Create New Announcement
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowCompose(false)}
                      className="p-1 rounded-full hover:bg-gray-200 text-gray-400"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-extrabold text-gray-500 uppercase mb-1">
                        Title
                      </label>
                      <input
                        id="compose-title"
                        type="text"
                        required
                        placeholder="e.g. Mid-semester Exam Schedule Update"
                        value={composeTitle}
                        onChange={(e) => setComposeTitle(e.target.value)}
                        className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-gray-500 uppercase mb-1">
                        Category
                      </label>
                      <select
                        id="compose-category"
                        value={composeCategory}
                        onChange={(e) => setComposeCategory(e.target.value as Announcement["category"])}
                        className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                      >
                        <option value="General">General</option>
                        <option value="Academic">Academic</option>
                        <option value="Event">Event</option>
                        <option value="Placement">Placement</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-extrabold text-gray-500 uppercase mb-1">
                      Announcement Details
                    </label>
                    <textarea
                      id="compose-content"
                      required
                      rows={3}
                      placeholder="Provide details about the circular/post..."
                      value={composeContent}
                      onChange={(e) => setComposeContent(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-1.5">
                    <button
                      type="button"
                      onClick={() => setShowCompose(false)}
                      className="px-3.5 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-200 rounded cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded cursor-pointer"
                    >
                      Post Circular
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Categories Tab Pill Selector */}
          <div className="p-3 border-b border-gray-100 flex gap-2 overflow-x-auto text-[10px] uppercase font-extrabold tracking-wider">
            {["All", "Academic", "Event", "Placement", "General"].map((cat) => (
              <button
                id={`bulletin-filter-${cat.toLowerCase()}`}
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-full cursor-pointer border ${
                  filterCategory === cat
                    ? "bg-slate-800 text-white border-slate-800"
                    : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Content list */}
          <div id="bulletin-posts-list" className="divide-y divide-gray-100 p-2 min-h-40">
            {announcements
              .filter((post) => filterCategory === "All" || post.category === filterCategory)
              .length === 0 ? (
              <div className="p-10 text-center text-gray-400 text-xs">
                No notices published under this category.
              </div>
            ) : (
              announcements
                .filter((post) => filterCategory === "All" || post.category === filterCategory)
                .map((post) => {
                  let badgeStyle = "bg-gray-100 text-gray-700";
                  if (post.category === "Academic") badgeStyle = "bg-red-50 text-red-700 border-red-100 border";
                  if (post.category === "Event") badgeStyle = "bg-purple-50 text-purple-700 border-purple-100 border";
                  if (post.category === "Placement") badgeStyle = "bg-emerald-50 text-emerald-700 border-emerald-100 border";

                  return (
                    <div
                      id={`bulletin-post-${post.id}`}
                      key={post.id}
                      className="p-3.5 hover:bg-gray-50/50 transition-colors flex flex-col md:flex-row gap-2 items-start justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded text-center uppercase tracking-wider ${badgeStyle}`}>
                            {post.category}
                          </span>
                          <span className="text-[10px] text-gray-400 font-semibold">
                            {post.date}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                          {post.title}
                        </h4>
                        <p className="text-xs text-gray-600 leading-relaxed font-medium">
                          {post.content}
                        </p>
                      </div>
                      <div className="text-[10px] text-gray-400 font-bold text-right self-end md:self-center">
                        Ref: {post.author}
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>

        {/* Right 1 Column: Faculty Planned Events (Notice Panel) */}
        <div id="faculty-events-notices-container" className="bg-white rounded-lg border border-gray-150 shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            {/* Ribbon Header */}
            <div className="p-3.5 bg-amber-50/40 border-b border-gray-150 flex items-center justify-between">
              <span className="flex items-center gap-1.5 px-3 py-1 text-amber-800 bg-amber-100/40 text-[11px] font-bold uppercase tracking-wider rounded border border-amber-200">
                <Calendar className="w-3.5 h-3.5 text-amber-600" />
                FACULTY EVENTS & NOTICES
              </span>
              <span className="text-[10px] font-extrabold text-amber-600 uppercase tracking-wider">
                {calendarEvents.length} Scheduled
              </span>
            </div>

            {/* List block */}
            <div id="faculty-events-notices-list" className="divide-y divide-gray-100 p-2 overflow-y-auto max-h-[380px]">
              {calendarEvents.length === 0 ? (
                <div className="p-10 text-center text-gray-400 text-xs font-bold uppercase tracking-widest leading-relaxed">
                  No scheduled academic events yet.
                </div>
              ) : (
                [...calendarEvents].reverse().map((ev) => {
                  let badgeStyle = "bg-gray-100 text-gray-700";
                  if (ev.type === "Exam") badgeStyle = "bg-rose-50 text-rose-700 border border-rose-100";
                  if (ev.type === "Assignment") badgeStyle = "bg-indigo-50 text-indigo-700 border border-indigo-100";
                  if (ev.type === "Holiday") badgeStyle = "bg-green-50 text-green-700 border border-green-100";
                  if (ev.type === "Other") badgeStyle = "bg-amber-50 text-amber-700 border border-amber-100";

                  return (
                    <div
                      key={ev.id}
                      className="p-3 hover:bg-amber-50/10 transition-colors space-y-1"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider ${badgeStyle}`}>
                          {ev.type || "Other"}
                        </span>
                        <span className="text-[10px] text-gray-400 font-extrabold font-mono text-right">
                          {ev.date}
                        </span>
                      </div>
                      <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wide leading-snug">
                        {ev.title}
                      </h4>
                      {ev.description && (
                        <p className="text-gray-500 font-semibold text-[11px] leading-relaxed mt-0.5">
                          {ev.description}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Action Link Footer */}
          <div className="p-3 border-t border-gray-100 bg-gray-50/50 flex justify-end">
            <button
              onClick={() => setActiveTab("CALENDAR")}
              className="text-[10px] font-black uppercase text-[#0066b2] hover:text-[#005594] transition-colors flex items-center gap-1 cursor-pointer"
            >
              Open Calendar Planner <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
