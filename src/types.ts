/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StudentProfile {
  name: string;
  rollNo: string;
  sem: string;
  course: string;
  section: string;
  email: string;
  phone: string;
  bloodGroup: string;
  mentorName: string;
  mentorEmail: string;
  hostelBlock: string;
  hostelRoom: string;
  avatar?: string;
}

export interface TeacherProfile {
  name: string;
  id: string;
  role: string;
  dept: string;
  cabin: string;
  email: string;
  hours: string;
  phone: string;
  avatar?: string;
}

export interface UserSession {
  role: "student" | "teacher";
  userId: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
  category: "Academic" | "Event" | "Placement" | "General";
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  priority: "High" | "Medium" | "Low";
  completed: boolean;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  isIssued: boolean;
  dueDate?: string;
}

export interface FeeRecord {
  id: string;
  item: string;
  amount: number;
  paid: number;
  dueDate: string;
  status: "Paid" | "Pending" | "Partial";
}

export interface LeaveRequest {
  id: string;
  type: "Sick" | "Casual" | "Academic" | "Other";
  startDate: string;
  endDate: string;
  reason: string;
  status: "Approved" | "Pending" | "Rejected";
}

export interface ChatMessage {
  id: string;
  sender: "user" | "mentor";
  text: string;
  timestamp: string;
}

export interface Blog {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  likes: number;
  hasLiked?: boolean;
  comments: { author: string; text: string; date: string }[];
}

export type SidebarTab =
  | "DASHBOARD"
  | "PROFILE"
  | "SYLLABUS"
  | "CALENDAR"
  | "TIME TABLE"
  | "LIBRARY"
  | "FEES DETAILS"
  | "LEAVE DETAILS"
  | "HOSTEL"
  | "CONTACT MENTOR"
  | "BLOGS"
  | "ATTENDANCE"
  | "STUDENTS"
  | "AI PREP"
  | "PREPARATION";
