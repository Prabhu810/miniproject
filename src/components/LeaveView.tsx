/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { FileText, PlusCircle, Check, Loader, Clock, XSquare, CheckCircle2, AlertTriangle } from "lucide-react";
import { LeaveRequest } from "../types";

interface LeaveViewProps {
  role?: "student" | "teacher";
  leaves: LeaveRequest[];
  onApplyLeave: (type: LeaveRequest["type"], start: string, end: string, reason: string) => void;
  onUpdateLeaveStatus: (id: string, status: "Approved" | "Rejected") => void;
  profile?: {
    rollNo?: string;
    name?: string;
  };
}

export default function LeaveView({
  role = "student",
  leaves,
  onApplyLeave,
  onUpdateLeaveStatus,
  profile,
}: LeaveViewProps) {
  const [leaveType, setLeaveType] = useState<LeaveRequest["type"]>("Sick");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [showApplyForm, setShowApplyForm] = useState(false);

  const isStudent = role === "student";

  // Leave aggregates
  const totalApproved = leaves.filter((l) => l.status === "Approved").length;
  const totalPending = leaves.filter((l) => l.status === "Pending").length;

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason) return;

    onApplyLeave(leaveType, startDate, endDate, reason);
    setShowApplyForm(false);
    
    // Clear inputs
    setStartDate("");
    setEndDate("");
    setReason("");
  };

  return (
    <div id="leave-view-root" className="space-y-6">
      {/* Leave statistics bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs text-center font-sans">
          <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-widest block">Accumulated Applied Leaves</span>
          <span className="text-2xl font-black text-gray-800 block mt-1">{leaves.length} Applications</span>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs text-center font-sans">
          <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-widest block font-bold text-green-700">Approved Leaves</span>
          <span className="text-2xl font-black text-green-600 block mt-1">{totalApproved} Approved</span>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs text-center font-sans">
          <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-widest block font-bold text-amber-700">Pending Review</span>
          <span className="text-2xl font-black text-amber-600 block mt-1">{totalPending} Pending</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaves Table log */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs flex justify-between items-center">
            <div>
              <h3 className="text-xs font-bold uppercase text-gray-700 tracking-wider">
                {isStudent ? "Leave Applications History" : "Student Leaves Pending For Review"}
              </h3>
              <p className="text-[11px] text-gray-400 font-semibold mt-0.5">
                {isStudent
                  ? "List of official online leaves submitted for faculty review."
                  : "Review submitted student absence notices and authorize or reject leaves."}
              </p>
            </div>
            {isStudent && !showApplyForm && (
              <button
                id="leave-btn-open-form"
                onClick={() => setShowApplyForm(true)}
                className="flex items-center gap-1.5 bg-[#0066b2] hover:bg-[#005594] text-white py-1.5 px-3 rounded text-xs font-bold cursor-pointer transition-colors shadow-xs"
              >
                <PlusCircle className="w-3.5 h-3.5" /> Apply for Leave
              </button>
            )}
          </div>

          <div id="leave-applications-list" className="space-y-3">
            {leaves.map((req) => {
              let statusTheme = "bg-amber-50 border-amber-150 text-amber-800";
              let StatusIcon = Clock;

              if (req.status === "Approved") {
                statusTheme = "bg-green-50 border-green-150 text-green-800";
                StatusIcon = Check;
              } else if (req.status === "Rejected") {
                statusTheme = "bg-rose-50 border-rose-150 text-rose-800";
                StatusIcon = XSquare;
              }

              const isPending = req.status === "Pending";

              return (
                <div
                  id={`leave-card-${req.id}`}
                  key={req.id}
                  className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs flex flex-col sm:flex-row justify-between items-start gap-4"
                >
                  <div className="space-y-1.5 font-sans flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-slate-100 text-slate-700 font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
                        {req.type} Leave
                      </span>
                      <span className="text-xs text-gray-400 font-bold">
                        {req.startDate} to {req.endDate}
                      </span>
                    </div>
                    <p className="text-xs text-gray-700 font-medium leading-relaxed">
                      <span className="font-bold text-gray-500">Reason:</span> {req.reason}
                    </p>
                    {!isStudent && (
                      <p className="text-[10px] text-gray-400 font-bold">
                        Applicant: {profile?.name || "Prabhu Kumar B V"} (Roll No: {profile?.rollNo || "1CR25MC073"})
                      </p>
                    )}
                  </div>

                  {/* Actions or Status Badge container */}
                  <div className="flex flex-col sm:items-end justify-center gap-2 self-stretch sm:self-center">
                    {!isStudent && isPending ? (
                      <div className="flex gap-2 text-[10px] uppercase font-black tracking-wider">
                        <button
                          id={`leave-btn-approve-${req.id}`}
                          onClick={() => onUpdateLeaveStatus(req.id, "Approved")}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded cursor-pointer transition-colors font-bold"
                        >
                          Approve
                        </button>
                        <button
                          id={`leave-btn-reject-${req.id}`}
                          onClick={() => onUpdateLeaveStatus(req.id, "Rejected")}
                          className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded cursor-pointer transition-colors font-bold"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <div className={`flex items-center gap-1.5 px-3 py-1.5 border rounded text-[10px] font-black uppercase tracking-wider justify-center ${statusTheme}`}>
                        <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                        {req.status}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Applying Leave Sidebar Form */}
        <div>
          {isStudent ? (
            showApplyForm ? (
              <div id="leave-apply-form-container" className="bg-white p-5 rounded-lg border border-gray-150 shadow-sm space-y-4">
                <div className="border-b border-gray-100 pb-2.5 flex justify-between items-center">
                  <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#0066b2]" /> Build Leave Request
                  </h4>
                  <button
                    onClick={() => setShowApplyForm(false)}
                    className="p-1 hover:bg-gray-100 rounded text-gray-400"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleApplySubmit} className="space-y-3.5 text-xs font-semibold text-gray-700">
                  <div>
                    <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">Leave Category Type</label>
                    <select
                      id="leave-form-type"
                      value={leaveType}
                      onChange={(e) => setLeaveType(e.target.value as LeaveRequest["type"])}
                      className="w-full text-xs px-2.5 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                    >
                      <option value="Sick">Sick / Medical Leave</option>
                      <option value="Casual">Casual Personal Leave</option>
                      <option value="Academic">Academic On-Duty (OD)</option>
                      <option value="Other">Other Particular Leave</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">Start Date</label>
                      <input
                        id="leave-form-start"
                        type="date"
                        required
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full text-xs px-2.5 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">End Date</label>
                      <input
                        id="leave-form-end"
                        type="date"
                        required
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full text-xs px-2.5 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">Reason for Absence</label>
                    <textarea
                      id="leave-form-reason"
                      required
                      rows={3}
                      placeholder="Provide authentic justification for faculty leaves approvals..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full text-xs px-2.5 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      id="leave-form-cancel"
                      type="button"
                      onClick={() => setShowApplyForm(false)}
                      className="w-1/2 text-center bg-gray-100 hover:bg-gray-200 text-gray-600 py-2.5 rounded font-bold cursor-pointer"
                    >
                      Discard
                    </button>
                    <button
                      id="leave-form-submit"
                      type="submit"
                      className="w-1/2 bg-[#0066b2] hover:bg-[#005594] text-white py-2.5 rounded font-bold cursor-pointer shadow-xs"
                    >
                      Post Request
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 p-4 rounded text-center text-xs text-gray-500 font-semibold leading-relaxed">
                Applying online leave syncs it instantly with mentor notification queues for digital reviews approval. Take note of medical certificates if registering sick leaves.
              </div>
            )
          ) : (
            /* Faculty Leave instructions side card */
            <div className="bg-white p-5 rounded-lg border border-gray-150 shadow-sm space-y-4">
              <h4 className="text-xs font-extrabold uppercase text-[#0066b2] tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0066b2]" /> Advisor Endorsement Guide
              </h4>
              <div className="text-xs font-semibold text-gray-600 space-y-3 leading-relaxed">
                <p>As the designated department advisor, you have exclusive executive clearance to authorize student absence requests:</p>
                <div className="p-3 bg-blue-50/40 border border-blue-100 rounded text-[11px] text-[#0066b2] space-y-2">
                  <p><strong>Approved Applications:</strong> Endorse the start/end dates. This matches student OD rules and adjusts class checklists.</p>
                  <p><strong>Rejected Applications:</strong> Reject leaves with generic reasons. Students will be required to meet in cabin hours.</p>
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-amber-50 border border-amber-250 text-amber-700 rounded text-[10px] font-black uppercase tracking-tight">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" /> Note university 75% attendance criteria.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
