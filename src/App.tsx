/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import ProfileView from "./components/ProfileView";
import SyllabusView from "./components/SyllabusView";
import AttendanceView from "./components/AttendanceView";
import CalendarView from "./components/CalendarView";
import TimeTableView from "./components/TimeTableView";
import LibraryView from "./components/LibraryView";
import FeesView from "./components/FeesView";
import LeaveView from "./components/LeaveView";
import HostelView from "./components/HostelView";
import MentorView from "./components/MentorView";
import BlogsView from "./components/BlogsView";
import LoginView from "./components/LoginView";
import StudentsView, { get100Students } from "./components/StudentsView";
import AIPrepView from "./components/AIPrepView";
import PreparationView from "./components/PreparationView";
import { SidebarTab, StudentProfile, TeacherProfile, UserSession, Announcement, Book, Task, ChatMessage, LeaveRequest } from "./types";
import { Sparkles, MessageSquare, Menu, X } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTabState] = useState<SidebarTab>("DASHBOARD");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 0. User session state
  const [session, setSession] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem("portal_session");
    if (saved && saved.trim() !== "") {
      try {
        return JSON.parse(saved);
      } catch (err) {
        return null;
      }
    }
    return null;
  });

  // 1. Student Profile Data
  const [profile, setProfile] = useState<StudentProfile>(() => {
    const saved = localStorage.getItem("portal_profile");
    if (saved) return JSON.parse(saved);
    return {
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
  });

  // 1.5 Teacher Profile Data
  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile>(() => {
    const saved = localStorage.getItem("portal_teacher_profile");
    if (saved) return JSON.parse(saved);
    return {
      name: "Dr. Anish Sharma",
      id: "T-ADVISOR-07",
      role: "Senior MCA Advisor",
      dept: "Computer Applications (MCA)",
      cabin: "Lab-203, Block B",
      email: "anish.sharma@college.edu",
      hours: "Mon-Wed (3:00 PM - 4:15 PM)",
      phone: "+91-9442018845"
    };
  });

  // 2. Library Book Catalog Data
  const [books, setBooks] = useState<Book[]>(() => {
    const saved = localStorage.getItem("portal_library");
    if (saved) return JSON.parse(saved);
    return [
      { id: "lib-b1", title: "Introduction to Algorithms, Third Edition", author: "Thomas H. Cormen", category: "Data Structures", isIssued: false },
      { id: "lib-b2", title: "Machine Learning: A Probabilistic Perspective", author: "Kevin P. Murphy", category: "Machine Learning", isIssued: false },
      { id: "lib-b3", title: "Head First Java, 3rd Edition", author: "Kathy Sierra", category: "Java Programming", isIssued: false },
      { id: "lib-b4", title: "Software Engineering: A Practitioner's Approach", author: "Roger S. Pressman", category: "Software Engineering", isIssued: false },
      { id: "lib-b5", title: "Eloquent JavaScript, 3rd Edition", author: "Marijn Haverbeke", category: "Web Technologies", isIssued: false },
      { id: "lib-b6", title: "Data Structures and Algorithm Analysis in C++", author: "Mark Allen Weiss", category: "Data Structures", isIssued: false },
    ];
  });

  // 3. Bulletin Board Announcements Data
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const saved = localStorage.getItem("portal_bulletins");
    if (saved) return JSON.parse(saved);
    return [
      {
         id: "ann-1",
         title: "Submission of MCA Semester II Project SRS Guidelines",
         content: "All groups are required to upload their Software Engineering (MCA-204) Software Requirement Specifications on or before June 20th, 2026. Consolidate your class diagrams and system architecture charts.",
         date: "2026-06-04",
         author: "Prof. Ms. Divya K.",
         category: "Academic",
      },
      {
        id: "ann-2",
        title: "Campus Pool Drive by Cognizant Technology Solutions",
        content: "Registered Sem II students are informed that a Cognizant pool placement talk is scheduled on Friday at 10:30 AM in the Main Auditorium. Eligibility criteria require aggregate MCA CGPA of 7.25+.",
        date: "2026-06-01",
        author: "Placement Desk",
        category: "Placement",
      },
      {
        id: "ann-3",
        title: "Summer Student Hackathon registrations open online",
        content: "Registrations are open for the annual 24-Hour campus Software build marathon. Winning teams receive mentorship support from institutional incubator cells. Apply by the end of this week.",
        date: "2026-05-29",
        author: "Academic Committee",
        category: "Event",
      },
    ];
  });

  // 4. Student check-list task management data
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("portal_tasks");
    if (saved) return JSON.parse(saved);
    return [
      { id: "t-1", title: "Complete ML Practical Labs Record Sheet", dueDate: "2026-06-11", priority: "High", completed: false },
      { id: "t-2", title: "Software Engineering SRS Submission outline", dueDate: "2026-06-20", priority: "Medium", completed: false },
      { id: "t-3", title: "Return Advanced Java reference textbooks to Librarian Counter", dueDate: "2026-06-14", priority: "Low", completed: false },
      { id: "t-4", title: "Fill Web Tech Course Lab checklist check-ins", dueDate: "2026-06-08", priority: "Medium", completed: false },
    ];
  });

  // 5. Global Attendance Metric
  const [attendancePct, setAttendancePct] = useState(() => {
    const saved = localStorage.getItem("portal_attendance_pct");
    if (saved) return parseFloat(saved);
    return 76.26;
  });

  // 6. Lifted Leave Request history State
  const [leaves, setLeaves] = useState<LeaveRequest[]>(() => {
    const saved = localStorage.getItem("portal_leaves");
    if (saved) return JSON.parse(saved);
    return [
      { id: "le-1", type: "Sick", startDate: "2026-04-12", endDate: "2026-04-14", reason: "Viral fever and recommended bed rest by treating physician.", status: "Approved" },
      { id: "le-2", type: "Academic", startDate: "2026-05-18", endDate: "2026-05-18", reason: "Attending annual National Cyber Cryptography Hackathon.", status: "Approved" },
      { id: "le-3", type: "Casual", startDate: "2026-06-10", endDate: "2026-06-12", reason: "Settle family relocation housing arrangements.", status: "Pending" },
    ];
  });

  // 7. Lifted Bidirectional Advisor Chat history state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("portal_chat_messages");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "m-init",
        sender: "mentor",
        text: "Hello Prabhu Kumar! I am Dr. Anish Sharma, your designated MCA Advisor & Department Mentor. How can I guide you with your Semester II studies, project updates, or attendance guidelines today?",
        timestamp: "10:30 AM",
      }
    ];
  });
  const [isChatTyping, setIsChatTyping] = useState(false);

  // 8. Shared Calendar Events State (propagates from Teacher adding events to Student sections in real-time)
  const [calendarEvents, setCalendarEvents] = useState<any[]>(() => {
    const saved = localStorage.getItem("portal_calendar_events");
    if (saved && saved.trim() !== "") {
      try {
        return JSON.parse(saved);
      } catch (err) {
        // use fallback
      }
    }
    return [
      { id: "e1", title: "ML Labs Assessment", date: "2026-06-12", type: "Exam", description: "Practical execution and viva for machine learning subjects." },
      { id: "e2", title: "SE Project Deadline", date: "2026-06-20", type: "Assignment", description: "Submission of complete agile software requirements specification." },
      { id: "e3", title: "Web Tech Assessment", date: "2026-06-24", type: "Exam", description: "Theoretical and practical concepts of React JS." },
      { id: "e4", title: "Summer Hackathon", date: "2026-06-15", type: "Other", description: "Campus annual 24-hr software building marathon." },
      { id: "e5", title: "Semester Break begins", date: "2026-06-30", type: "Holiday", description: "End of MCA Semester II curriculum." },
    ];
  });

  // Sync logged in student's profile and global attendance with the master student registry dynamically
  useEffect(() => {
    if (session?.role === "student" && session.userId) {
      try {
        const studentList = get100Students();
        const matched = studentList.find(s => s.email.toLowerCase() === session.userId.toLowerCase());
        if (matched) {
          // If the registry attendance percentage differs from current state, synchronize them
          if (Math.abs(attendancePct - matched.attendancePct) > 0.01) {
            setAttendancePct(matched.attendancePct);
          }
          // Also sync any profile details that might have changed (like section, name, or phone)
          setProfile(prev => {
            if (
              prev.name !== matched.name ||
              prev.rollNo !== matched.usn ||
              prev.section !== matched.section ||
              prev.phone !== matched.phone ||
              prev.email !== matched.email
            ) {
              return {
                ...prev,
                name: matched.name,
                rollNo: matched.usn,
                section: matched.section,
                phone: matched.phone,
                email: matched.email
              };
            }
            return prev;
          });
        }
      } catch (err) {
        console.warn("Could not sync active student profile with registry list:", err);
      }
    } else {
      // Fallback for default non-session profile sync
      try {
        const studentList = get100Students();
        const matchedPrabhu = studentList.find(s => s.email.toLowerCase() === "prabhukumarbv87@gmail.com");
        if (matchedPrabhu) {
          setProfile(prev => {
            if (prev.rollNo !== matchedPrabhu.usn || prev.section !== matchedPrabhu.section) {
              return {
                ...prev,
                rollNo: matchedPrabhu.usn,
                section: matchedPrabhu.section
              };
            }
            return prev;
          });
        }
      } catch (err) {
        console.warn("Could not sync fallback profile with student registry:", err);
      }
    }
  }, [session, attendancePct]);

  // Sync state to local Storage
  useEffect(() => {
    if (session) {
      localStorage.setItem("portal_session", JSON.stringify(session));
    } else {
      localStorage.removeItem("portal_session");
    }
  }, [session]);

  useEffect(() => {
    localStorage.setItem("portal_profile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("portal_teacher_profile", JSON.stringify(teacherProfile));
  }, [teacherProfile]);

  useEffect(() => {
    localStorage.setItem("portal_library", JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem("portal_bulletins", JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem("portal_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("portal_leaves", JSON.stringify(leaves));
  }, [leaves]);

  useEffect(() => {
    localStorage.setItem("portal_chat_messages", JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    localStorage.setItem("portal_attendance_pct", String(attendancePct));
  }, [attendancePct]);

  useEffect(() => {
    localStorage.setItem("portal_calendar_events", JSON.stringify(calendarEvents));
  }, [calendarEvents]);

  // Sidebar dynamic navigation wrapper
  const getSimulatedReply = (userInput: string): string => {
    const text = userInput.toLowerCase();
    const firstName = profile?.name ? profile.name.split(" ")[0] : "Prabhu";
    
    if (text.includes("hello") || text.includes("hi") || text.includes("hey")) {
      return `Greetings, ${firstName}! Hope you are doing well. Are you looking for clarifications on the MCA syllabus, attendance requirements, or upcoming project deadlines?`;
    }
    
    if (text.includes("attendance") || text.includes("low") || text.includes("pct") || text.includes("75")) {
      return `${firstName}, your overall attendance is hovering around ${attendancePct.toFixed(2)}%. This isextremely close to the university threshold of 75.00%! I highly advise you to attend all forthcoming lectures in Machine Learning and Software Engineering to stay securely in the safety zone. Let me know if there's any difficulty attending.`;
    }

    if (text.includes("exam") || text.includes("practical") || text.includes("test") || text.includes("viva")) {
      return "The Mid-Semester Practical Assessments for Machine Learning (MCA-202) and Web Technologies (MCA-205) are scheduled between June 12th and June 15th, 2026. Please ensure your lab records are signed and compiled beforehand!";
    }

    if (text.includes("leave") || text.includes("absent") || text.includes("apply")) {
      return "If you need to apply for leave, please file detailed on-duty (OD) or sick leaves through the 'LEAVE DETAILS' portal. Provide a valid medical certificate or hackathon participation certificate so I can endorse and approve it.";
    }

    if (text.includes("project") || text.includes("se") || text.includes("software engineering")) {
      return "For your Software Engineering (SE MCA-204) project, the SRS document submission deadline is June 20th. I noticed you've checked off Unit I and Unit II. Keep collaborating on your agile sprints!";
    }

    if (text.includes("syllabus") || text.includes("subject") || text.includes("book") || text.includes("ds")) {
      return "For Data Structures (MCA-201), concentrate on Unit III (AVL trees, balanced trees) and Unit IV (graph metrics DFS/BFS). I recommend referencing 'Introduction to Algorithms' by Cormen, which is available in the library tab!";
    }

    if (text.includes("placement") || text.includes("job") || text.includes("placement stats")) {
      return "Our department placement cell is actively holding diagnostic mock trials. Since you are in Sem II, please keep your GitHub updated with the web technology labs we build this term. Ms. Sneha Patil will guide you during the Friday placement hours.";
    }

    return `Thank you for the update, ${firstName}. I have noted this down. I recommend maintaining focus on your upcoming lab evaluations. Let's schedule a brief sync in my cabin (Lab-203) during Wednesday reference hours if needed.`;
  };

  const handleApplyLeave = (type: LeaveRequest["type"], start: string, end: string, reason: string) => {
    const req: LeaveRequest = {
      id: `le-${Date.now()}`,
      type,
      startDate: start,
      endDate: end,
      reason,
      status: "Pending",
    };
    setLeaves([req, ...leaves]);
  };

  const handleUpdateLeaveStatus = (id: string, status: "Approved" | "Rejected") => {
    setLeaves((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status } : l))
    );
  };

  const handleSendMessage = (sender: "user" | "mentor", text: string) => {
    const userMsg: ChatMessage = {
      id: `chat-${Date.now()}`,
      sender,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setChatMessages((prev) => [...prev, userMsg]);

    // Simulated auto chatbot reply ONLY if logged in as student sending to mentor
    if (sender === "user" && session?.role === "student") {
      setIsChatTyping(true);
      setTimeout(() => {
        const reply: ChatMessage = {
          id: `chat-auto-${Date.now()}`,
          sender: "mentor",
          text: getSimulatedReply(text),
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setChatMessages((prev) => [...prev, reply]);
        setIsChatTyping(false);
      }, 1200);
    }
  };

  const setActiveTab = (tab: SidebarTab) => {
    setActiveTabState(tab);
    setIsMobileMenuOpen(false);
  };

  const updateProfile = (updated: StudentProfile) => {
    setProfile(updated);
    // Sync back to the 100 students list in localStorage
    try {
      const studentList = get100Students();
      const updatedList = studentList.map(s => {
        if (s.email.toLowerCase() === updated.email.toLowerCase() || s.usn === updated.rollNo) {
          return {
            ...s,
            name: updated.name,
            phone: updated.phone,
            section: updated.section
          };
        }
        return s;
      });
      localStorage.setItem("portal_student_records", JSON.stringify(updatedList));
    } catch (err) {
      console.warn("Could not sync profile update to registry:", err);
    }
  };

  const updateTeacherProfile = (updated: TeacherProfile) => {
    setTeacherProfile(updated);
  };

  const handleLogout = () => {
    setSession(null);
    localStorage.removeItem("portal_session");
    setActiveTabState("DASHBOARD");
  };

  const handleLoginSuccess = (role: "student" | "teacher", email: string) => {
    const userSes: UserSession = {
      role,
      userId: role === "student" ? email : "anish-advisor",
    };
    setSession(userSes);

    if (role === "student" && email) {
      try {
        const studentList = get100Students();
        const matched = studentList.find(s => s.email.toLowerCase() === email.trim().toLowerCase());
        if (matched) {
          const updatedProfile: StudentProfile = {
            name: matched.name,
            rollNo: matched.usn,
            sem: "Sem II",
            course: "MCA",
            section: matched.section,
            email: matched.email,
            phone: matched.phone,
            bloodGroup: matched.name === "PRABHU KUMAR B V" ? "O+" : "A+", // keep Prabhu's exact bloodGroup
            mentorName: "Dr. Anish Sharma",
            mentorEmail: "anish.sharma@college.edu",
            hostelBlock: matched.section === "Sec-A" ? "Block-B" : "Block-A",
            hostelRoom: String(100 + (parseInt(matched.usn.slice(-3)) || 42)),
          };
          setProfile(updatedProfile);
          setAttendancePct(matched.attendancePct);
        } else {
          // Fallback if not found in pre-generated list
          const nameParts = email.split("@")[0].split(".");
          const cleanName = nameParts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(" ");
          const updatedProfile: StudentProfile = {
            name: cleanName.toUpperCase() || "NEW STUDENT",
            rollNo: "1CR25MC" + String(Math.floor(Math.random() * 50 + 101)).padStart(3, "0"),
            sem: "Sem II",
            course: "MCA",
            section: "Sec-A",
            email: email.trim(),
            phone: "+91-9945091211",
            bloodGroup: "O+",
            mentorName: "Dr. Anish Sharma",
            mentorEmail: "anish.sharma@college.edu",
            hostelBlock: "Block-B",
            hostelRoom: "124",
          };
          setProfile(updatedProfile);
          setAttendancePct(82.4);
        }
      } catch (err) {
        console.warn("Error resolving logged-in student mapping:", err);
      }
    }
  };

  const toggleIssueBook = (id: string) => {
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          const checkOut = !b.isIssued;
          const duDat = checkOut
            ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] // 14-days return span
            : undefined;
          return { ...b, isIssued: checkOut, dueDate: duDat };
        }
        return b;
      })
    );
  };

  const addAnnouncement = (title: string, content: string, category: Announcement["category"]) => {
    const post: Announcement = {
      id: `ann-${Date.now()}`,
      title,
      content,
      date: new Date().toISOString().split("T")[0],
      author: session?.role === "teacher" ? "Dr. Anish Sharma (Senior Advisor)" : "Prabhu Kumar B V (Student)",
      category,
    };
    setAnnouncements([post, ...announcements]);
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const issuedBooksCount = books.filter((b) => b.isIssued).length;

  // View router renderer
  const renderTabContent = () => {
    const currentRole = session?.role || "student";
    const pendingLeaves = leaves.filter((l) => l.status === "Pending").length;

    switch (activeTab) {
      case "DASHBOARD":
        return (
          <DashboardView
            setActiveTab={setActiveTab}
            announcements={announcements}
            addAnnouncement={addAnnouncement}
            tasks={tasks}
            toggleTask={toggleTask}
            attendancePct={attendancePct}
            role={currentRole}
            pendingLeavesCount={pendingLeaves}
            calendarEvents={calendarEvents}
            studentName={profile.name}
          />
        );
      case "PROFILE":
        return (
          <ProfileView
            role={currentRole}
            studentProfile={profile}
            updateStudentProfile={updateProfile}
            teacherProfile={teacherProfile}
            updateTeacherProfile={updateTeacherProfile}
            attendancePct={attendancePct}
          />
        );
      case "SYLLABUS":
        return <SyllabusView role={currentRole} attendancePct={attendancePct} updateAttendancePct={setAttendancePct} />;
      case "ATTENDANCE":
        return <AttendanceView role={currentRole} attendancePct={attendancePct} updateAttendancePct={setAttendancePct} />;
      case "CALENDAR":
        return <CalendarView role={currentRole} events={calendarEvents} setEvents={setCalendarEvents} />;
      case "STUDENTS":
        return <StudentsView role={currentRole} loggedInEmail={profile.email} mode="registry" />;
      case "TIME TABLE":
        return <TimeTableView />;
      case "LIBRARY":
        return <LibraryView books={books} toggleIssueBook={toggleIssueBook} />;
      case "FEES DETAILS":
        return <FeesView profile={profile} />;
      case "LEAVE DETAILS":
        return (
          <LeaveView
            role={currentRole}
            leaves={leaves}
            onApplyLeave={handleApplyLeave}
            onUpdateLeaveStatus={handleUpdateLeaveStatus}
            profile={profile}
          />
        );
      case "HOSTEL":
        return <HostelView />;
      case "CONTACT MENTOR":
        return <StudentsView role={currentRole} loggedInEmail={profile.email} mode="counseling" />;
      case "BLOGS":
        return <BlogsView />;
      case "AI PREP":
        return (
          <AIPrepView
            role={currentRole}
            studentProfile={profile}
            teacherProfile={teacherProfile}
            setActiveTab={setActiveTab}
          />
        );
      case "PREPARATION":
        return (
          <PreparationView
            studentProfile={profile}
            setActiveTab={setActiveTab}
          />
        );
      default:
        return (
          <DashboardView
            setActiveTab={setActiveTab}
            announcements={announcements}
            addAnnouncement={addAnnouncement}
            tasks={tasks}
            toggleTask={toggleTask}
            attendancePct={attendancePct}
            role={currentRole}
            pendingLeavesCount={pendingLeaves}
            calendarEvents={calendarEvents}
            studentName={profile.name}
          />
        );
    }
  };

  // Switch strictly into Auth flow if no session registered
  if (!session) {
    return (
      <div id="auth-flow-wrapper" className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <LoginView onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  const isStudent = session.role === "student";

  return (
    <div id="student-portal-app" className="min-h-screen bg-gray-50 flex flex-col md:flex-row antialiased text-gray-800">
      
      {/* Handheld Devices Hamburger bar */}
      <header id="mobile-top-bar" className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-150 sticky top-0 z-45 shadow-xs">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#0066b2]" />
          <h1 className="text-xs font-extrabold uppercase tracking-widest text-[#0066b2]">Nexus Campus Portal</h1>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-1 text-gray-600 hover:bg-gray-100 rounded cursor-pointer"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar - responsive rendering hidden/displayed */}
      <div id="side-rail-wrapper" className={`${isMobileMenuOpen ? "block" : "hidden"} md:block`}>
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          profile={profile}
          teacherProfile={teacherProfile}
          role={session.role}
          issuedBooksCount={issuedBooksCount}
          onLogout={handleLogout}
        />
      </div>

      {/* Main viewport Container */}
      <main id="main-content-viewport" className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Banner Title of the active section */}
        <div className="mb-6 flex justify-between items-center pb-4 border-b border-gray-250/20">
          <div>
            <h1 id="viewport-active-tab-title" className="text-lg font-black text-slate-800 uppercase tracking-wider">
              {activeTab}
            </h1>
            <p className="text-xs text-gray-400 font-semibold mt-0.5 animate-in fade-in">
              Nexus Campus Portal &raquo; {isStudent ? profile.name : teacherProfile.name} &raquo; {activeTab.replace("DETAILS", "").trim()} view
            </p>
          </div>
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-150 text-blue-700 bg-blue-50/50 text-[10px] font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> {isStudent ? "Academic session: Sem II (MCA)" : `Faculty ID: ${teacherProfile.id}`}
          </div>
        </div>

        {/* View render slot */}
        <div id="viewport-render-slot" className="animate-in fade-in slide-in-from-bottom-2 duration-150">
          {renderTabContent()}
        </div>
      </main>
    </div>
  );
}
