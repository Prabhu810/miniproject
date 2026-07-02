/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  User, 
  Phone, 
  Mail, 
  Award, 
  MapPin, 
  Check, 
  Edit2, 
  Clock, 
  Briefcase, 
  GraduationCap, 
  BookOpen, 
  Sparkles,
  Camera,
  ShieldCheck,
  Building,
  X
} from "lucide-react";
import { StudentProfile, TeacherProfile } from "../types";

interface ProfileViewProps {
  role?: "student" | "teacher";
  studentProfile?: StudentProfile;
  updateStudentProfile?: (updated: StudentProfile) => void;
  teacherProfile?: TeacherProfile;
  updateTeacherProfile?: (updated: TeacherProfile) => void;
  attendancePct?: number;
  
  // Backwards compatibility legacy props
  profile?: StudentProfile;
  updateProfile?: (updated: StudentProfile) => void;
}

export default function ProfileView({ 
  role = "student", 
  studentProfile, 
  updateStudentProfile, 
  teacherProfile, 
  updateTeacherProfile,
  profile,
  updateProfile,
  attendancePct = 76.26
}: ProfileViewProps) {
  
  const isTeacher = role === "teacher";

  // Resolve base fallback student profile
  const baseStudentProfile: StudentProfile = studentProfile || profile || {
    name: "PRABHU KUMAR B V",
    rollNo: "1CR25MC073",
    sem: "Sem II",
    course: "MCA",
    section: "Sec-B",
    email: "prabhukumarbv87@gmail.com",
    phone: "+91-9884523091",
    bloodGroup: "O+",
    mentorName: "Dr. Anish Sharma",
    mentorEmail: "anish.sharma@college.edu",
    hostelBlock: "Block-A",
    hostelRoom: "304",
  };

  // Resolve base fallback teacher profile
  const baseTeacherProfile: TeacherProfile = teacherProfile || {
    name: "Dr. Anish Sharma",
    id: "T-ADVISOR-07",
    role: "Senior MCA Advisor",
    dept: "Computer Applications (MCA)",
    cabin: "Lab-203, Block B",
    email: "anish.sharma@college.edu",
    hours: "Mon-Wed (3:00 PM - 4:15 PM)",
    phone: "+91-9442018845"
  };

  const [isEditing, setIsEditing] = useState(false);
  
  // Local form state structures initialized on render & synced safely
  const [studentForm, setStudentForm] = useState<StudentProfile>({ ...baseStudentProfile });
  const [teacherForm, setTeacherForm] = useState<TeacherProfile>({ ...baseTeacherProfile });

  // Re-sync states if props update externally
  useEffect(() => {
    setStudentForm({ ...baseStudentProfile });
  }, [studentProfile, profile]);

  useEffect(() => {
    setTeacherForm({ ...baseTeacherProfile });
  }, [teacherProfile]);

  const handleStudentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setStudentForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleTeacherChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTeacherForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    setStudentForm({ ...baseStudentProfile });
    setTeacherForm({ ...baseTeacherProfile });
    setIsEditing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isTeacher) {
      if (updateTeacherProfile) {
        updateTeacherProfile(teacherForm);
      }
    } else {
      if (updateStudentProfile) {
        updateStudentProfile(studentForm);
      } else if (updateProfile) {
        updateProfile(studentForm);
      }
    }
    setIsEditing(false);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Please select an image smaller than 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (isTeacher) {
        setTeacherForm((prev) => ({ ...prev, avatar: base64String }));
        if (!isEditing) {
          if (updateTeacherProfile) {
            updateTeacherProfile({ ...baseTeacherProfile, avatar: base64String });
          }
        }
      } else {
        setStudentForm((prev) => ({ ...prev, avatar: base64String }));
        if (!isEditing) {
          if (updateStudentProfile) {
            updateStudentProfile({ ...baseStudentProfile, avatar: base64String });
          } else if (updateProfile) {
            updateProfile({ ...baseStudentProfile, avatar: base64String });
          }
        }
      }
    };
    reader.readAsDataURL(file);
  };

  // Profile Avatar visual tags
  const getInitials = (fullName: string) => {
    return fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <div id="profile-view-root" className="max-w-4xl mx-auto space-y-6">
      
      {/* Dynamic Profile Header Canvas */}
      <div className={`rounded-2xl border ${
        isTeacher 
          ? "bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-indigo-900/40" 
          : "bg-gradient-to-r from-slate-800 via-slate-900 to-slate-800 border-slate-700/30"
      } p-6 md:p-8 text-white relative shadow-md overflow-hidden animate-fade-in`}>
        
        {/* Abstract background graphics decorations */}
        <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        {isTeacher && (
          <div className="absolute left-1/3 bottom-0 w-48 h-48 bg-indigo-505/5 rounded-full blur-2xl pointer-events-none -mb-10"></div>
        )}

        <div className="relative flex flex-col md:flex-row gap-6 items-center justify-between">
          <div className="flex flex-col md:flex-row items-center gap-5 text-center md:text-left">
            {/* Visual Profile Circular Badges */}
            <div className="relative shrink-0 group">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center font-black tracking-wider text-2xl shadow-lg border-2 overflow-hidden ${
                isTeacher 
                  ? "bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white border-amber-300"
                  : "bg-gradient-to-br from-[#0066b2] to-[#003966] text-white border-blue-200"
              }`}>
                {isTeacher ? (
                  teacherForm.avatar ? (
                    <img src={teacherForm.avatar} alt={teacherForm.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    getInitials(teacherForm.name)
                  )
                ) : (
                  studentForm.avatar ? (
                    <img src={studentForm.avatar} alt={studentForm.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    getInitials(studentForm.name)
                  )
                )}
              </div>
              <label className="absolute -bottom-1 -right-1 bg-white text-gray-800 rounded-full p-1.5 shadow-md border border-gray-150 cursor-pointer hover:bg-gray-100 hover:scale-105 transition-all">
                <Camera className="w-3.5 h-3.5 text-gray-600" />
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleAvatarUpload} 
                />
              </label>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <h2 id="profile-banner-name" className="text-xl md:text-2xl font-black uppercase tracking-wide">
                  {isEditing 
                    ? (isTeacher ? teacherForm.name : studentForm.name) 
                    : (isTeacher ? baseTeacherProfile.name : baseStudentProfile.name)
                  }
                </h2>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1 shrink-0 ${
                  isTeacher 
                    ? "bg-amber-400/20 text-amber-300 border border-amber-400/30" 
                    : "bg-blue-400/20 text-blue-300 border border-blue-400/30"
                }`}>
                  {isTeacher ? <ShieldCheck className="w-3 h-3" /> : <GraduationCap className="w-3 h-3" />}
                  {isTeacher ? "FACULTY PORTAL" : "STUDENT PORTAL"}
                </span>
              </div>
              
              <p className="text-xs text-slate-300 font-bold block max-w-lg leading-relaxed">
                {isTeacher 
                  ? `${baseTeacherProfile.role} • Employee ID: ${baseTeacherProfile.id}` 
                  : `Master of Computer Applications (MCA) • Reg USN: ${baseStudentProfile.rollNo}`
                }
              </p>
              
              <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-1.5 text-[11px] text-slate-400 font-bold">
                <div className="flex items-center gap-1">
                  <Building className="w-3.5 h-3.5" />
                  <span>{isTeacher ? baseTeacherProfile.dept : "East Point MCA Department"}</span>
                </div>
                {!isTeacher && (
                  <div className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    <span>Section: {baseStudentProfile.section}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <button
            id="profile-edit-toggle-btn"
            onClick={() => {
              if (isEditing) {
                handleCancel();
              } else {
                setIsEditing(true);
              }
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black uppercase transition-all duration-300 cursor-pointer shadow-md ${
              isEditing 
                ? "bg-rose-600 hover:bg-rose-700 text-white" 
                : "bg-white text-gray-800 hover:bg-slate-105 hover:shadow-lg"
            }`}
          >
            {isEditing ? (
              <>
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Profile Form Details View */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-150 shadow-sm overflow-hidden animate-fade-in">
        
        {isTeacher ? (
          /* ========================================================================================= */
          /* =========================== TEACHER / FACULTY INFORMATION PANEL ========================= */
          /* ========================================================================================= */
          <div className="p-6 md:p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Box A: Official Academic Role Credentials */}
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase text-[#0066b2] tracking-wider flex items-center gap-2 border-b border-gray-150 pb-2">
                  <Briefcase className="w-4.5 h-4.5" /> 
                  Academic Rank & Advisory Details
                </h3>

                <div className="space-y-4 text-xs font-semibold text-gray-750">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      Full Academic Display Name
                    </label>
                    <input
                      id="teacher-name-input"
                      type="text"
                      name="name"
                      required
                      disabled={!isEditing}
                      value={teacherForm.name}
                      onChange={handleTeacherChange}
                      className="w-full px-3.5 py-2.5 border border-gray-250 rounded-lg bg-gray-50/40 disabled:bg-slate-50/50 disabled:text-gray-550 font-extrabold focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                      placeholder="e.g. Dr. Anish Sharma"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      Faculty Advisor Identity ID
                    </label>
                    <input
                      id="teacher-id-input"
                      type="text"
                      name="id"
                      required
                      disabled={!isEditing}
                      value={teacherForm.id}
                      onChange={handleTeacherChange}
                      className="w-full px-3.5 py-2.5 border border-gray-250 rounded-lg bg-gray-50/40 disabled:bg-slate-50/50 disabled:text-gray-550 focus:ring-1 focus:ring-blue-500 focus:outline-hidden font-mono uppercase"
                      placeholder="e.g. T-ADVISOR-07"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      Academic Designation / Role
                    </label>
                    <input
                      id="teacher-role-input"
                      type="text"
                      name="role"
                      required
                      disabled={!isEditing}
                      value={teacherForm.role}
                      onChange={handleTeacherChange}
                      className="w-full px-3.5 py-2.5 border border-gray-250 rounded-lg bg-gray-50/40 disabled:bg-slate-50/50 disabled:text-gray-550 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                      placeholder="e.g. Senior MCA Advisor"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      Assigned Academic Department
                    </label>
                    <input
                      id="teacher-dept-input"
                      type="text"
                      name="dept"
                      required
                      disabled={!isEditing}
                      value={teacherForm.dept}
                      onChange={handleTeacherChange}
                      className="w-full px-3.5 py-2.5 border border-gray-250 rounded-lg bg-gray-50/40 disabled:bg-slate-50/50 disabled:text-gray-550 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                      placeholder="e.g. Computer Applications (MCA)"
                    />
                  </div>
                </div>
              </div>

              {/* Box B: Physical Location & Contact Handshakes */}
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase text-[#0066b2] tracking-wider flex items-center gap-2 border-b border-gray-150 pb-2">
                  <MapPin className="w-4.5 h-4.5" /> 
                  Office Location & Active Handshakes
                </h3>

                <div className="space-y-4 text-xs font-semibold text-gray-750">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      Registered Cabin Location
                    </label>
                    <input
                      id="teacher-cabin-input"
                      type="text"
                      name="cabin"
                      required
                      disabled={!isEditing}
                      value={teacherForm.cabin}
                      onChange={handleTeacherChange}
                      className="w-full px-3.5 py-2.5 border border-gray-250 rounded-lg bg-gray-50/40 disabled:bg-slate-50/50 disabled:text-gray-550 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                      placeholder="e.g. Lab-203, Block B"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      Advisory Office Hours
                    </label>
                    <input
                      id="teacher-hours-input"
                      type="text"
                      name="hours"
                      required
                      disabled={!isEditing}
                      value={teacherForm.hours}
                      onChange={handleTeacherChange}
                      className="w-full px-3.5 py-2.5 border border-gray-250 rounded-lg bg-gray-50/40 disabled:bg-slate-50/50 disabled:text-gray-550 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                      placeholder="e.g. Mon-Wed (3:00 PM - 4:15 PM)"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      Official Advisory Email Address
                    </label>
                    <input
                      id="teacher-email-input"
                      type="email"
                      name="email"
                      required
                      disabled={!isEditing}
                      value={teacherForm.email}
                      onChange={handleTeacherChange}
                      className="w-full px-3.5 py-2.5 border border-gray-250 rounded-lg bg-gray-50/40 disabled:bg-slate-50/50 disabled:text-gray-550 focus:ring-1 focus:ring-blue-500 focus:outline-hidden font-mono"
                      placeholder="e.g. anish.sharma@college.edu"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      Mobile Helpline Contact
                    </label>
                    <input
                      id="teacher-phone-input"
                      type="text"
                      name="phone"
                      required
                      disabled={!isEditing}
                      value={teacherForm.phone}
                      onChange={handleTeacherChange}
                      className="w-full px-3.5 py-2.5 border border-gray-250 rounded-lg bg-gray-50/40 disabled:bg-slate-50/50 disabled:text-gray-550 focus:ring-1 focus:ring-blue-500 focus:outline-hidden font-mono"
                      placeholder="e.g. +91-9442018845"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Custom Static Highlights for Faculty Profile Completeness */}
            <div className="pt-2 border-t border-gray-105">
              <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest block mb-3 font-mono">
                Assigned Professional Focus Areas
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-gray-150">
                  <span className="text-[9px] uppercase font-black text-gray-400 block tracking-wider font-mono">Core Course Domain</span>
                  <p className="text-xs font-bold text-gray-700 mt-1">Advanced Algorithms & Machine Intelligence</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-gray-150">
                  <span className="text-[9px] uppercase font-black text-gray-400 block tracking-wider font-mono">Supervised Cohort Roll</span>
                  <p className="text-xs font-bold text-[#0066b2] mt-1">100 Primary Advisory Students</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-gray-150">
                  <span className="text-[9px] uppercase font-black text-gray-400 block tracking-wider font-mono">Advisory Standing Certificate</span>
                  <p className="text-xs font-bold text-emerald-600 uppercase mt-1">Excellent Performance</p>
                </div>
              </div>
            </div>
            
          </div>
        ) : (
          /* ========================================================================================= */
          /* ========================== STUDENT INFORMATION PANEL ==================================== */
          /* ========================================================================================= */
          <div className="p-6 md:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Section 1: Academic Identity */}
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase text-blue-700 tracking-wider flex items-center gap-2 border-b border-gray-150 pb-2">
                  <Award className="w-4 h-4" /> Academic Identity
                </h3>

                <div className="space-y-4 text-xs text-gray-700 font-medium">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      Full Student Name
                    </label>
                    <input
                      id="profile-form-name"
                      type="text"
                      name="name"
                      required
                      disabled={!isEditing}
                      value={studentForm.name}
                      onChange={handleStudentChange}
                      className="w-full px-3 py-2.5 border border-gray-250 rounded-lg bg-gray-50/50 disabled:bg-gray-100/30 disabled:text-gray-600 font-extrabold uppercase focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      University Roll Number
                    </label>
                    <input
                      id="profile-form-roll"
                      type="text"
                      name="rollNo"
                      required
                      disabled={!isEditing}
                      value={studentForm.rollNo}
                      onChange={handleStudentChange}
                      className="w-full px-3 py-2.5 border border-gray-250 rounded-lg bg-gray-50/50 disabled:bg-gray-100/30 disabled:text-gray-600 focus:ring-1 focus:ring-blue-500 focus:outline-hidden font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                        Semester
                      </label>
                      <input
                        id="profile-form-sem"
                        type="text"
                        name="sem"
                        required
                        disabled={!isEditing}
                        value={studentForm.sem}
                        onChange={handleStudentChange}
                        className="w-full px-3 py-2.5 border border-gray-250 rounded-lg bg-gray-50/50 disabled:bg-gray-100/30 disabled:text-gray-600 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                        Course / Branch
                      </label>
                      <input
                        id="profile-form-course"
                        type="text"
                        name="course"
                        required
                        disabled={!isEditing}
                        value={studentForm.course}
                        onChange={handleStudentChange}
                        className="w-full px-3 py-2.5 border border-gray-250 rounded-lg bg-gray-50/50 disabled:bg-gray-100/30 disabled:text-gray-600 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      Assigned Student Section
                    </label>
                    <input
                      id="profile-form-section"
                      type="text"
                      name="section"
                      required
                      disabled={!isEditing}
                      value={studentForm.section}
                      onChange={handleStudentChange}
                      className="w-full px-3 py-2.5 border border-gray-250 rounded-lg bg-gray-50/50 disabled:bg-gray-100/30 disabled:text-gray-600 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Contact & Mentorship */}
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase text-blue-700 tracking-wider flex items-center gap-2 border-b border-gray-150 pb-2">
                  <Mail className="w-4 h-4" /> Personal Contacts & Mentor
                </h3>

                <div className="space-y-4 text-xs text-gray-700 font-medium">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      Student Primary Email
                    </label>
                    <input
                      id="profile-form-email"
                      type="email"
                      name="email"
                      required
                      disabled={!isEditing}
                      value={studentForm.email}
                      onChange={handleStudentChange}
                      className="w-full px-3 py-2.5 border border-gray-250 rounded-lg bg-gray-50/50 disabled:bg-gray-100/30 disabled:text-gray-600 focus:ring-1 focus:ring-blue-500 focus:outline-hidden font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      Mobile Number
                    </label>
                    <input
                      id="profile-form-phone"
                      type="tel"
                      name="phone"
                      required
                      disabled={!isEditing}
                      value={studentForm.phone}
                      onChange={handleStudentChange}
                      className="w-full px-3 py-2.5 border border-gray-250 rounded-lg bg-gray-50/50 disabled:bg-gray-100/30 disabled:text-gray-600 focus:ring-1 focus:ring-blue-500 focus:outline-hidden font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                        Blood Group
                      </label>
                      <input
                        id="profile-form-blood"
                        type="text"
                        name="bloodGroup"
                        disabled={!isEditing}
                        value={studentForm.bloodGroup}
                        onChange={handleStudentChange}
                        className="w-full px-3 py-2.5 border border-gray-250 rounded-lg bg-gray-50/50 disabled:bg-gray-100/30 disabled:text-gray-600 focus:ring-1 focus:ring-blue-500 focus:outline-hidden font-mono uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                        Hostel Location (Block / Room)
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="profile-form-hblock"
                          type="text"
                          name="hostelBlock"
                          placeholder="Block"
                          disabled={!isEditing}
                          value={studentForm.hostelBlock}
                          onChange={handleStudentChange}
                          className="w-1/2 px-2.5 py-2 border border-gray-250 rounded-lg bg-gray-50/50 disabled:bg-gray-100/30 disabled:text-gray-600 focus:ring-1 focus:ring-blue-500 focus:outline-hidden uppercase"
                        />
                        <input
                          id="profile-form-hroom"
                          type="text"
                          name="hostelRoom"
                          placeholder="Room"
                          disabled={!isEditing}
                          value={studentForm.hostelRoom}
                          onChange={handleStudentChange}
                          className="w-1/2 px-2.5 py-2 border border-gray-250 rounded-lg bg-gray-50/50 disabled:bg-gray-100/30 disabled:text-gray-600 focus:ring-1 focus:ring-blue-500 focus:outline-hidden font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-wider mb-1 font-mono">
                      Mentor Name
                    </label>
                    <div className="px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-lg shadow-xs">
                      <p className="font-extrabold text-gray-800">{baseStudentProfile.mentorName}</p>
                      <p className="text-[10px] text-gray-400 font-bold font-mono mt-0.5">{baseStudentProfile.mentorEmail}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Academic standing & Attendance metric box (Syncs automatically when marked) */}
            <div className="border-t border-gray-150 pt-6">
              <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest block mb-3 font-mono">
                Current Attendance & Academic Standing Details
              </span>
              <div className="bg-slate-50 rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-lg text-white ${attendancePct >= 75 ? "bg-emerald-600" : "bg-rose-600 animate-pulse"}`}>
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">Cumulative Attendance Rate</h4>
                    <p className="text-[10px] font-mono text-gray-400 mt-0.5">Automated synchronization with Faculty Register</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span id="profile-attendance-rate" className={`text-xl font-black font-mono tracking-tight ${attendancePct >= 75 ? "text-emerald-700" : "text-rose-700 font-extrabold"}`}>
                      {attendancePct.toFixed(2)}%
                    </span>
                    <div className="mt-0.5">
                      <span className={`inline-block px-2 py-0.5 text-[8.5px] font-black uppercase tracking-wider rounded-full ${
                        attendancePct >= 75 
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-200" 
                          : "bg-rose-100 text-rose-800 border border-rose-200 animate-pulse"
                      }`}>
                        {attendancePct >= 75 ? "Safe (Cleared)" : "Below Benchmark (Critical)"}
                      </span>
                    </div>
                  </div>

                  {/* Progressive visual bar segment */}
                  <div className="w-24 bg-gray-200 h-2.5 rounded-full overflow-hidden border border-gray-300 hidden sm:block">
                    <div 
                      className={`h-full transition-all duration-500 rounded-full ${attendancePct >= 75 ? "bg-emerald-500" : "bg-rose-500"}`}
                      style={{ width: `${Math.min(100, Math.max(0, attendancePct))}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Warning guidance alert box if below threshold */}
              {attendancePct < 75 && (
                <div className="mt-4 bg-amber-50 rounded-lg p-3.5 border border-amber-200 flex items-start gap-2.5 text-[11px] text-amber-900 leading-relaxed font-medium">
                  <span className="text-amber-600 text-sm">⚠️</span>
                  <p>
                    <span className="font-extrabold uppercase">Critical Alert:</span> Your current cumulative attendance is <strong>{attendancePct.toFixed(2)}%</strong>, which falls below the mandatory university aggregate threshold of <strong>75.00%</strong>. Please contact your Department Advisor, <strong>{baseStudentProfile.mentorName}</strong>, to resolve any pending medical or on-duty leaves.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Form Interactive Trigger Buttons Footer */}
        {isEditing && (
          <div id="profile-edit-actions" className="flex justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-150">
            <button
              id="profile-btn-cancel"
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 bg-white hover:bg-gray-100 border border-gray-305 text-gray-700 text-xs font-black rounded-lg cursor-pointer transition-all uppercase tracking-wider"
            >
              Discard Changes
            </button>
            <button
              id="profile-btn-save"
              type="submit"
              className={`flex items-center gap-1.5 text-white px-5 py-2 text-xs font-black rounded-lg cursor-pointer transition-all uppercase tracking-wider ${
                isTeacher ? "bg-indigo-650 hover:bg-indigo-700 bg-indigo-600" : "bg-green-600 hover:bg-green-700 font-semibold"
              }`}
            >
              <Check className="w-4 h-4" /> 
              <span>Save Profile Details</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
