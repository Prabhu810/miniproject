/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { UserCheck, Send, HelpCircle, GraduationCap, CheckCircle, Clock } from "lucide-react";
import { ChatMessage } from "../types";

interface MentorViewProps {
  role?: "student" | "teacher";
  messages: ChatMessage[];
  onSendMessage: (sender: "user" | "mentor", text: string) => void;
  isTyping?: boolean;
  profile?: {
    name?: string;
    rollNo?: string;
    section?: string;
    email?: string;
    hostelBlock?: string;
    hostelRoom?: string;
  };
}

export default function MentorView({
  role = "student",
  messages,
  onSendMessage,
  isTyping = false,
  profile,
}: MentorViewProps) {
  const [inputText, setInputText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const isStudent = role === "student";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    onSendMessage(isStudent ? "user" : "mentor", inputText.trim());
    setInputText("");
  };

  return (
    <div id="mentor-view-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Dynamic Profile Overview Column */}
      <div className="bg-white rounded-lg border border-gray-150 p-4 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
          <UserCheck className="w-5 h-5 text-[#0066b2]" />
          <h2 className="text-sm font-extrabold uppercase text-gray-800 tracking-wider">
            {isStudent ? "Assigned Mentor Portal" : "Student Advisory Information"}
          </h2>
        </div>

        {isStudent ? (
          /* Student sees Mentor overview */
          <div id="mentor-detail-card" className="p-4 bg-gray-50 border border-gray-200 rounded text-center">
            <div className="w-16 h-16 rounded-full bg-[#0066b2]/10 flex items-center justify-center mx-auto border border-[#0066b2]/20 mb-3">
              <GraduationCap className="text-[#0066b2] w-8 h-8" />
            </div>
            <h3 className="text-sm font-bold text-gray-800 uppercase">Dr. Anish Sharma</h3>
            <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wide mt-0.5">Professor & MCA Advisor</p>
            
            <div className="mt-4 pt-4 border-t border-gray-200/60 text-xs text-gray-650 font-semibold space-y-1 text-left font-sans">
              <p>Department: Computer Applications (MCA)</p>
              <p>Cabin Venue: Lab-203, Block B</p>
              <p>Official Mail: anish.sharma@college.edu</p>
              <p>Cabin Hours: Mon-Wed (3:00 PM - 4:15 PM)</p>
            </div>
          </div>
        ) : (
          /* Advisor sees Student summary stats */
          <div id="student-advisory-card" className="p-4 bg-slate-50 border border-slate-200 rounded text-center space-y-4">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-slate-200 overflow-hidden mx-auto border border-slate-300 mb-2 relative">
                <img
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(profile?.name || "Prabhu")}&backgroundColor=0275d8`}
                  alt={profile?.name || "Student"}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-xs font-bold text-gray-800 uppercase">{profile?.name || "Prabhu Kumar B V"}</h3>
              <p className="text-[9px] text-[#0066b2] font-black uppercase tracking-wider">MCA Student (Sem II, {profile?.section || "Sec B"})</p>
            </div>

            <div className="pt-3 border-t border-slate-200 text-left space-y-2 text-[11px] font-semibold text-gray-600 font-sans">
              <div>
                <span className="text-[9px] uppercase font-bold text-gray-400 block">Registration Roll</span>
                <span className="text-slate-800">{profile?.rollNo || "1CR25MC073"}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-gray-400 block">Attendance Rate</span>
                <span className="text-slate-800">76.26% (Very close to 75% limit!)</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-gray-400 block">Primary Contact Mail</span>
                <span className="text-slate-800">{profile?.email || "prabhukumarbv87@gmail.com"}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-gray-400 block">Hostel Placement</span>
                <span className="text-slate-800">{profile?.hostelBlock || "Block-A"}, Room {profile?.hostelRoom || "304"}</span>
              </div>
            </div>
          </div>
        )}

        {/* Suggestion tags/queries */}
        {isStudent && (
          <div className="space-y-2">
            <span className="text-[9px] text-gray-400 font-black uppercase tracking-widest block mb-1">Suggested Query Topics</span>
            <div className="flex gap-1.5 flex-wrap text-[10px] font-black uppercase tracking-tight">
              {["attendance status", "midterm exams", "SE assignment project", "medical leaves", "reference syllabus notes"].map((topic) => (
                <button
                  id={`chat-suggestion-tag-${topic.replace(/\s+/g, "-")}`}
                  key={topic}
                  onClick={() => setInputText(`Ask about ${topic}`)}
                  className="bg-white hover:bg-gray-100 border border-gray-200 text-gray-600 px-2.5 py-1.5 rounded cursor-pointer transition-colors"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main chat column */}
      <div className="lg:col-span-2 bg-white rounded-lg border border-gray-150 shadow-sm flex flex-col h-[480px] overflow-hidden">
        {/* Header Ribbon */}
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-150 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
              {isStudent ? "Chatting with Dr. Anish Sharma" : `Chatting with ${profile?.name || "Prabhu Kumar"}`}
            </span>
          </div>
          <div className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Direct sync active
          </div>
        </div>

        {/* Message Logs */}
        <div id="chat-messages-container" className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-gray-50/20 font-sans font-medium">
          {messages.map((msg) => {
            const isMentor = msg.sender === "mentor";
            return (
              <div
                id={`chat-msg-${msg.id}`}
                key={msg.id}
                className={`flex ${isMentor ? "justify-start" : "justify-end"}`}
              >
                <div
                  className={`max-w-[80%] p-3.5 rounded-lg text-xs leading-normal font-medium ${
                    isMentor
                      ? "bg-white border border-gray-150 text-gray-700"
                      : "bg-[#0066b2] text-white"
                  }`}
                >
                  {/* Sender Label for double-sided clarity */}
                  <div className={`text-[10px] font-black uppercase mb-1 ${isMentor ? "text-blue-700" : "text-blue-100"}`}>
                    {isMentor ? "Dr. Anish Sharma (Faculty Advisor)" : `${profile?.name || "Prabhu Kumar"} (MCA Student)`}
                  </div>
                  <p className="whitespace-pre-line">{msg.text}</p>
                  <span className={`text-[9px] block mt-1.5 font-bold ${isMentor ? "text-gray-400 text-right" : "text-blue-100 text-right"}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Typing loaders indicator */}
          {isTyping && (
            <div id="chat-typing-loader" className="flex justify-start">
              <div className="bg-white border border-gray-150 p-3 rounded-lg text-xs flex gap-1 items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input box */}
        <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-gray-150 flex gap-2 items-center">
          <input
            id="chat-send-input"
            type="text"
            placeholder={isStudent ? "Type your message for Dr. Anish Sharma..." : `Send advisory response or feedback to ${profile?.name?.split(" ")[0] || "student"}...`}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 text-xs px-3.5 py-2.5 border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white font-medium"
          />
          <button
            id="chat-send-btn"
            type="submit"
            className="bg-[#0066b2] hover:bg-[#005594] text-white p-2.5 rounded-md cursor-pointer transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
