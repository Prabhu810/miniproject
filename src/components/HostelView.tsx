/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Building, Phone, Utensils, PenTool, Check, AlertTriangle, ShieldAlert } from "lucide-react";

interface Complaint {
  id: string;
  issue: string;
  category: string;
  status: "Registered" | "In Progress" | "Resolved";
  date: string;
}

export default function HostelView() {
  const [complaints, setComplaints] = useState<Complaint[]>([
    { id: "comp-1", issue: "WiFi speed drop under 2Mbps.", category: "Network/IT", status: "Resolved", date: "2026-05-10" },
    { id: "comp-2", issue: "Room ceiling fan making vibration noise.", category: "Electrical", status: "Registered", date: "2026-06-02" },
  ]);

  const [issueText, setIssueText] = useState("");
  const [categoryType, setCategoryType] = useState("Electrical");
  const [complaintSuccess, setComplaintSuccess] = useState(false);

  // Hostel mess diet plans catalog
  const messMenu = [
    { day: "Monday", breakfast: "Idli, Vada, Sambhar, Tea", lunch: "Indian Roti, Paneer Masala, Daal, Curd", dinner: "Jeera Rice, Veg Kurma, Salad, Fruit Custard" },
    { day: "Tuesday", breakfast: "Poha, Sheera, Mint Chutney, Coffee", lunch: "Chapati, Aloo Gobhi, Rajma, Steamed Rice", dinner: "Plain Roti, Daal Tadka, Seasonal Veg, Ice-Cream" },
    { day: "Wednesday", breakfast: "Stuffed Paratha, White Butter, Tea", lunch: "Veg Biryani, Raita, Mixed Salad, Papad", dinner: "Phulka Roti, Chana Masala, Mixed Daal, Rice" },
    { day: "Thursday", breakfast: "Upma, Kesari Bath, Chutney, Coffee", lunch: "Roti, Bhindi Fry, Daal Fry, Rasam, Rice", dinner: "Chapati, Kadai Gravy, Plain Daal, Kheer" },
    { day: "Friday", breakfast: "Bread Butter Toast, Omelette/Banana, Tea", lunch: "Roti, Soyabean Chilli, Khichdi, Papad", dinner: "Phulka, Paneer Bhurji, Daal Makhani, Rice" },
  ];

  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueText) return;

    const newComp: Complaint = {
      id: `comp-${Date.now()}`,
      issue: issueText,
      category: categoryType,
      status: "Registered",
      date: new Date().toISOString().split("T")[0],
    };

    setComplaints([newComp, ...complaints]);
    setIssueText("");
    setComplaintSuccess(true);

    setTimeout(() => {
      setComplaintSuccess(false);
    }, 4000);
  };

  return (
    <div id="hostel-view-root" className="space-y-6">
      {/* Living Space allocation card */}
      <div className="grid grid-cols-1 md:grid-cols-3 bg-white p-5 rounded-lg border border-gray-150 shadow-sm gap-5 items-center">
        <div>
          <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-widest block">Allocated Accommodation</span>
          <span className="text-xl font-black text-gray-800 block mt-1 flex items-center gap-1.5 leading-none">
            <Building className="w-5 h-5 text-[#0066b2]" /> Block-A, Room 304
          </span>
          <p className="text-[11px] text-gray-500 mt-1 font-semibold">Standard Double Occupancy, Sector B Campus.</p>
        </div>

        {/* Warden mobile detail */}
        <div className="md:border-x md:border-gray-150 md:px-5 space-y-1 text-xs text-gray-700 font-semibold font-sans">
          <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-widest block font-bold leading-none mb-1.5">Hostel Office contact</span>
          <p className="flex items-center gap-2">Warden: Mr. Suresh Hegde</p>
          <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-gray-400" /> +91-9844026344</p>
        </div>

        <div className="space-y-1 text-xs text-gray-600 font-semibold leading-relaxed">
          <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-widest block font-bold leading-none mb-1.5 text-rose-700 flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5" /> Emergency Contacts
          </span>
          <p>Campus Security Desk: Ext. 4004</p>
          <p>Medical Center Desk: Ext. 108</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Mess Diet Plan */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-gray-150 shadow-sm overflow-hidden">
          <div className="px-4 py-3.5 bg-gray-50 border-b border-gray-150 flex items-center gap-2">
            <Utensils className="w-4 h-4 text-[#007a53]" />
            <h3 className="text-xs font-bold uppercase text-gray-800 tracking-wider">Hostel Mess Weekly Menu Schedule</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-sans">
              <thead>
                <tr className="bg-gray-100/50 border-b border-gray-150 font-bold text-gray-500 text-[10px] uppercase tracking-wider">
                  <th className="p-3 w-24">Day</th>
                  <th className="p-3">Breakfast (07:30-09:00)</th>
                  <th className="p-3">Lunch (12:30-14:00)</th>
                  <th className="p-3">Dinner (19:30-21:00)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600 font-semibold">
                {messMenu.map((m) => (
                  <tr key={m.day} className="hover:bg-gray-50/10">
                    <td className="p-3 font-bold text-gray-800 uppercase text-[10px]">{m.day}</td>
                    <td className="p-3">{m.breakfast}</td>
                    <td className="p-3">{m.lunch}</td>
                    <td className="p-3">{m.dinner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Complaints/Repairs Tracker Box */}
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs space-y-3">
            <div className="border-b border-gray-100 pb-2">
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                <PenTool className="w-4 h-4 text-amber-600" /> Room Repairs Registry
              </h4>
              <p className="text-[10px] text-gray-400 font-bold mt-0.5 uppercase tracking-tight">Report plumbing, electrical or network queries.</p>
            </div>

            {complaintSuccess && (
              <div className="bg-emerald-50 text-emerald-800 border border-emerald-150 p-2.5 rounded text-xs leading-none font-bold">
                ✓ Complaint registered. Electrician/Staff notified.
              </div>
            )}

            <form onSubmit={handleComplaintSubmit} className="space-y-3 text-xs font-semibold text-gray-700">
              <div>
                <label className="block text-[10px] text-gray-400 font-extrabold uppercase mb-1">Select Domain</label>
                <select
                  id="complaint-form-category"
                  value={categoryType}
                  onChange={(e) => setCategoryType(e.target.value)}
                  className="w-full text-xs px-2.5 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                >
                  <option value="Electrical">Electrical Maintenance</option>
                  <option value="Plumbing">Plumbing Maintenance</option>
                  <option value="Network/IT">Network / WiFi Infrastructure</option>
                  <option value="Housekeeping">Housekeeping Requests</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-extrabold uppercase mb-1">Issue Description</label>
                <textarea
                  id="complaint-form-desc"
                  required
                  rows={3}
                  placeholder="Identify your repair details e.g., Bathroom tap leakage..."
                  value={issueText}
                  onChange={(e) => setIssueText(e.target.value)}
                  className="w-full text-xs px-2.5 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                />
              </div>

              <button
                id="complaint-form-submit-btn"
                type="submit"
                className="w-full bg-[#0066b2] hover:bg-[#005594] text-white py-2 rounded text-xs font-bold cursor-pointer font-sans uppercase tracking-wider shadow-xs"
              >
                Log Room Request
              </button>
            </form>
          </div>

          {/* Active room maintenance ticket records */}
          <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs space-y-3">
            <span className="text-[9px] text-gray-400 font-black uppercase tracking-widest block leading-none">Registered Room Tickets</span>
            
            <div id="room-complaints-list" className="space-y-2.5">
              {complaints.map((comp) => {
                let badgeStyle = "text-amber-700 bg-amber-50 border-amber-100";
                if (comp.status === "Resolved") {
                  badgeStyle = "text-green-700 bg-green-50 border-green-100";
                }

                return (
                  <div id={`complaint-item-${comp.id}`} key={comp.id} className="p-3 border border-gray-100 rounded text-xs font-semibold text-gray-600 font-sans">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded uppercase font-bold tracking-tight">{comp.category}</span>
                      <span className={`text-[9px] font-black uppercase border px-2 py-0.5 rounded ${badgeStyle}`}>{comp.status}</span>
                    </div>
                    <p className="text-gray-800 leading-normal">{comp.issue}</p>
                    <span className="text-[9px] text-gray-400 font-bold block mt-1">Logged Date: {comp.date}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
