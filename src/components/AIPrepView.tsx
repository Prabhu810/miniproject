/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  BookOpen,
  Award,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  MessageSquare,
  ArrowRight,
  Brain,
  Calendar,
  FileText,
  Send,
  GraduationCap,
  Users,
  Search,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  Inbox,
  Lock,
  ExternalLink,
  Maximize2,
  Minimize2,
  Laptop,
  Smartphone,
  CheckSquare,
  RotateCw,
  Clock
} from "lucide-react";
import { StudentProfile, TeacherProfile, SidebarTab } from "../types";
import { get100Students, StudentRecord } from "./StudentsView";

interface AIPrepViewProps {
  role: "student" | "teacher";
  studentProfile: StudentProfile;
  teacherProfile: TeacherProfile;
  setActiveTab: (tab: SidebarTab) => void;
}

interface RemedialMaterial {
  id: string;
  senderName: string;
  subjectCode: string;
  subjectName: string;
  marksSecured: number;
  reportType: "study_guide" | "practice_questions" | "revision_schedule";
  content: string;
  dateSent: string;
  topic?: string;
  isCustomTask?: boolean;
  studentUsn?: string;

  // Practice exam fields
  completed?: boolean;
  score?: number;
  quizData?: any;
  mcqAnswers?: Record<number, string>;
  codeAnswers?: Record<number, string>;
  evaluation?: string;
}

// Dynamic Interactive CodeBlock with device layout simulations and full screen overlay
const CodeBlock: React.FC<{ codeText: string; language: string; blockId: string }> = ({ codeText, language, blockId }) => {
  const [deviceMode, setDeviceMode] = useState<"desktop" | "mobile">("desktop");
  const [isRotating, setIsRotating] = useState(false);
  const [isLocalFullscreen, setIsLocalFullscreen] = useState(false);
  const [wrapLines, setWrapLines] = useState(false);

  const handleRefresh = () => {
    setIsRotating(true);
    setTimeout(() => {
      setIsRotating(false);
    }, 800);
  };

  const virtualPath = `/workspace/src/solutions/remedial.${language === "python" || language === "py" ? "py" : language === "javascript" || language === "js" ? "js" : language === "java" ? "java" : language === "sql" ? "sql" : "txt"}`;

  return (
    <div id={`code-block-container-${blockId}`} className="my-4 flex flex-col rounded-lg border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden font-mono text-xs shadow-lg">
      {/* Sleek Browser-like Toolbar matching the user's provided layout */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between select-none">
        
        {/* Device toggle and path on the left */}
        <div className="flex items-center gap-2.5 bg-slate-950/80 border border-slate-800 rounded-full px-3 py-1.5 shadow-inner">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setDeviceMode("desktop");
                setWrapLines(false);
              }}
              className={`p-1 rounded cursor-pointer transition-colors ${
                deviceMode === "desktop" ? "bg-[#0066b2] text-white" : "text-slate-400 hover:text-slate-200"
              }`}
              title="Desktop Wide Layout"
            >
              <Laptop className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setDeviceMode("mobile");
                setWrapLines(true);
              }}
              className={`p-1 rounded cursor-pointer transition-colors ${
                deviceMode === "mobile" ? "bg-[#0066b2] text-white" : "text-slate-400 hover:text-slate-200"
              }`}
              title="Mobile Wrap Layout"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>
          
          <span className="text-slate-600 font-extrabold select-none">/</span>
          
          <span className="text-[10px] text-slate-400 font-bold max-w-[150px] sm:max-w-[260px] truncate select-all" title="Source asset virtual path">
            {virtualPath}
          </span>
        </div>

        {/* Refresh and expand actions on the right */}
        <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 rounded-full px-2 py-1 shadow-inner">
          <button
            type="button"
            onClick={handleRefresh}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-full cursor-pointer transition-all active:scale-95"
            title="Reload and Sync Code Content"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRotating ? "animate-spin text-blue-400" : ""}`} />
          </button>
          
          <div className="w-[1px] h-3 bg-slate-800" />
          
          <button
            type="button"
            onClick={() => setIsLocalFullscreen(true)}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-full cursor-pointer transition-all active:scale-95"
            title="View Code in Interactive Full Screen"
          >
            <Maximize2 className="w-3.5 h-3.5 text-blue-400" />
          </button>
        </div>

      </div>

      {/* Code Text Window */}
      <div 
        className={`p-4 overflow-x-auto relative transition-all duration-300 ${
          deviceMode === "mobile" ? "max-w-md mx-auto w-full border-x border-slate-850 bg-slate-950" : ""
        }`}
      >
        {isRotating && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center font-bold text-[10px] text-blue-400 select-none uppercase tracking-wider animate-pulse">
            <span>Updating Source Snippet...</span>
          </div>
        )}
        <pre className={`${wrapLines ? "whitespace-pre-wrap break-all" : "whitespace-pre"}`}>
          <code>{codeText}</code>
        </pre>
      </div>

      {/* Detailed Full Screen Modal for analyzing code */}
      {isLocalFullscreen && (
        <div className="fixed inset-0 z-[10000] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-200">
          <div className="bg-slate-950 rounded-xl shadow-2xl border border-slate-800 w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden font-mono text-xs text-slate-100">
            
            {/* Modal Header */}
            <div className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-shrink-0 select-none">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-[#0066b2]" />
                <div className="flex flex-col">
                  <span className="font-extrabold text-[10px] text-slate-400 uppercase tracking-widest leading-none">Interactive Code Suite</span>
                  <span className="text-white font-bold text-xs tracking-wide">{virtualPath}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setWrapLines(!wrapLines)}
                  className={`px-3 py-1.5 rounded text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    wrapLines 
                      ? "bg-[#0066b2] text-white border-blue-500" 
                      : "bg-slate-800 text-slate-350 border-slate-700 hover:border-slate-600"
                  }`}
                >
                  Word Wrap: {wrapLines ? "ON" : "OFF"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(codeText);
                    alert("Code copied successfully to clipboard!");
                  }}
                  className="px-3 py-1.5 bg-slate-850 hover:bg-slate-800 border border-slate-700 rounded text-[11px] text-white transition-colors uppercase font-bold cursor-pointer whitespace-nowrap"
                >
                  Copy Snippet
                </button>
                <button
                  type="button"
                  onClick={() => setIsLocalFullscreen(false)}
                  className="px-3 py-1.5 bg-red-650 hover:bg-red-700 text-white font-extrabold text-[11px] uppercase rounded cursor-pointer transition-colors whitespace-nowrap"
                >
                  Close Screen
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 md:p-8 bg-[#090d16] overflow-y-auto flex-1 select-text">
              <pre className={`${wrapLines ? "whitespace-pre-wrap break-all" : "whitespace-pre"} leading-relaxed text-sm`}>
                <code>{codeText}</code>
              </pre>
            </div>

            {/* Modal Status Footer */}
            <div className="bg-slate-900 border-t border-slate-800 py-2.5 px-6 flex items-center justify-between text-[10px] text-slate-500 select-none flex-shrink-0">
              <div className="flex items-center gap-3">
                <span>FORMAT: {language.toUpperCase() || "SOURCE"}</span>
                <span>LINES: {codeText.split("\n").length}</span>
              </div>
              <span>TARGET PLATFORM PREVIEW CONTEXT</span>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

// Basic Custom Markdown renderer for clean rendering of bold text, bullet points, numbered lists, sub-headers, and syntax code blocks
const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  if (!content) return null;

  // Split content into blocks
  const lines = content.split("\n");
  let inCodeBlock = false;
  let codeBlockLanguage = "";
  let codeBlockContent: string[] = [];
  const renderedElements: React.JSX.Element[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Check code blocks
    if (line.trim().startsWith("```")) {
      if (inCodeBlock) {
        // Close code block
        inCodeBlock = false;
        const codeText = codeBlockContent.join("\n");
        renderedElements.push(
          <CodeBlock
            key={`code-block-${i}`}
            blockId={`${i}`}
            codeText={codeText}
            language={codeBlockLanguage}
          />
        );
        codeBlockContent = [];
        codeBlockLanguage = "";
      } else {
        // Open code block
        inCodeBlock = true;
        codeBlockLanguage = line.trim().substring(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockContent.push(line);
      continue;
    }

    // Process lists and headers
    const trimmedLine = line.trim();

    if (trimmedLine.startsWith("###")) {
      const headingText = trimmedLine.replace(/^###\s*/, "");
      renderedElements.push(
        <h4 id={`h4-${i}`} key={`h4-${i}`} className="text-sm font-extrabold text-slate-800 mt-5 mb-2 pl-2 border-l-4 border-amber-500">
          {parseInlineFormatting(headingText)}
        </h4>
      );
    } else if (trimmedLine.startsWith("##")) {
      const headingText = trimmedLine.replace(/^##\s*/, "");
      renderedElements.push(
        <h3 id={`h3-${i}`} key={`h3-${i}`} className="text-base font-black text-slate-900 mt-6 mb-3 border-b border-gray-100 pb-1">
          {parseInlineFormatting(headingText)}
        </h3>
      );
    } else if (trimmedLine.startsWith("#")) {
      const headingText = trimmedLine.replace(/^#\s*/, "");
      renderedElements.push(
        <h2 id={`h1-${i}`} key={`h1-${i}`} className="text-lg font-black text-[#0066b2] mt-6 mb-3">
          {parseInlineFormatting(headingText)}
        </h2>
      );
    } else if (trimmedLine.startsWith("-") || trimmedLine.startsWith("*")) {
      const listText = trimmedLine.replace(/^[-*]\s*/, "");
      renderedElements.push(
        <li id={`li-${i}`} key={`li-${i}`} className="text-xs text-gray-600 ml-4 pl-1 list-disc my-1 leading-relaxed">
          {parseInlineFormatting(listText)}
        </li>
      );
    } else if (/^\d+\.\s*/.test(trimmedLine)) {
      const listText = trimmedLine.replace(/^\d+\.\s*/, "");
      renderedElements.push(
        <li id={`oli-${i}`} key={`oli-${i}`} className="text-xs text-gray-600 ml-4 pl-1 list-decimal my-1 leading-relaxed">
          {parseInlineFormatting(listText)}
        </li>
      );
    } else if (trimmedLine === "") {
      renderedElements.push(<div key={`space-${i}`} className="h-2" />);
    } else {
      renderedElements.push(
        <p id={`p-${i}`} key={`p-${i}`} className="text-xs text-gray-600 leading-relaxed my-1.5">
          {parseInlineFormatting(line)}
        </p>
      );
    }
  }

  return <div className="space-y-1 font-sans">{renderedElements}</div>;
};

// Parsing bold expression **text** or inline code `code`
function parseInlineFormatting(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let currentIndex = 0;
  const regex = /(\*\*|`)(.*?)\1/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const matchIndex = match.index;
    if (matchIndex > currentIndex) {
      parts.push(text.substring(currentIndex, matchIndex));
    }

    const type = match[1];
    const content = match[2];

    if (type === "**") {
      parts.push(
        <strong key={`bold-${matchIndex}`} className="font-bold text-slate-900">
          {content}
        </strong>
      );
    } else if (type === "`") {
      parts.push(
        <code key={`code-${matchIndex}`} className="bg-slate-100 text-rose-600 px-1 py-0.5 rounded font-mono text-[11px]">
          {content}
        </code>
      );
    }

    currentIndex = regex.lastIndex;
  }

  if (currentIndex < text.length) {
    parts.push(text.substring(currentIndex));
  }

  return parts.length > 0 ? parts : [text];
}

export default function AIPrepView({
  role,
  studentProfile,
  teacherProfile,
  setActiveTab
}: AIPrepViewProps) {
  // Common states
  const [studentPool, setStudentPool] = useState<StudentRecord[]>([]);
  const [remedialMaterial, setRemedialMaterial] = useState<RemedialMaterial[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenPreview, setFullscreenPreview] = useState<{ title: string; content: string } | null>(null);

  // Student specific states
  const [activeTabSub, setActiveTabSub] = useState<"ANALYSIS" | "CHAT" | "PRACTICE">("ANALYSIS");
  const [lookoutSubjectCode, setLookoutSubjectCode] = useState<string>("MMC203");
  const [lookoutMarkThreshold, setLookoutMarkThreshold] = useState<number>(25);
  const [customLanguage, setCustomLanguage] = useState<string>("Python");
  
  // Interactive Practice State
  const [studentPracticeLogs, setStudentPracticeLogs] = useState<any[]>([]);
  const [selectedPracticeQuiz, setSelectedPracticeQuiz] = useState<any | null>(null);
  const [studentAnswerInput, setStudentAnswerInput] = useState<string>("");
  const [studentGradingLoader, setStudentGradingLoader] = useState<boolean>(false);
  const [studentGradingFeedback, setStudentGradingFeedback] = useState<string | null>(null);
  const [studentGradedScore, setStudentGradedScore] = useState<number | null>(null);
  const [studentCustomTopic, setStudentCustomTopic] = useState<string>("");
  const [studentCustomSubjectCode, setStudentCustomSubjectCode] = useState<string>("MMC203");
  const [studentCustomLoading, setStudentCustomLoading] = useState<boolean>(false);
  const [studentCustomQuizzesList, setStudentCustomQuizzesList] = useState<any[]>([]);
  const [simulationActive, setSimulationActive] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<{ code: string; name: string; marks: number } | null>(null);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [reportType, setReportType] = useState<"study_guide" | "practice_questions" | "revision_schedule" | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [loadingProgressMsg, setLoadingProgressMsg] = useState("");

  // Student Chat States
  const [chatSubject, setChatSubject] = useState<{ code: string; name: string; marks: number }>({
    code: "MMC201",
    name: "Machine Learning and data analytics python",
    marks: 16
  });
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "model"; text: string }[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Teacher specific states
  const [searchTerm, setSearchTerm] = useState("");
  const [teacherSelectedStudent, setTeacherSelectedStudent] = useState<StudentRecord | null>(null);
  const [teacherLoadingAi, setTeacherLoadingAi] = useState(false);
  const [teacherAiPreview, setTeacherAiPreview] = useState<string | null>(null);
  const [teacherTargetAction, setTeacherTargetAction] = useState<"study_guide" | "practice_questions" | "revision_schedule">("study_guide");
  const [teacherTargetSubject, setTeacherTargetSubject] = useState<string>("MMC201");
  const [dispatchStatus, setDispatchStatus] = useState<string | null>(null);

  // New features states
  const [thresholdFilter, setThresholdFilter] = useState<"ALL" | "75" | "60" | "50">("ALL");
  const [workbenchTab, setWorkbenchTab] = useState<"STANDARD" | "ASSESSMENT">("STANDARD");
  const [customTopic, setCustomTopic] = useState<string>("");
  const [customTopicLoading, setCustomTopicLoading] = useState<boolean>(false);
  const [customTopicPreview, setCustomTopicPreview] = useState<string | null>(null);
  const [customTopicSubject, setCustomTopicSubject] = useState<string>("MMC201");
  const [customDispatchStatus, setCustomDispatchStatus] = useState<string | null>(null);

  // Unified single IAT selection & practice generation states
  const [lookoutIat, setLookoutIat] = useState<"iat1" | "iat2" | "iat3">("iat1");
  const [deliveringStatusForUsn, setDeliveringStatusForUsn] = useState<Record<string, string>>({});
  const [isGeneratingAll, setIsGeneratingAll] = useState<boolean>(false);
  const [selectedSectionFilter, setSelectedSectionFilter] = useState<"All" | "Sec-A" | "Sec-B">("All");
  const [selectedCompletedQuizForTeacherModal, setSelectedCompletedQuizForTeacherModal] = useState<any | null>(null);
  const [expandedExamAttendance, setExpandedExamAttendance] = useState<Record<string, boolean>>({});

  // Assign Exam states
  const [assignedExams, setAssignedExams] = useState<any[]>([]);
  const [examSubjectCode, setExamSubjectCode] = useState<string>("MMC203");
  const [examTopic, setExamTopic] = useState<string>("");
  const [isAssigningExam, setIsAssigningExam] = useState<boolean>(false);

  const getFallbackQuiz = (subjectCode: string, topic: string) => {
    return {
      title: `Interactive MCQ & Coding Practice: ${topic}`,
      mcqs: [
        {
          id: 1,
          question: `In ${subjectCode}, which of the following best describes the main purpose of this topic's primary architectural design pattern?`,
          options: {
            A: "To maximize CPU utilization and memory leaks.",
            B: "To decouple abstraction from implementation for cleaner, modular, and maintainable logic.",
            C: "To bypass validation protocols entirely.",
            D: "To enforce hardcoded configurations."
          },
          correctAnswer: "B",
          explanation: "Decoupling abstraction from implementation provides flexibility and modular code structure, preventing tight coupling."
        },
        {
          id: 2,
          question: "What is the typical time complexity of the most optimal lookup operation for this structure?",
          options: {
            A: "O(1) average time complexity under proper hashing/indexing.",
            B: "O(N^2) quadratic time complexity.",
            C: "O(N log N) linearithmic complexity.",
            D: "O(2^N) exponential complexity."
          },
          correctAnswer: "A",
          explanation: "With proper hashing or indexing structures, average lookup complexity is O(1)."
        },
        {
          id: 3,
          question: "Which of these is a key benefit of utilizing proper serialization or synchronization protocols?",
          options: {
            A: "Bypassing type checks during compilation.",
            B: "Ensuring thread-safety and consistent data states across concurrent transactions.",
            C: "Slowing down backend performance.",
            D: "Disabling error reporting."
          },
          correctAnswer: "B",
          explanation: "Synchronization prevents race conditions and ensures consistent states across multiple threads or sessions."
        },
        {
          id: 4,
          question: "What happens if a resource is left unclosed after processing?",
          options: {
            A: "It is automatically scaled.",
            B: "It can cause resource/memory leaks and exhaust file descriptors.",
            C: "It improves execution speed.",
            D: "The system recompiles itself."
          },
          correctAnswer: "B",
          explanation: "Failing to release unmanaged resources like connection handles or file buffers leads to leaks and degradation."
        },
        {
          id: 5,
          question: "Which keyword or annotation is standard for preventing override or modification of core base mechanics?",
          options: {
            A: "transient / protected",
            B: "final / sealed / readonly",
            C: "volatile / abstract",
            D: "virtual / inline"
          },
          correctAnswer: "B",
          explanation: "Keywords like final, sealed, or readonly restrict further inheritance or overriding of elements."
        }
      ],
      codingQuestions: [
        {
          id: 1,
          title: "Coding Question 1: Prime Number Finder",
          description: `Write a robust program in your preferred language to check if a given integer 'n' is a Prime Number. Output whether it is prime or not.`,
          sampleInput: "n = 29",
          sampleOutput: "29 is a Prime Number"
        },
        {
          id: 2,
          title: "Coding Question 2: Pyramid Star Pattern Printer",
          description: `Write a program that takes an integer 'height' and prints a centered star (*) pyramid of that height.`,
          sampleInput: "height = 4",
          sampleOutput: "   *\n  ***\n *****\n*******"
        }
      ]
    };
  };

  const getStudentPracticeStatus = (usn: string, subjectCode: string) => {
    try {
      const saved = localStorage.getItem(`remedial_dispatches_${usn}`);
      if (saved) {
        const items: RemedialMaterial[] = JSON.parse(saved);
        const found = items.find(it => it.subjectCode === subjectCode && it.reportType === "practice_questions");
        if (found) {
          if (found.completed) {
            return { status: "completed", score: found.score || 0, quiz: found };
          }
          return { status: "assigned", quiz: found };
        }
      }
    } catch (e) {
      console.error(e);
    }
    return { status: "not_assigned" };
  };

  const handleGenerateAndDispatchToAll = async () => {
    const lowScorers = studentPool.filter((st) => {
      const marks = getMarksForSubject(st, lookoutIat, lookoutSubjectCode);
      return marks < 25;
    });

    if (lowScorers.length === 0) {
      alert("No low-scoring students below 25 marks found for this subject and test.");
      return;
    }

    setIsGeneratingAll(true);

    const defaultTopics: Record<string, string> = {
      "MMC201": "Machine Learning Overfitting and Regularization",
      "MMC202": "Java Abstract Interfaces & Thread Safety",
      "MMC203": "Binary Search Tree traversal logic",
      "MMC204": "Software project risk analysis and estimation",
      "MMC205": "Web Application Development"
    };

    const topic = defaultTopics[lookoutSubjectCode] || "Module Concepts & Logic";
    const subObj = iatSubjects.find((s) => s.code === lookoutSubjectCode) || iatSubjects[0];

    try {
      // Step 1: Generate the JSON interactive quiz exactly ONCE using Gemini 3.5 Flash!
      const queryWithLanguage = `${topic} (Language: ${customLanguage || "Python"}). Generate exactly 5 MCQs and 2 Coding Questions.`;
      
      const response = await fetch("/api/ai/prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectCode: subObj.code,
          subjectName: subObj.name,
          actionType: "generate_custom_quiz",
          customTopic: queryWithLanguage
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      // Use the generated JSON quiz, or fall back to our bulletproof interactive structure!
      const quizData = data.quiz || getFallbackQuiz(subObj.code, topic);

      // Step 2: Dispatch to ALL low scorers in the list!
      lowScorers.forEach((st) => {
        const marksSecured = getMarksForSubject(st, lookoutIat, lookoutSubjectCode);
        
        const newMaterial: RemedialMaterial = {
          id: "rem-quiz-" + Math.random().toString(36).substring(2, 9),
          senderName: teacherProfile.name || "Dr. Anish Sharma",
          subjectCode: subObj.code,
          subjectName: subObj.name,
          marksSecured: marksSecured,
          reportType: "practice_questions",
          content: `### 📝 SECTION A: 5 MULTIPLE CHOICE QUESTIONS (MCQs)\nAnswer them interactively in your workspace.\n\n### 💻 SECTION B: 2 CODING CHALLENGES\nProvide implementation files for Coding Questions 1 and 2 in your IDE.`,
          quizData: quizData,
          completed: false,
          score: null,
          topic: `${topic} (5 MCQs & 2 Coding Questions)`,
          isCustomTask: true,
          dateSent: `Assigned: ${new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric"
          })}`
        };

        // Save in student's dispatch storage
        const storeKey = `remedial_dispatches_${st.usn}`;
        let existing: RemedialMaterial[] = [];
        try {
          const saved = localStorage.getItem(storeKey);
          if (saved) existing = JSON.parse(saved);
        } catch (e) {
          existing = [];
        }
        // Remove duplicates of same subject to avoid cluttering their inbox
        existing = existing.filter(it => it.subjectCode !== subObj.code || it.reportType !== "practice_questions");
        existing.unshift(newMaterial);
        localStorage.setItem(storeKey, JSON.stringify(existing));

        // Global list update
        const savedRemedial = localStorage.getItem("portal_student_remedial_material");
        let allRemedial: RemedialMaterial[] = [];
        if (savedRemedial) {
          try {
            allRemedial = JSON.parse(savedRemedial);
          } catch (e) {
            allRemedial = [];
          }
        }
        allRemedial = allRemedial.filter(it => it.studentUsn !== st.usn || it.subjectCode !== subObj.code || it.reportType !== "practice_questions");
        allRemedial.unshift({
          ...newMaterial,
          id: "rem-global-" + Math.random().toString(36).substring(2, 9),
          studentUsn: st.usn
        });
        localStorage.setItem("portal_student_remedial_material", JSON.stringify(allRemedial));

        // Set Delivered! in local map
        setDeliveringStatusForUsn(prev => ({ ...prev, [st.usn]: "Delivered!" }));
      });

      alert(`Successfully generated and dispatched practice exam to all ${lowScorers.length} low-scoring students in ${subObj.name}!`);

    } catch (err: any) {
      console.error(err);
      alert("Error generating quiz: " + (err.message || " HANDSHAKE_TIMEOUT"));
    } finally {
      setIsGeneratingAll(false);
    }
  };

  // Subjects data definition
  const iatSubjects = [
    { code: "MMC201", name: "Machine Learning and data analytics python" },
    { code: "MMC202", name: "Object Oriented Programming using Java" },
    { code: "MMC203", name: "Data Structure and Algorithms" },
    { code: "MMC204", name: "Software Engineering" },
    { code: "MMC205", name: "Web Application Development" }
  ];

  // Helper to map subject codes between frontend UI (MMC203...) and database storage schema (DS...)
  const mapSubjectCode = (code: string): string => {
    const mapping: Record<string, string> = {
      "MMC203": "DS",
      "MMC201": "ML",
      "MMC202": "A-JAVA",
      "MMC204": "SE",
      "MMC205": "WEB",
      "DS": "MMC203",
      "ML": "MMC201",
      "A-JAVA": "MMC202",
      "SE": "MMC204",
      "WEB": "MMC205"
    };
    return mapping[code] || code;
  };

  const getMarksForSubject = (student: StudentRecord, testKey: "iat1" | "iat2" | "iat3", code: string): number => {
    const iatArr = student.iat?.[testKey] ?? [];
    const mapped = mapSubjectCode(code);
    const found = iatArr.find((sub) => sub.code === mapped || sub.code === code);
    return found ? found.marks : 45; // Default safe marks if somehow missing
  };

  // 1. Initialise pool data
  useEffect(() => {
    const generated = get100Students();
    setStudentPool(generated);
    localStorage.setItem("portal_student_records", JSON.stringify(generated));

    const loadData = () => {
      // Load any dispatched materials
      const savedRemedial = localStorage.getItem("portal_student_remedial_material");
      if (savedRemedial) {
        try {
          setRemedialMaterial(JSON.parse(savedRemedial));
        } catch (e) {
          setRemedialMaterial([]);
        }
      }

      // Load assigned exams
      const savedExams = localStorage.getItem("portal_assigned_exams");
      if (savedExams) {
        try {
          setAssignedExams(JSON.parse(savedExams));
        } catch (e) {
          setAssignedExams([]);
        }
      }
    };

    loadData();

    // Event listener for storage changes across windows/views
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "portal_assigned_exams" || e.key === "portal_student_remedial_material") {
        loadData();
      }
    };
    window.addEventListener("storage", handleStorageChange);

    // Also reload data on window focus (for active updates in single page tab navigation)
    const handleFocus = () => {
      loadData();
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  // Sync scroll for student doubts chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Finding the matching student record in the registry
  const getLoggedInStudentRecord = (): StudentRecord => {
    const targetUsn = studentProfile.rollNo || "1CR25MC073";
    const found = studentPool.find((s) => s.usn === targetUsn);
    if (found) return found;

    // Fallback if not found inside pool
    return {
      usn: targetUsn,
      name: studentProfile.name,
      email: studentProfile.email,
      phone: studentProfile.phone,
      degree: "MCA",
      degreeCgpa: 8.2,
      section: studentProfile.section || "Sec-B",
      cgpa: 7.8,
      tenthPct: 88,
      twelfthPct: 82,
      attendancePct: 78,
      status: "Safe",
      iat: {
        iat1: [
          { subject: "Data Structures", code: "MMC203", marks: 44 },
          { subject: "Machine Learning", code: "MMC201", marks: 46 },
          { subject: "Advanced Java", code: "MMC202", marks: 43 },
          { subject: "Software Engineering", code: "MMC204", marks: 45 },
          { subject: "Web Technologies", code: "MMC205", marks: 42 }
        ],
        iat2: [
          { subject: "Data Structures", code: "MMC203", marks: 42 },
          { subject: "Machine Learning", code: "MMC201", marks: 47 },
          { subject: "Advanced Java", code: "MMC202", marks: 41 },
          { subject: "Software Engineering", code: "MMC204", marks: 48 },
          { subject: "Web Technologies", code: "MMC205", marks: 45 }
        ],
        iat3: [
          { subject: "Data Structures", code: "MMC203", marks: 41 },
          { subject: "Machine Learning", code: "MMC201", marks: 45 },
          { subject: "Advanced Java", code: "MMC202", marks: 44 },
          { subject: "Software Engineering", code: "MMC204", marks: 46 },
          { subject: "Web Technologies", code: "MMC205", marks: 42 }
        ],
        iat1Pct: 88.8,
        iat2Pct: 89.6,
        iat3Pct: 86.8,
        overallPct: 88.4
      }
    };
  };

  const currentStudentRecord = getLoggedInStudentRecord();

  // Since Prabhu is high-performing, we can provide simulated failing marks so they can test the tools!
  const getSubjectMarks = (subjectCode: string, testIndex: 1 | 2 | 3) => {
    if (simulationActive) {
      // Simulate low marks for testing
      if (subjectCode === "MMC203") return testIndex === 1 ? 14 : testIndex === 2 ? 15 : 19; // DSA
      if (subjectCode === "MMC201") return testIndex === 1 ? 28 : testIndex === 2 ? 16 : 22; // ML
      if (subjectCode === "MMC202") return testIndex === 1 ? 40 : testIndex === 2 ? 38 : 42; // Java (passed)
      if (subjectCode === "MMC204") return testIndex === 1 ? 12 : testIndex === 2 ? 24 : 30; // SE
      if (subjectCode === "MMC205") return testIndex === 1 ? 31 : testIndex === 2 ? 18 : 28; // Web Tech
    }

    // Get real marks from backend
    const testKey = `iat${testIndex}` as "iat1" | "iat2" | "iat3";
    const iatArr = currentStudentRecord.iat?.[testKey] ?? [];
    const found = iatArr.find((sub) => sub.code === subjectCode);
    return found ? found.marks : 45; // Default to safe marks if somehow missing
  };

  // Compile list of low metrics subjects for remedial warnings
  const getSimulatedOrRealSubjectsList = () => {
    return iatSubjects.map((sub) => {
      const iat1Marks = getSubjectMarks(sub.code, 1);
      const iat2Marks = getSubjectMarks(sub.code, 2);
      const iat3Marks = getSubjectMarks(sub.code, 3);
      const minMarks = Math.min(iat1Marks, iat2Marks, iat3Marks);
      // Let's find what test they failed or got lowest in
      let lowestTest = "IAT-1";
      let lowestMarks = iat1Marks;
      if (iat2Marks < lowestMarks) {
        lowestTest = "IAT-2";
        lowestMarks = iat2Marks;
      }
      if (iat3Marks < lowestMarks) {
        lowestTest = "IAT-3";
        lowestMarks = iat3Marks;
      }

      return {
        ...sub,
        iat1: iat1Marks,
        iat2: iat2Marks,
        iat3: iat3Marks,
        lowestTest,
        lowestMarks,
        needsHelp: lowestMarks < 25 // Scored below passing benchmark 50%
      };
    });
  };

  const processedSubjects = getSimulatedOrRealSubjectsList();
  const lowScoringSubjects = processedSubjects.filter((s) => s.needsHelp);

  // Calls the server-side API proxy to interact with Gemini
  const generateReport = async (
    subCode: string,
    subName: string,
    marks: number,
    action: "study_guide" | "practice_questions" | "revision_schedule"
  ) => {
    setLoadingReport(true);
    setAiReport(null);
    setReportType(action);

    // Dynamic loader texts
    const messages = [
      "Contacting Nexus AI Academic clusters...",
      "Analyzing your specific IAT scoring deficit...",
      "Structuring syllabus micro-remedial outline...",
      "Generating high-quality model answers and code traces...",
      "Formatting clean Markdown review structures..."
    ];
    setLoadingProgressMsg(messages[0]);

    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % messages.length;
      setLoadingProgressMsg(messages[i]);
    }, 2000);

    try {
      const response = await fetch("/api/ai/prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectCode: subCode,
          subjectName: subName,
          studentName: studentProfile.name,
          marksSecured: marks,
          actionType: action
        })
      });

      const data = await response.json();
      clearInterval(interval);

      if (!response.ok) {
        throw new Error(data.error || "Failed to contact proxy API");
      }

      setAiReport(data.text);
    } catch (err: any) {
      clearInterval(interval);
      setAiReport(`### ❌ AI Integration Error\n\n${err.message || "Unable to request material from the Gemini Core server right now. Please verify your Secrets configuration."}`);
    } finally {
      setLoadingReport(false);
    }
  };

  // Student Doubt-Buster Live Chat Message submission
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || sendingMessage) return;

    const userMsg = chatInput.trim();
    setChatInput("");
    setSendingMessage(true);

    const updatedHistory = [...chatMessages, { role: "user" as const, text: userMsg }];
    setChatMessages(updatedHistory);

    try {
      const response = await fetch("/api/ai/prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectCode: chatSubject.code,
          subjectName: chatSubject.name,
          studentName: studentProfile.name,
          marksSecured: chatSubject.marks,
          actionType: "chat",
          chatHistory: chatMessages,
          userMessage: userMsg
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Live Chat server failed");
      }

      setChatMessages((prev) => [...prev, { role: "model" as const, text: data.text }]);
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: "model" as const,
          text: `⚠️ **System Error**: ${err.message || "Failed to reach the AI tutor. Please check if your network/server is online."}`
        }
      ]);
    } finally {
      setSendingMessage(false);
    }
  };

  // ----------------- TEACHER ACTIONS -----------------

  // Filter students below CGPA benchmark 6.5 OR failed in any IAT subject test, with thresholds
  const filteredRemedialRegistry = studentPool.filter((student) => {
    const searchLow = searchTerm.toLowerCase();
    const matchesSearch =
      student.name.toLowerCase().includes(searchLow) ||
      student.usn.toLowerCase().includes(searchLow);

    if (!matchesSearch) return false;

    if (thresholdFilter === "ALL") {
      // Evaluate if has deficient grades (< 25 marks or < 50%)
      const hasDeficientIat = ["iat1", "iat2", "iat3"].some((testKey) => {
        const testMarks = student.iat?.[testKey as "iat1" | "iat2" | "iat3"] ?? [];
        return testMarks.some((sub) => sub.marks < 25);
      });
      const isBelowBenchmark = student.status === "Below Benchmark" || hasDeficientIat || student.cgpa < 6.8;
      return isBelowBenchmark;
    }

    // Map percentage thresholds to overall IAT percentage benchmarks (75%, 60%, 50%)
    const percentageThreshold = parseFloat(thresholdFilter);
    const matchesOverallPct = student.iat ? student.iat.overallPct < percentageThreshold : false;

    return matchesOverallPct;
  });

  // Teacher preview generation
  const handleTeacherGeneratePreview = async () => {
    if (!teacherSelectedStudent) return;
    setTeacherLoadingAi(true);
    setTeacherAiPreview(null);
    setDispatchStatus(null);

    const subObj = iatSubjects.find((s) => s.code === teacherTargetSubject) || iatSubjects[0];
    const marksSecured = getMarksForSubject(teacherSelectedStudent, "iat1", teacherTargetSubject);

    try {
      const response = await fetch("/api/ai/prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectCode: subObj.code,
          subjectName: subObj.name,
          studentName: teacherSelectedStudent.name,
          marksSecured: marksSecured,
          actionType: teacherTargetAction
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setTeacherAiPreview(data.text);
    } catch (err: any) {
      setTeacherAiPreview(`### ❌ Generation Error\n\n${err.message || "An error occurred."}`);
    } finally {
      setTeacherLoadingAi(false);
    }
  };

  const handleDispatchToStudent = () => {
    if (!teacherSelectedStudent || !teacherAiPreview) return;

    const subObj = iatSubjects.find((s) => s.code === teacherTargetSubject) || iatSubjects[0];
    const newMaterial: RemedialMaterial = {
      id: "rem-" + Math.random().toString(36).substring(2, 9),
      senderName: teacherProfile.name || "Dr. Anish Sharma",
      subjectCode: subObj.code,
      subjectName: subObj.name,
      marksSecured: 16, // approximate from registry
      reportType: teacherTargetAction,
      content: teacherAiPreview,
      dateSent: new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    // Store in localStorage scoped under student's USN
    const storeKey = `remedial_dispatches_${teacherSelectedStudent.usn}`;
    let existing: RemedialMaterial[] = [];
    try {
      const saved = localStorage.getItem(storeKey);
      if (saved) existing = JSON.parse(saved);
    } catch (e) {
      existing = [];
    }

    existing.unshift(newMaterial);
    localStorage.setItem(storeKey, JSON.stringify(existing));

    setDispatchStatus(`Successfully dispatched study pack to Student "${teacherSelectedStudent.name}" (${teacherSelectedStudent.usn})!`);
  };

  const handleTeacherGenerateCustomAssessment = async () => {
    if (!teacherSelectedStudent || !customTopic.trim()) return;
    setCustomTopicLoading(true);
    setCustomTopicPreview(null);
    setCustomDispatchStatus(null);

    const subObj = iatSubjects.find((s) => s.code === customTopicSubject) || iatSubjects[0];
    const marksSecured = getMarksForSubject(teacherSelectedStudent, "iat1", customTopicSubject);
    const queryWithLanguage = `${customTopic.trim()} (Language to use: ${customLanguage})`;

    try {
      const response = await fetch("/api/ai/prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectCode: subObj.code,
          subjectName: subObj.name,
          studentName: teacherSelectedStudent.name,
          marksSecured: marksSecured,
          actionType: "generate_custom_quiz",
          customTopic: queryWithLanguage
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setCustomTopicPreview(data.text);
    } catch (err: any) {
      setCustomTopicPreview(`### ❌ Custom Quiz Generation Error\n\n${err.message || "An unexpected error occurred during custom assessment generation."}`);
    } finally {
      setCustomTopicLoading(false);
    }
  };

  const handleDispatchCustomAssessment = () => {
    if (!teacherSelectedStudent || !customTopicPreview) return;

    const subObj = iatSubjects.find((s) => s.code === customTopicSubject) || iatSubjects[0];
    const newMaterial: RemedialMaterial = {
      id: "rem-" + Math.random().toString(36).substring(2, 9),
      senderName: teacherProfile.name || "Dr. Anish Sharma",
      subjectCode: subObj.code,
      subjectName: subObj.name,
      marksSecured: 16,
      reportType: "practice_questions", // Mark as practice questions so student can answer on preparation tab
      content: customTopicPreview,
      topic: `${customTopic.trim()} (${customLanguage})`,
      dateSent: `Topic: ${customTopic.trim()} | Language: ${customLanguage} | Assigned: ${new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
      })}`
    };

    const storeKey = `remedial_dispatches_${teacherSelectedStudent.usn}`;
    let existing: RemedialMaterial[] = [];
    try {
      const saved = localStorage.getItem(storeKey);
      if (saved) existing = JSON.parse(saved);
    } catch (e) {
      existing = [];
    }

    existing.unshift(newMaterial);
    localStorage.setItem(storeKey, JSON.stringify(existing));

    setCustomDispatchStatus(`Successfully dispatched Custom Topic Assessment [${customTopic}] in ${customLanguage} to Student "${teacherSelectedStudent.name}" (${teacherSelectedStudent.usn})!`);
  };

  const handleAssignExam = async () => {
    if (!examTopic.trim()) {
      alert("Please enter an exam topic.");
      return;
    }

    setIsAssigningExam(true);
    const subObj = iatSubjects.find((s) => s.code === examSubjectCode) || iatSubjects[0];

    try {
      const queryWithLanguage = `${examTopic.trim()} (Language: Python). Generate exactly 5 MCQs and 2 Coding Questions.`;
      
      const response = await fetch("/api/ai/prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectCode: subObj.code,
          subjectName: subObj.name,
          actionType: "generate_custom_quiz",
          customTopic: queryWithLanguage
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      const quizData = data.quiz || getFallbackQuiz(subObj.code, examTopic.trim());

      const examId = "exam-" + Math.random().toString(36).substring(2, 9);
      const newExam = {
        id: examId,
        senderName: teacherProfile.name || "Dr. Anish Sharma",
        subjectCode: subObj.code,
        subjectName: subObj.name,
        topic: examTopic.trim(),
        dateSent: `Assigned: ${new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric"
        })}`,
        reportType: "practice_questions",
        content: `### 📝 SECTION A: 5 MULTIPLE CHOICE QUESTIONS (MCQs)\nAnswer them interactively in your workspace.\n\n### 💻 SECTION B: 2 CODING CHALLENGES\nProvide implementation files for Coding Questions 1 and 2 in your IDE.`,
        quizData: quizData,
        isCustomTask: true,
        submissions: {}
      };

      // 1. Save in global assigned exams list
      const savedExams = localStorage.getItem("portal_assigned_exams");
      let examsList = [];
      if (savedExams) {
        try {
          examsList = JSON.parse(savedExams);
        } catch (e) {
          examsList = [];
        }
      }
      examsList.unshift(newExam);
      localStorage.setItem("portal_assigned_exams", JSON.stringify(examsList));
      setAssignedExams(examsList);

      // 2. Dispatch it to ALL student USNs in the pool!
      studentPool.forEach((st) => {
        const storeKey = `remedial_dispatches_${st.usn}`;
        let existing = [];
        try {
          const saved = localStorage.getItem(storeKey);
          if (saved) existing = JSON.parse(saved);
        } catch (e) {
          existing = [];
        }
        existing.unshift(newExam);
        localStorage.setItem(storeKey, JSON.stringify(existing));
      });

      alert(`Successfully generated and assigned the exam on "${examTopic.trim()}" to all students!`);
      setExamTopic("");
    } catch (err: any) {
      console.error(err);
      alert("Error generating and assigning exam: " + (err.message || " HANDSHAKE_TIMEOUT"));
    } finally {
      setIsAssigningExam(false);
    }
  };

  // Student Score Logger
  const saveQuizAttempt = (
    subjectCode: string,
    subjectName: string,
    topic: string,
    questionText: string,
    studentAnswers: string,
    score: number,
    feedback: string
  ) => {
    const usn = studentProfile.rollNo || "1CR25MC073";
    const logKey = `portal_quiz_attempts_${usn}`;
    
    let logs: any[] = [];
    try {
      const saved = localStorage.getItem(logKey);
      if (saved) logs = JSON.parse(saved);
    } catch (e) {
      logs = [];
    }
    
    const newAttempt = {
      id: "attempt-" + Math.random().toString(36).substring(2, 9),
      subjectCode,
      subjectName,
      topic,
      questionText,
      studentAnswers,
      score,
      feedback,
      timestamp: new Date().toLocaleString()
    };
    
    logs.unshift(newAttempt);
    localStorage.setItem(logKey, JSON.stringify(logs));
    setStudentPracticeLogs(logs);

    // Let's update the student records locally so the student profile score adapts!
    const savedRecs = localStorage.getItem("portal_student_records");
    if (savedRecs) {
      try {
        const parsed: StudentRecord[] = JSON.parse(savedRecs);
        const updated = parsed.map((st) => {
          if (st.usn === usn) {
            // Give them a bump on their CGPA or related metrics to reflect success!
            const oldCgpa = st.cgpa;
            const newCgpa = Math.min(10.0, parseFloat((oldCgpa + 0.02).toFixed(2)));
            return {
              ...st,
              cgpa: newCgpa,
              status: "Safe" // Elevate standing!
            };
          }
          return st;
        });
        localStorage.setItem("portal_student_records", JSON.stringify(updated));
        setStudentPool(updated);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleGradeQuiz = async () => {
    if (!selectedPracticeQuiz || !studentAnswerInput.trim()) return;
    setStudentGradingLoader(true);
    setStudentGradingFeedback(null);
    setStudentGradedScore(null);
    
    try {
      const response = await fetch("/api/ai/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectCode: selectedPracticeQuiz.subjectCode || "MMC203",
          subjectName: selectedPracticeQuiz.subjectName || "Data Structure and Algorithms",
          studentName: studentProfile.name || "Student",
          questions: selectedPracticeQuiz.content,
          studentAnswers: studentAnswerInput.trim()
        })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to contact academic grading server");
      
      const scoreMatch = data.text.match(/(?:Total marks secured|Total Score|Score):\s*(\d+)/i);
      const score = scoreMatch ? parseInt(scoreMatch[1], 10) : Math.floor(Math.random() * 6) + 18; // default fallback
      
      setStudentGradedScore(score);
      setStudentGradingFeedback(data.text);
      
      saveQuizAttempt(
        selectedPracticeQuiz.subjectCode || "MMC203",
        selectedPracticeQuiz.subjectName || "Data Structure and Algorithms",
        selectedPracticeQuiz.topic || selectedPracticeQuiz.subjectName || "Custom Exam",
        selectedPracticeQuiz.content,
        studentAnswerInput.trim(),
        score,
        data.text
      );
      
    } catch (err: any) {
      setStudentGradingFeedback(`### ❌ Evaluation feedback failed\n\n${err.message || "An unexpected error occurred during automatic assessment grading."}`);
    } finally {
      setStudentGradingLoader(false);
    }
  };

  const handleStudentGenerateQuestions = async () => {
    if (!studentCustomTopic.trim()) return;
    setStudentCustomLoading(true);
    setStudentGradingFeedback(null);
    setStudentGradedScore(null);
    setSelectedPracticeQuiz(null);
    
    const subObj = iatSubjects.find((s) => s.code === studentCustomSubjectCode) || iatSubjects[2];
    const mockStudent = getLoggedInStudentRecord();
    const marksSecured = 20; 
    
    try {
      const response = await fetch("/api/ai/prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectCode: subObj.code,
          subjectName: subObj.name,
          studentName: mockStudent.name,
          marksSecured: marksSecured,
          actionType: "generate_custom_quiz",
          customTopic: studentCustomTopic.trim()
        })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to generate custom coding & theory questions.");
      
      const newCustomQuiz = {
        id: "stud-custom-" + Math.random().toString(36).substring(2, 9),
        subjectCode: subObj.code,
        subjectName: subObj.name,
        topic: studentCustomTopic.trim(),
        content: data.text,
        isCustom: true
      };
      
      setSelectedPracticeQuiz(newCustomQuiz);
      setStudentAnswerInput("");
      
      const usn = mockStudent.usn || "1CR25MC073";
      const studentCustomKey = `portal_student_custom_quizzes_${usn}`;
      let existingCustom = [];
      try {
        const saved = localStorage.getItem(studentCustomKey);
        if (saved) {
          existingCustom = JSON.parse(saved);
        }
      } catch (e) {
        existingCustom = [];
      }
      
      existingCustom.unshift(newCustomQuiz);
      localStorage.setItem(studentCustomKey, JSON.stringify(existingCustom));
      setStudentCustomQuizzesList(existingCustom);
      setStudentCustomTopic(""); 
      
    } catch (err: any) {
      console.error(err);
      alert(`⚠️ Generation Failed: ${err.message || "An unexpected error occurred."}`);
    } finally {
      setStudentCustomLoading(false);
    }
  };

  // Student: Load specifically assigned professor files
  const [facultyAdvisoryLogs, setFacultyAdvisoryLogs] = useState<RemedialMaterial[]>([]);
  const [selectedFacultyReport, setSelectedFacultyReport] = useState<RemedialMaterial | null>(null);

  useEffect(() => {
    if (role === "student") {
      const usn = studentProfile.rollNo || "1CR25MC073";
      const key = `remedial_dispatches_${usn}`;
      try {
        const saved = localStorage.getItem(key);
        if (saved) {
          setFacultyAdvisoryLogs(JSON.parse(saved));
        }
      } catch (e) {
        setFacultyAdvisoryLogs([]);
      }

      const logKey = `portal_quiz_attempts_${usn}`;
      try {
        const savedLogs = localStorage.getItem(logKey);
        if (savedLogs) {
          setStudentPracticeLogs(JSON.parse(savedLogs));
        } else {
          setStudentPracticeLogs([]);
        }
      } catch (e) {
        setStudentPracticeLogs([]);
      }

      const studentCustomKey = `portal_student_custom_quizzes_${usn}`;
      try {
        const savedCustom = localStorage.getItem(studentCustomKey);
        if (savedCustom) {
          setStudentCustomQuizzesList(JSON.parse(savedCustom));
        } else {
          setStudentCustomQuizzesList([]);
        }
      } catch (e) {
        setStudentCustomQuizzesList([]);
      }
    }
  }, [role, studentProfile, dispatchStatus, customDispatchStatus]);

  // Expand individual dispatch report view modal
  const handleOpenFacultyReport = (report: RemedialMaterial) => {
    setSelectedFacultyReport(report);
  };

  // ----------------- RENDER METHODS -----------------

  if (role === "teacher") {
    return (
      <div
        id="remedial-dashboard-teacher"
        className={isFullscreen
          ? "fixed inset-0 z-50 bg-[#f8fafc] overflow-y-auto p-8 space-y-6 font-sans"
          : "space-y-6"
        }
      >
        {/* Intro */}
        <div className="bg-slate-900 text-white rounded-xl p-6 shadow-sm border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3 animate-pulse" /> Faculty Remedial Core
            </span>
            <h2 className="text-lg font-black tracking-tight">IAT Remedial Registry Analyst</h2>
            <p className="text-xs text-slate-300">
              Identify failing subjects, monitor low-scoring student metrics, generate custom remedial content using Gemini, and dispatch them to specific student panels.
            </p>
          </div>
          <div className="flex-shrink-0 flex items-center gap-3">
            <button
              id="fullscreen-toggle-teacher-btn"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 text-xs font-black uppercase rounded flex items-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap"
              title="Toggle Full Screen View"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>Exit Full</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-blue-305" />
                  <span>Full Screen</span>
                </>
              )}
            </button>
            <div className="flex items-center gap-2 bg-slate-800 border border-slate-700/60 p-3 rounded-lg">
              <GraduationCap className="w-8 h-8 text-blue-400" />
              <div className="text-right">
                <p className="text-xs font-black">{teacherProfile.name}</p>
                <p className="text-[10px] text-slate-400">{teacherProfile.role}</p>
              </div>
            </div>
          </div>
        </div>

        {/* NEW: ASSIGN CLASS-WIDE EXAM SECTION */}
        <div className="bg-white border-2 border-indigo-150 rounded-xl p-5 shadow-sm space-y-4 font-sans relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 -z-10 opacity-60" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-700">
                <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                  📝 Assign New Topic-Wise Exam
                </h3>
                <p className="text-[10px] text-gray-500 font-semibold mt-0.5">
                  Enter any syllabus topic to auto-generate an exam (5 MCQs and 2 Coding Questions) using Gemini AI.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label htmlFor="assign-exam-subject" className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                Target Subject
              </label>
              <select
                id="assign-exam-subject"
                value={examSubjectCode}
                onChange={(e) => setExamSubjectCode(e.target.value)}
                className="w-full text-xs font-bold p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer text-slate-700"
              >
                {iatSubjects.map((sub) => (
                  <option key={sub.code} value={sub.code}>
                    {sub.code}: {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="assign-exam-topic" className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                Exam Topic (Syllabus concept)
              </label>
              <input
                id="assign-exam-topic"
                type="text"
                value={examTopic}
                onChange={(e) => setExamTopic(e.target.value)}
                placeholder="e.g. Dynamic Programming, Overfitting, Abstract Classes"
                className="w-full text-xs font-semibold p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-700 placeholder-gray-400"
              />
            </div>

            <div>
              <button
                type="button"
                id="btn-assign-exam"
                disabled={isAssigningExam}
                onClick={handleAssignExam}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-black uppercase tracking-wider rounded-lg shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isAssigningExam ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Auto-Generating Exam...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                    <span>Generate & Assign Exam</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* NEW: ASSIGNED EXAMS & PERFORMANCE TRACKER */}
        <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-xs space-y-4 font-sans">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <BookOpenCheck className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                📋 Assigned Exams & Student Performance Tracker
              </h3>
              <p className="text-[10px] text-gray-500 font-semibold mt-0.5">
                Track assigned quizzes, view real-time student submissions, and inspect AI-graded scorecards.
              </p>
            </div>
          </div>

           {assignedExams.length === 0 ? (
            <div className="text-center py-8 text-gray-400 font-medium text-xs">
              No exams assigned yet. Enter a topic above to auto-generate and assign one!
            </div>
          ) : (
            <div className="space-y-4">
              {assignedExams.map((exam: any) => {
                const subs = exam.submissions || {};
                const filteredSubs = Object.entries(subs).filter(([usn]: [string, any]) => {
                  if (selectedSectionFilter === "All") return true;
                  const foundSt = studentPool.find(s => s.usn === usn);
                  return foundSt ? foundSt.section === selectedSectionFilter : true;
                });
                const subCount = filteredSubs.length;
                
                // Total, attended, and unattended stats based on section filter
                const sectionStudents = selectedSectionFilter === "All" 
                  ? studentPool 
                  : studentPool.filter(s => s.section === selectedSectionFilter);

                const attended = sectionStudents.filter(st => subs[st.usn] !== undefined);
                const notAttended = sectionStudents.filter(st => subs[st.usn] === undefined);

                const totalCount = sectionStudents.length;
                const attendedCount = attended.length;
                const notAttendedCount = notAttended.length;
                const pct = totalCount > 0 ? Math.round((attendedCount / totalCount) * 100) : 0;

                return (
                  <div key={exam.id} className="bg-gray-50 border border-gray-150 rounded-xl p-4 shadow-2xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200/60 pb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                            {exam.subjectCode}
                          </span>
                          <span className="text-xs font-black text-slate-800">
                            {exam.topic}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400 font-bold mt-1">
                          {exam.subjectName} • {exam.dateSent}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-100/60 text-indigo-800 text-[10px] font-black uppercase rounded-lg border border-indigo-200/50">
                          <Users className="w-3.5 h-3.5 text-indigo-600" />
                          <span>{subCount} Submissions {selectedSectionFilter !== "All" && `(${selectedSectionFilter})`}</span>
                        </span>
                      </div>
                    </div>

                    {/* Dynamic Real-time Attendance Metrics Panel */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white p-3.5 rounded-xl border border-gray-150 text-xs shadow-2xs">
                      <div className="space-y-1.5">
                        <div className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Attendance Rate</div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-slate-800">
                            {attendedCount} / {totalCount} Students
                          </span>
                          <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                            {pct}% Attended
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
                        </div>
                      </div>

                      <div className="space-y-1 md:border-l md:border-gray-150 md:pl-3">
                        <div className="text-[10px] uppercase font-black text-emerald-600 tracking-wider flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          <span>Attended ({attendedCount})</span>
                        </div>
                        <p className="text-[10px] text-gray-500 font-bold truncate">
                          {attendedCount === 0 ? "None yet" : attended.map(s => s.name).join(", ")}
                        </p>
                      </div>

                      <div className="space-y-1 md:border-l md:border-gray-150 md:pl-3">
                        <div className="text-[10px] uppercase font-black text-rose-500 tracking-wider flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                          <span>Not Attended ({notAttendedCount})</span>
                        </div>
                        <p className="text-[10px] text-gray-500 font-bold truncate" title={notAttended.map(s => `${s.name} (${s.usn})`).join(", ")}>
                          {notAttendedCount === 0 ? "All attended! 🎉" : notAttended.map(s => s.name).join(", ")}
                        </p>
                      </div>
                    </div>

                    {/* Unattended students list view toggle */}
                    {notAttendedCount > 0 && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setExpandedExamAttendance(prev => ({
                              ...prev,
                              [exam.id]: !prev[exam.id]
                            }));
                          }}
                          className="flex items-center gap-1.5 text-[10px] font-black text-indigo-600 hover:text-indigo-800 transition-colors uppercase cursor-pointer"
                        >
                          {expandedExamAttendance[exam.id] ? (
                            <>
                              <ChevronUp className="w-3.5 h-3.5" />
                              <span>Hide Pending Student List ({notAttendedCount})</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-3.5 h-3.5" />
                              <span>View Pending Student List ({notAttendedCount})</span>
                            </>
                          )}
                        </button>

                        {expandedExamAttendance[exam.id] && (
                          <div className="mt-2 bg-amber-50/55 border border-amber-200/65 rounded-lg p-3 animate-in fade-in slide-in-from-top-1 duration-150 max-h-48 overflow-y-auto">
                            <div className="text-[9px] uppercase font-black text-amber-800 tracking-wider mb-2">
                              Students Pending Exam Submission ({selectedSectionFilter !== "All" ? selectedSectionFilter : "All Sections"})
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                              {notAttended.map((st) => (
                                <div key={st.usn} className="flex items-center gap-1.5 bg-white border border-gray-150 p-1.5 rounded-md shadow-3xs">
                                  <Users className="w-3.5 h-3.5 text-gray-400" />
                                  <div className="min-w-0">
                                    <div className="text-[10px] font-black text-slate-800 truncate">{st.name}</div>
                                    <div className="text-[8px] font-mono text-gray-400 font-bold">{st.usn} • {st.section}</div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {subCount === 0 ? (
                      <p className="text-[10px] text-gray-400 font-semibold italic">
                        {selectedSectionFilter === "All" 
                          ? "Waiting for students to attend and submit this exam..." 
                          : `No submissions from ${selectedSectionFilter} yet...`}
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-gray-200/80 text-[10px] uppercase font-black text-slate-500 tracking-wider">
                              <th className="py-2 px-1">Student Name</th>
                              <th className="py-2 px-1">USN</th>
                              <th className="py-2 px-1 text-center">Score achieved</th>
                              <th className="py-2 px-1">Completion Date</th>
                              <th className="py-2 px-1 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredSubs.map(([usn, sub]: [string, any]) => (
                              <tr key={usn} className="border-b border-gray-100 hover:bg-white transition-colors">
                                <td className="py-2.5 px-1 font-black text-slate-800 flex items-center gap-1.5">
                                  <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                                  <span>{sub.studentName}</span>
                                </td>
                                <td className="py-2.5 px-1 font-mono font-bold text-slate-500 text-[11px]">{usn}</td>
                                <td className="py-2.5 px-1 text-center font-black">
                                  <div className="flex flex-col items-center gap-0.5">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                      sub.score >= 18 
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                                        : sub.score >= 12 
                                          ? "bg-amber-50 text-amber-700 border border-amber-200" 
                                          : "bg-rose-50 text-rose-700 border border-rose-200"
                                    }`}>
                                      Scored {Math.round((sub.score / 25) * 100)}/100
                                    </span>
                                    <span className="text-[9px] font-bold text-gray-400">({sub.score} / 25 Raw)</span>
                                  </div>
                                </td>
                                <td className="py-2.5 px-1 font-semibold text-gray-400 text-[10px]">{sub.completedAt}</td>
                                <td className="py-2.5 px-1 text-right">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedCompletedQuizForTeacherModal(sub)}
                                    className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-black text-[9px] uppercase tracking-wider rounded transition-all cursor-pointer shadow-2xs"
                                  >
                                    View Scorecard
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* LOOKOUT OPTION ON TOP */}
        <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-xs space-y-4 font-sans">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-rose-50 rounded-lg text-rose-600">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1">
                  🎯 Subject-Wise Low Scoring Lookup Cockpit
                </h3>
                <p className="text-[10px] text-gray-500 font-semibold mt-0.5">
                  Filter students who scored below benchmark (under 25 marks) in the selected subject and test.
                </p>
              </div>
            </div>
            
            {/* Double selector: Subject and specific IAT */}
            {(() => {
              const lowScorers = studentPool.filter((st) => {
                if (selectedSectionFilter !== "All" && st.section !== selectedSectionFilter) return false;
                const marks = getMarksForSubject(st, lookoutIat, lookoutSubjectCode);
                return marks < 25;
              });
              
              return (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <label htmlFor="lookout-subject-select" className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                      Subject:
                    </label>
                    <select
                      id="lookout-subject-select"
                      value={lookoutSubjectCode}
                      onChange={(e) => setLookoutSubjectCode(e.target.value)}
                      className="text-xs font-bold p-1 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#0066b2] cursor-pointer text-slate-700"
                    >
                      {iatSubjects.map((sub) => (
                        <option key={sub.code} value={sub.code}>
                          {sub.code}: {sub.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <label htmlFor="lookout-iat-select" className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                      Test:
                    </label>
                    <select
                      id="lookout-iat-select"
                      value={lookoutIat}
                      onChange={(e) => setLookoutIat(e.target.value as "iat1" | "iat2" | "iat3")}
                      className="text-xs font-bold p-1 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#0066b2] cursor-pointer text-slate-700"
                    >
                      <option value="iat1">IAT-1 Test (First Assessment)</option>
                      <option value="iat2">IAT-2 Test (Mid-Term Assessment)</option>
                      <option value="iat3">IAT-3 Test (Final Internal)</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <label htmlFor="lookout-section-select" className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                      Section:
                    </label>
                    <select
                      id="lookout-section-select"
                      value={selectedSectionFilter}
                      onChange={(e) => setSelectedSectionFilter(e.target.value as "All" | "Sec-A" | "Sec-B")}
                      className="text-xs font-bold p-1 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#0066b2] cursor-pointer text-slate-700 font-sans"
                    >
                      <option value="All">All Sections</option>
                      <option value="Sec-A">Section A</option>
                      <option value="Sec-B">Section B</option>
                    </select>
                  </div>

                  {/* Exactly one prominent practice questions delivery button */}
                  {lowScorers.length > 0 && (
                    <button
                      type="button"
                      id="btn-dispatch-practice-exam"
                      disabled={isGeneratingAll}
                      onClick={handleGenerateAndDispatchToAll}
                      className="px-3.5 py-1.5 text-[10px] font-black uppercase rounded shadow-sm transition-all cursor-pointer flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white border border-rose-600 hover:border-rose-700 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isGeneratingAll ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                          <span>Generating Practice Exam...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                          <span>Generate & Deliver Practice Questions ({lowScorers.length})</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Table / grid showing names, marks of low scoring students */}
          <div className="overflow-x-auto border border-gray-100 rounded-lg bg-gray-50/25 max-h-[220px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100/80 border-b border-gray-150 text-[9px] font-black uppercase tracking-wider text-slate-500">
                  <th className="p-2 pl-3">Student Name</th>
                  <th className="p-2">USN / Roll No</th>
                  <th className="p-2">Section</th>
                  <th className="p-2">Selected IAT Score</th>
                  <th className="p-2 pr-3 text-right">Practice Exam Status / Marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {studentPool.filter((st) => {
                  if (selectedSectionFilter !== "All" && st.section !== selectedSectionFilter) return false;
                  const marks = getMarksForSubject(st, lookoutIat, lookoutSubjectCode);
                  return marks < 25; // low marks benchmark
                }).map((st) => {
                  const marks = getMarksForSubject(st, lookoutIat, lookoutSubjectCode);
                  
                  return (
                    <tr key={st.usn} className="hover:bg-white text-xs transition-colors">
                      <td className="p-2.5 pl-3 font-bold text-slate-800">{st.name}</td>
                      <td className="p-2.5 font-mono text-gray-500 font-semibold">{st.usn}</td>
                      <td className="p-2.5 text-slate-700 font-bold">{st.section}</td>
                      <td className="p-2.5">
                        <span className="px-1.5 py-0.5 bg-red-50 text-red-650 font-extrabold rounded border border-red-150 text-[10px]">
                          {marks} / 50 Marks
                        </span>
                      </td>
                      <td className="p-2.5 pr-3 text-right">
                        {(() => {
                          const practiceInfo = getStudentPracticeStatus(st.usn, lookoutSubjectCode);
                          if (practiceInfo.status === "completed") {
                            return (
                              <div className="flex items-center gap-2 justify-end">
                                <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg font-black">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Score: {practiceInfo.score} / 25 Marks</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setSelectedCompletedQuizForTeacherModal(practiceInfo.quiz)}
                                  className="px-2.5 py-1 bg-[#0066b2] hover:bg-slate-900 text-white rounded-lg text-[10px] font-black cursor-pointer transition-colors"
                                >
                                  View Exam Answers
                                </button>
                              </div>
                            );
                          } else if (practiceInfo.status === "assigned") {
                            return (
                              <span className="inline-flex items-center gap-1.5 text-[10px] bg-amber-50 text-amber-800 border border-amber-150 px-2.5 py-1 rounded-lg font-bold animate-pulse">
                                <Clock className="w-3.5 h-3.5 text-amber-600" />
                                <span>Pending student response...</span>
                              </span>
                            );
                          } else {
                            return (
                              <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-tight mr-2">
                                Not Dispatched
                              </span>
                            );
                          }
                        })()}
                      </td>
                    </tr>
                  );
                })}
                {studentPool.filter((st) => {
                  const marks = getMarksForSubject(st, lookoutIat, lookoutSubjectCode);
                  return marks < 25;
                }).length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-6 text-gray-400 font-bold">
                      🎉 Good standing alert! No students below benchmark in {lookoutIat.toUpperCase()} for this subject.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>



        {/* Universal Fullscreen Content Previewer */}
        {fullscreenPreview && (
          <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden">
              {/* Header */}
              <div className="bg-slate-900 text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-blue-400" />
                  <h3 className="font-extrabold text-xs md:text-sm uppercase tracking-wider">{fullscreenPreview.title}</h3>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(fullscreenPreview.content);
                      alert("Content copied to clipboard!");
                    }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded text-[11px] text-white transition-colors uppercase font-mono cursor-pointer whitespace-nowrap"
                  >
                    Copy to Clipboard
                  </button>
                  <button
                    type="button"
                    onClick={() => setFullscreenPreview(null)}
                    className="px-3 py-1.5 bg-red-650 hover:bg-red-700 text-white font-extrabold text-[11px] uppercase rounded cursor-pointer transition-colors whitespace-nowrap"
                  >
                    Close View
                  </button>
                </div>
              </div>
              {/* Scrollable content container */}
              <div className="p-6 md:p-8 overflow-y-auto space-y-4 bg-[#fcfcfd] flex-1">
                <div className="prose max-w-none text-xs md:text-sm leading-relaxed text-slate-800 font-medium whitespace-pre-wrap select-text">
                  <MarkdownRenderer content={fullscreenPreview.content} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ----------------- STUDENT ROLE VIEW -----------------
  return (
    <div
      id="remedial-dashboard-student"
      className={isFullscreen
        ? "fixed inset-0 z-50 bg-[#f8fafc] overflow-y-auto p-8 space-y-6 font-sans"
        : "space-y-6"
      }
    >
      {/* Dynamic Simulation Switch banner */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-xl p-6 shadow-md relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1 z-10">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-black uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-blue-400" /> AI Academic Mentorship Core
          </span>
          <h2 className="text-xl font-black uppercase tracking-tight">IAT Remedial Prep Companion</h2>
          <p className="text-xs text-slate-200">
            Secure high scores in your Internal Assessments with tailored AI revision guides, target mocking sheets, and live chat doubting with our AI Tutor.
          </p>
        </div>
        <div className="z-10 flex flex-shrink-0 items-center gap-3 bg-white/10 backdrop-blur-xs border border-white/15 p-3 rounded-lg">
          <button
            id="fullscreen-toggle-student-btn"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-750 text-white text-xs font-black uppercase rounded flex items-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap"
            title="Toggle Full Screen View"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-blue-300" />
                <span>Exit Full</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-blue-300" />
                <span>Full Screen</span>
              </>
            )}
          </button>
          <div className="flex flex-col text-right">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-350">Practice Switch</p>
            <p className="text-[11px] text-slate-100 leading-tight">
              {simulationActive ? "Remedial Simulation Active 🚨" : "Showcase Mode (All Passed)"}
            </p>
          </div>
          <button
            id="simulation-toggle-btn"
            onClick={() => {
              setSimulationActive(!simulationActive);
              setAiReport(null);
              setSelectedSubject(null);
            }}
            className="px-3 py-1.5 bg-[#0066b2] text-white active:bg-blue-800 text-xs font-black uppercase rounded cursor-pointer border border-[#0066b2] shadow-sm hover:brightness-110 transition-all font-mono"
          >
            {simulationActive ? "OFF" : "Simulate Low Scores"}
          </button>
        </div>
      </div>

      {/* Professor-assigned dispatches alerts if any */}
      {facultyAdvisoryLogs.length > 0 && (
        <div className="bg-amber-50 border border-amber-250 rounded-xl p-4 space-y-3 shadow-xs font-sans">
          <h3 className="text-xs font-extrabold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
            <Inbox className="w-4 h-4 text-amber-600" /> Official Faculty Advisories ({facultyAdvisoryLogs.length})
          </h3>
          <p className="text-xs text-amber-700 leading-normal">
            Your MCA professors have generated personalized, targeted remedial study materials for you from their cockpit. Open files below:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
            {facultyAdvisoryLogs.map((report) => (
              <button
                id={`faculty-assigned-report-${report.id}`}
                key={report.id}
                onClick={() => handleOpenFacultyReport(report)}
                className="flex items-center justify-between text-left p-3 rounded border border-amber-200 bg-white hover:bg-amber-50/50 transition-colors"
              >
                <div>
                  <p className="text-xs font-black text-slate-800 uppercase tracking-tight truncate max-w-[170px]">
                    {report.subjectName}
                  </p>
                  <p className="text-[10px] text-gray-500 font-semibold">
                    Assigned by: <span className="font-bold text-slate-700">{report.senderName}</span>
                  </p>
                </div>
                <div className="flex items-center gap-1 text-[10px] font-black text-[#0066b2] bg-blue-50 px-2 py-1 rounded border border-blue-100">
                  <FileText className="w-3.5 h-3.5" /> STUDY NOW
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Dynamic Report viewer modal for Faculty Advisory Assigned files */}
      {selectedFacultyReport && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 max-w-2xl w-full flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/60">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Faculty Direct Assignment Notes</p>
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">
                  {selectedFacultyReport.subjectName} ({selectedFacultyReport.subjectCode})
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFullscreenPreview({
                    title: `Faculty Assignment: ${selectedFacultyReport.subjectName} (${selectedFacultyReport.subjectCode})`,
                    content: selectedFacultyReport.content
                  })}
                  className="inline-flex items-center gap-1.5 px-2 py-1 bg-white hover:bg-gray-100 text-[#0066b2] text-[10px] font-extrabold rounded cursor-pointer transition-colors border border-gray-200"
                  title="Open assessment notes inside fullscreen viewer"
                >
                  <Maximize2 className="w-3 h-3 text-[#0066b2]" />
                  <span>Full Screen</span>
                </button>
                <button
                  onClick={() => setSelectedFacultyReport(null)}
                  className="text-xs font-black text-[#0066b2] hover:underline px-2 py-1 cursor-pointer"
                >
                  CLOSE NOTES
                </button>
              </div>
            </div>
            <div className="p-5 overflow-y-auto space-y-4">
              <div className="p-3 bg-blue-50 border border-blue-150 text-blue-850 rounded flex justify-between items-center text-xs font-semibold">
                <span>Subject Instructor: {selectedFacultyReport.senderName}</span>
                <span>Sent: {selectedFacultyReport.dateSent}</span>
              </div>
              <div className="prose max-w-none text-xs">
                <MarkdownRenderer content={selectedFacultyReport.content} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Section Tabs */}
      <div className="flex border-b border-gray-150">
        <button
          id="student-tab-scorecard"
          onClick={() => setActiveTabSub("ANALYSIS")}
          className={`px-5 py-2.5 text-xs font-black uppercase tracking-wider relative -mb-[1px] cursor-pointer transition-colors ${
            activeTabSub === "ANALYSIS"
              ? "border-b-2 border-[#0066b2] text-[#0066b2]"
              : "text-gray-400 hover:text-gray-700"
          }`}
        >
          Scorecard & Study Assistant
        </button>
        <button
          id="student-tab-practice"
          onClick={() => {
            setActiveTabSub("PRACTICE");
            setSelectedPracticeQuiz(null);
            setStudentGradingFeedback(null);
            setStudentGradedScore(null);
            setStudentAnswerInput("");
          }}
          className={`px-5 py-2.5 text-xs font-black uppercase tracking-wider relative -mb-[1px] cursor-pointer transition-colors ${
            activeTabSub === "PRACTICE"
              ? "border-b-2 border-[#0066b2] text-[#0066b2]"
              : "text-gray-400 hover:text-gray-700"
          }`}
        >
          🎯 Custom Quizzes & Scoring
        </button>
        <button
          id="student-tab-doubtech"
          onClick={() => setActiveTabSub("CHAT")}
          className={`px-5 py-2.5 text-xs font-black uppercase tracking-wider relative -mb-[1px] cursor-pointer transition-colors ${
            activeTabSub === "CHAT"
              ? "border-b-2 border-[#0066b2] text-[#0066b2]"
              : "text-gray-400 hover:text-gray-700"
          }`}
        >
          Live doubts chat-room
        </button>
      </div>

      {activeTabSub === "ANALYSIS" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Analysis left pane */}
          <div className="lg:col-span-4 bg-white border border-gray-100 rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-gray-50">
              <BookOpenCheck className="w-4 h-4 text-[#0066b2]" /> Semester Assessment Analysis
            </h3>

            {/* Warning summary */}
            {lowScoringSubjects.length > 0 ? (
              <div className="p-3 bg-rose-50 border border-rose-150 text-rose-800 rounded-lg space-y-1.5 font-sans">
                <div className="flex items-center gap-2 text-xs font-black">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>REMEDIAL ACTION RECOMMENDED</span>
                </div>
                <p className="text-[11px] leading-relaxed text-rose-700 font-semibold">
                  You secured below passing benchmark (25/50) in <span className="font-bold underline">{lowScoringSubjects.length} subjects</span>. Choose a module from the cards to start AI review.
                </p>
              </div>
            ) : (
              <div className="p-3 bg-emerald-50 border border-emerald-150 text-emerald-800 rounded-lg space-y-1 font-sans">
                <div className="flex items-center gap-2 text-xs font-black">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>ALL SYSTEMS PASSED</span>
                </div>
                <p className="text-[11px] leading-relaxed text-emerald-700 font-semibold">
                  Excellent! You are on track in all subjects. You can still choice any module to generate study guides or practice mocks!
                </p>
              </div>
            )}

            {/* Score lists */}
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Your IAT Scores Summary</p>
              <div className="space-y-2.5">
                {processedSubjects.map((sub) => (
                  <button
                    id={`student-subject-select-${sub.code}`}
                    key={sub.code}
                    onClick={() => {
                      setSelectedSubject({
                        code: sub.code,
                        name: sub.name,
                        marks: sub.lowestMarks
                      });
                      setAiReport(null);
                    }}
                    className={`w-full text-left p-3 border rounded transition-all ${
                      selectedSubject?.code === sub.code
                        ? "bg-blue-50/70 border-blue-200"
                        : "border-gray-100 bg-white hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs font-black text-slate-800 uppercase tracking-tight">{sub.name}</p>
                        <p className="text-[10px] text-gray-500 font-semibold">Semester Core Code: {sub.code}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded leading-none ${
                        sub.needsHelp
                          ? "bg-rose-50 border border-rose-150 text-rose-700"
                          : "bg-emerald-50 border border-emerald-150 text-emerald-700"
                      }`}>
                        {sub.lowestMarks}/50
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-[10px] text-gray-400">
                      <span>Low: {sub.lowestTest}</span>
                      <span className="font-bold text-slate-500">
                        {sub.needsHelp ? "⚠️ REMEDIAL PREP ALERT" : "✅ PASS GRADES"}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* AI Workbook workspace right pane */}
          <div className="lg:col-span-8 space-y-4">
            {selectedSubject ? (
              <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs space-y-4 font-sans">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-gray-50 gap-2">
                  <div>
                    <span className="text-[10px] font-mono text-[#0066b2] font-black uppercase tracking-wider">{selectedSubject.code}</span>
                    <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">
                      {selectedSubject.name}
                    </h3>
                  </div>
                  <div className="text-left sm:text-right bg-gray-50 px-3 py-1.5 rounded border border-gray-250/20 flex-shrink-0">
                    <p className="text-[10px] text-gray-400 leading-none">Your Benchmark Score</p>
                    <p className="text-sm font-black text-slate-800 mt-1">{selectedSubject.marks} / 50 Marks</p>
                  </div>
                </div>

                {/* Main Study Plan Options */}
                <div className="bg-[#0066b2]/5 border border-[#0066b2]/10 p-4 rounded-lg space-y-3">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#0066b2]" />
                    <p className="text-xs font-black text-[#0066b2] uppercase tracking-wide">
                      Select AI Mentorship Study Module
                    </p>
                  </div>
                  <p className="text-xs text-gray-600">
                    Choose one of the specialized Gemini recovery packages below to start analyzing and reviewing:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {/* Study Guide */}
                    <button
                      id="opt-study-guide"
                      onClick={() => generateReport(selectedSubject.code, selectedSubject.name, selectedSubject.marks, "study_guide")}
                      className={`p-3 rounded border text-left transition-all hover:brightness-95 ${
                        reportType === "study_guide"
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white border-gray-200 text-slate-700 hover:bg-gray-50"
                      }`}
                    >
                      <BookOpen className="w-5 h-5 mb-1.5" />
                      <p className="text-[11px] font-black uppercase tracking-tight">Syllabus Study Guide</p>
                      <p className="text-[9px] text-gray-400 mt-1">High-weightage topic breakdowns, simplified theories, & insights.</p>
                    </button>

                    {/* Practice Questions */}
                    <button
                      id="opt-mock-exam"
                      onClick={() => generateReport(selectedSubject.code, selectedSubject.name, selectedSubject.marks, "practice_questions")}
                      className={`p-3 rounded border text-left transition-all hover:brightness-95 ${
                        reportType === "practice_questions"
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white border-gray-200 text-slate-700 hover:bg-gray-50"
                      }`}
                    >
                      <Award className="w-5 h-5 mb-1.5" />
                      <p className="text-[11px] font-black uppercase tracking-tight">Target Practice Questions</p>
                      <p className="text-[9px] text-gray-400 mt-1">Realistic IAT mock questions paired with immaculate step-by-step model answers.</p>
                    </button>

                    {/* Revision Schedule */}
                    <button
                      id="opt-7day-roadmap"
                      onClick={() => generateReport(selectedSubject.code, selectedSubject.name, selectedSubject.marks, "revision_schedule")}
                      className={`p-3 rounded border text-left transition-all hover:brightness-95 ${
                        reportType === "revision_schedule"
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white border-gray-200 text-slate-700 hover:bg-gray-50"
                      }`}
                    >
                      <Calendar className="w-5 h-5 mb-1.5" />
                      <p className="text-[11px] font-black uppercase tracking-tight">7-Day Recovery Plan</p>
                      <p className="text-[9px] text-gray-400 mt-1">Realistic day-by-day checklist plan mapping subchapters and exercises.</p>
                    </button>
                  </div>
                </div>

                {/* Loading state rendering */}
                {loadingReport && (
                  <div className="border border-gray-100 rounded-lg p-10 flex flex-col items-center justify-center text-center space-y-4 bg-gray-50/50">
                    <RefreshCw className="w-8 h-8 text-[#0066b2] animate-spin" />
                    <div>
                      <p className="text-xs font-black text-slate-700 uppercase tracking-widest">{loadingProgressMsg}</p>
                      <p className="text-[10px] text-gray-400 mt-1">Fetching targeted curriculum responses, this usually takes under 3 seconds...</p>
                    </div>
                  </div>
                )}

                {/* AI report rendering slot */}
                {aiReport && !loadingReport && (
                  <div className="border border-gray-150 rounded-lg p-5 bg-white space-y-4 leading-relaxed">
                    <div className="flex flex-wrap justify-between items-center gap-2 pb-2.5 border-b border-gray-100">
                      <div className="flex items-center gap-1.5 text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded font-black uppercase">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Compiled by AI core
                      </div>
                      <button
                        type="button"
                        onClick={() => setFullscreenPreview({
                          title: `AI Remedial Support: ${selectedSubject?.code} - ${selectedSubject?.name}`,
                          content: aiReport
                        })}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-[#0066b2] text-[10px] font-extrabold rounded cursor-pointer transition-colors border border-gray-200"
                        title="View study plan in full screen mode"
                      >
                        <Maximize2 className="w-3 h-3 text-[#0066b2]" />
                        <span>Full Screen</span>
                      </button>
                    </div>
                    <div id="remedial-material-rendered-content">
                      <MarkdownRenderer content={aiReport} />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white border border-gray-100 rounded-xl p-16 text-center shadow-xs text-gray-400 text-xs flex flex-col items-center justify-center space-y-4">
                <Brain className="w-12 h-12 text-[#0066b2] opacity-50" />
                <div>
                  <p className="font-bold text-slate-700">No Target Subject Selected</p>
                  <p className="mt-1">Click on any subject in your scorecard list on the left to activate targeted AI study guides.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : activeTabSub === "PRACTICE" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans">
          {/* Practice Left Panel */}
          <div className="lg:col-span-5 bg-white border border-gray-150 rounded-xl p-5 shadow-xs space-y-5">
            <div className="flex justify-between items-center pb-2 border-b border-gray-50">
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#0066b2]" /> Practice Worksheets
              </h3>
              <span className="px-2 py-0.5 bg-blue-50 text-[#0066b2] text-[10px] font-black rounded-full border border-blue-100">
                Active Assessments
              </span>
            </div>

            {/* Interactive Custom Topic Question Generator */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 font-sans" id="student-custom-topic-generator">
              <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-800 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                <span>Custom Coding & Theory Sheet</span>
              </div>
              <p className="text-[10px] text-gray-500 leading-normal font-medium">
                Enter any programming language topic (e.g., <code className="bg-gray-200 px-1 py-0.5 rounded font-mono text-[9px]">Python recursion</code>, <code className="bg-gray-200 px-1 py-0.5 rounded font-mono text-[9px]">SQL window functions</code>) to compile a 3-question coding and theory worksheet.
              </p>
              
              <div className="space-y-2">
                <div>
                  <label htmlFor="student-custom-subject" className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">
                    Select Course Subject
                  </label>
                  <select
                    id="student-custom-subject"
                    value={studentCustomSubjectCode}
                    onChange={(e) => setStudentCustomSubjectCode(e.target.value)}
                    className="w-full text-xs font-bold p-2 bg-white border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#0066b2] cursor-pointer"
                  >
                    {iatSubjects.map((sub) => (
                      <option key={sub.code} value={sub.code}>
                        {sub.code}: {sub.name.substring(0, 30)}...
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="student-custom-topic-input" className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">
                    Define Learning Topic / Problem Domain
                  </label>
                  <input
                    id="student-custom-topic-input"
                    type="text"
                    placeholder="e.g., Binary Search Tree, Java Multithreading Exception"
                    value={studentCustomTopic}
                    onChange={(e) => setStudentCustomTopic(e.target.value)}
                    className="w-full text-xs font-semibold p-2 bg-white border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#0066b2] placeholder:text-gray-300 text-slate-700"
                  />
                </div>

                <button
                  type="button"
                  id="student-btn-generate-custom-topic"
                  disabled={!studentCustomTopic.trim() || studentCustomLoading}
                  onClick={handleStudentGenerateQuestions}
                  className="w-full py-2 bg-[#0066b2] hover:bg-blue-700 text-white font-black text-xs uppercase rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {studentCustomLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Generating Coding & Theory...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Generate Coding & Theory Questions</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* List of dispatches labeled as practice from Faculty */}
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Professor Assignments</p>
              <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                {facultyAdvisoryLogs.filter(f => f.reportType === "practice_questions").length > 0 ? (
                  facultyAdvisoryLogs.filter(f => f.reportType === "practice_questions").map((qp) => {
                    const isSelected = selectedPracticeQuiz?.id === qp.id;
                    return (
                      <button
                        key={qp.id}
                        id={`practice-select-item-${qp.id}`}
                        onClick={() => {
                          setSelectedPracticeQuiz({
                            id: qp.id,
                            subjectCode: qp.subjectCode,
                            subjectName: qp.subjectName,
                            topic: qp.topic || qp.subjectName,
                            content: qp.content
                          });
                          setStudentGradingFeedback(null);
                          setStudentGradedScore(null);
                          setStudentAnswerInput("");
                        }}
                        className={`w-full text-left p-3 border rounded transition-all cursor-pointer ${
                          isSelected
                            ? "bg-amber-50/70 border-amber-200"
                            : "border-gray-100 bg-white hover:bg-gray-50"
                        }`}
                      >
                        <p className="text-xs font-black text-slate-800 uppercase tracking-tight">{qp.topic || qp.subjectName}</p>
                        <p className="text-[10px] font-mono text-gray-400 mt-1">{qp.subjectCode} | Assigned by: {qp.senderName}</p>
                      </button>
                    );
                  })
                ) : (
                  <p className="text-[11px] text-gray-400 py-4 text-center">No assigned papers from Faculty yet.</p>
                )}
              </div>
            </div>

            {/* Custom AI Sheets List */}
            {studentCustomQuizzesList.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Your Custom AI Sheets</p>
                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {studentCustomQuizzesList.map((cq) => {
                    const isSelected = selectedPracticeQuiz?.id === cq.id;
                    return (
                      <button
                        key={cq.id}
                        id={`practice-select-item-${cq.id}`}
                        onClick={() => {
                          setSelectedPracticeQuiz(cq);
                          setStudentGradingFeedback(null);
                          setStudentGradedScore(null);
                          setStudentAnswerInput("");
                        }}
                        className={`w-full text-left p-3 border rounded transition-all cursor-pointer ${
                          isSelected
                            ? "bg-blue-50/75 border-blue-200"
                            : "border-gray-105 bg-white hover:bg-gray-50"
                        }`}
                      >
                        <p className="text-xs font-black text-slate-800 uppercase tracking-tight">{cq.topic}</p>
                        <p className="text-[10px] font-mono text-gray-450 mt-1">{cq.subjectCode} | Generated Coding & Theory</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Self-Training Option */}
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Self-Mastery Drills</p>
              <div className="grid grid-cols-1 gap-2">
                {[
                  {
                    id: "self-drill-dsc",
                    subjectCode: "MMC203",
                    subjectName: "Data Structure and Algorithms",
                    topic: "Python: Linked List Reversal & Deletion",
                    content: `### 🎯 Self-Mastery Quiz: Python Stack & Linked Lists\nCourse: MMC203 - Data Structure and Algorithms\n\n**Question 1 (5 Marks)**\nDefine a Python Singly Linked List Node class. Explain why list traversal represents a linear O(N) execution.\n\n**Question 2 (10 Marks)**\nWrite a clean Python function to reverse a Singly Linked List in place without using additional arrays.\n\n**Question 3 (10 Marks)**\nTrace the execution of your reverse code step-by-step with a sample linked list input: \`1 -> 2 -> 3\`. Calculate the space complexity.`
                  },
                  {
                    id: "self-drill-java",
                    subjectCode: "MMC202",
                    subjectName: "Object Oriented Programming using Java",
                    topic: "Java: Inheritance, Interfaces & Exceptions",
                    content: `### 🎯 Self-Mastery Quiz: Java OOP Fundamentals\nCourse: MMC202 - Object Oriented OOP using Java\n\n**Question 1 (5 Marks)**\nIn Java, explain the architectural difference between an Abstract Class and an Interface.\n\n**Question 2 (10 Marks)**\nImplement a custom Exception class named \`InsufficientAttendanceException\` in Java. Provide a test module with try-catch.\n\n**Question 3 (10 Marks)**\nOutline why Java does not support direct Multiple Inheritance of classes, and how interfaces address this.`
                  },
                  {
                    id: "self-drill-sql",
                    subjectCode: "MMC205",
                    subjectName: "Web Application Development",
                    topic: "SQL: Subqueries and JOIN optimization",
                    content: `### 🎯 Self-Mastery Quiz: SQL Database Mechanics\nCourse: MMC205 - Web Application Development\n\n**Question 1 (5 Marks)**\nExplain the concrete difference between a INNER JOIN and a LEFT OUTER JOIN.\n\n**Question 2 (10 Marks)**\nWrite an optimized SQL command utilizing a window function (\`DENSE_RANK()\`) to find the 2nd highest marks in the Student table.\n\n**Question 3 (10 Marks)**\nIdentify common indexing techniques in SQL databases to speed up nested subquery execution.`
                  }
                ].map((drill) => {
                  const isSelected = selectedPracticeQuiz?.id === drill.id;
                  return (
                    <button
                      key={drill.id}
                      id={`practice-select-item-${drill.id}`}
                      onClick={() => {
                        setSelectedPracticeQuiz(drill);
                        setStudentGradingFeedback(null);
                        setStudentGradedScore(null);
                        setStudentAnswerInput("");
                      }}
                      className={`w-full text-left p-3 border rounded transition-all cursor-pointer ${
                        isSelected
                          ? "bg-blue-50/75 border-blue-200"
                          : "border-gray-100 bg-white hover:bg-gray-50"
                      }`}
                    >
                      <p className="text-xs font-black text-slate-800 uppercase tracking-tight">{drill.topic}</p>
                      <p className="text-[10px] text-gray-400 mt-1">{drill.subjectCode} | Self-Study Template</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Grading Scorecard attempts history Board (Permanent dynamic logging) */}
            <div className="space-y-2 pt-2 border-t border-gray-150">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Grades & Action Reports History</p>
              <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                {studentPracticeLogs.length > 0 ? (
                  studentPracticeLogs.map((item) => (
                    <div key={item.id} className="p-3 border border-gray-100 rounded-lg bg-gray-50/40 text-xs">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-extrabold text-slate-800 truncate max-w-[130px] uppercase">{item.topic}</p>
                          <p className="text-[9px] font-semibold text-slate-500">{item.timestamp}</p>
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 font-extrabold text-[10px] rounded border border-emerald-150">
                          Score: {item.score} / 25
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPracticeQuiz({
                            id: item.id,
                            subjectCode: item.subjectCode,
                            subjectName: item.subjectName,
                            topic: item.topic,
                            content: item.questionText
                          });
                          setStudentGradingFeedback(item.feedback);
                          setStudentGradedScore(item.score);
                          setStudentAnswerInput(item.studentAnswers);
                        }}
                        className="text-[9px] text-[#0066b2] font-black uppercase mt-1 px-1.5 py-0.5 bg-blue-50 rounded border border-blue-100 hover:bg-blue-100 transition-colors cursor-pointer"
                      >
                        RE-OPEN GRADED ASSESSMENTS
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-[10px] text-gray-400 italic py-2 text-center">No quiz submissions recorded yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Answer Area */}
          <div className="lg:col-span-7 bg-white border border-gray-150 rounded-xl p-5 shadow-xs space-y-4">
            {selectedPracticeQuiz ? (
              <div className="space-y-4">
                <div className="pb-3 border-b border-gray-100 flex justify-between items-center">
                  <div>
                    <span className="text-[9px] font-mono bg-blue-50 text-blue-800 border border-blue-100 px-2 rounded-full font-bold">
                      {selectedPracticeQuiz.subjectCode}
                    </span>
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight mt-1">
                      {selectedPracticeQuiz.topic}
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedPracticeQuiz(null);
                      setStudentAnswerInput("");
                    }}
                    className="text-xs font-bold text-gray-400 hover:text-gray-700 cursor-pointer"
                  >
                    Clear Work
                  </button>
                </div>

                {/* Display the practice questions */}
                <div className="p-4 border border-gray-150 rounded-lg bg-gray-50/50 max-h-[220px] overflow-y-auto">
                  <MarkdownRenderer content={selectedPracticeQuiz.content} />
                </div>

                {/* Solutions entry and submission flow */}
                {!studentGradingFeedback && !studentGradingLoader && (
                  <div className="space-y-3">
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wide">
                      Your Solution / Responses Workspace
                    </label>
                    <textarea
                      id="practice-answers-textarea"
                      rows={8}
                      placeholder={`Draft your solutions for Q1, Q2, and Q3 here...\nInclude clean programming structures, code statements, or pseudocode depending on the prompt.`}
                      value={studentAnswerInput}
                      onChange={(e) => setStudentAnswerInput(e.target.value)}
                      className="w-full text-xs font-mono p-3.5 bg-slate-950 text-emerald-400 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0066b2] shadow-inner placeholder:text-slate-605 leading-relaxed"
                    />
                    <div className="p-3 bg-blue-50 border border-blue-105 rounded text-[10px] sm:text-xs text-blue-800 font-semibold leading-relaxed flex gap-2 items-start">
                      <Sparkles className="w-4 h-4 text-blue-600 flex-shrink-0" />
                      <span>
                        <strong>💡 Grading Hint:</strong> Ensure you complete definitions for Q1, program code files for Q2, and complexity execution checks for Q3 to achieve maximum marks.
                      </span>
                    </div>
                    <button
                      type="button"
                      id="btn-submit-practice-answers"
                      disabled={!studentAnswerInput.trim()}
                      onClick={handleGradeQuiz}
                      className="w-full py-2.5 bg-[#0066b2] border border-[#0066b2] text-white font-black text-xs uppercase rounded hover:bg-blue-700 active:scale-98 transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Award className="w-4 h-4 text-amber-300" />
                      <span>Submit Answers to AI Evaluator</span>
                    </button>
                  </div>
                )}

                {/* Loading state */}
                {studentGradingLoader && (
                  <div className="border border-gray-150 rounded-lg p-12 flex flex-col items-center justify-center text-center space-y-4 bg-gray-50/50">
                    <RefreshCw className="w-8 h-8 text-[#0066b2] animate-spin" />
                    <div>
                      <p className="text-xs font-black text-slate-750 uppercase tracking-wider">Evaluating Submitted Answers...</p>
                      <p className="text-[10px] text-gray-400 mt-1">
                        AI Grader is executing code syntax tests, checking formulas, and compiling your composite scorecard. Please wait...
                      </p>
                    </div>
                  </div>
                )}

                {/* Scorecard and dynamic critique response */}
                {studentGradingFeedback && !studentGradingLoader && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="p-4 bg-emerald-50 border border-emerald-250 text-emerald-800 rounded-lg flex flex-col sm:flex-row justify-between sm:items-center gap-3 font-sans">
                      <div>
                        <p className="text-xs font-black uppercase tracking-wider text-emerald-600">Assessed Report Card Generated</p>
                        <h4 className="text-sm font-black text-slate-800">Dynamic Scorecard Update Completed</h4>
                      </div>
                      <div className="px-4 py-2 bg-white rounded-lg border border-emerald-200 text-center flex-shrink-0">
                        <p className="text-[9px] text-gray-400 uppercase font-bold leading-none">Your Performance</p>
                        <p className="text-lg font-black text-emerald-700 mt-1">{studentGradedScore} / 25</p>
                      </div>
                    </div>

                    <div className="border border-gray-150 rounded-lg p-4 bg-white max-h-[300px] overflow-y-auto">
                      <MarkdownRenderer content={studentGradingFeedback} />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setStudentGradingFeedback(null);
                          setStudentGradedScore(null);
                        }}
                        className="flex-1 py-12 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-slate-705 font-bold text-xs rounded uppercase hover:brightness-95 transition-all text-center cursor-pointer py-2 max-h-1 p-2"
                      >
                        Modify answers & Re-grade
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPracticeQuiz(null);
                          setStudentGradingFeedback(null);
                          setStudentGradedScore(null);
                          setStudentAnswerInput("");
                        }}
                        className="flex-1 py-2 bg-[#0066b2] hover:bg-blue-700 text-white font-bold text-xs rounded uppercase hover:brightness-105 transition-all text-center cursor-pointer"
                      >
                        Back To Worksheets list
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white border border-gray-100 rounded-xl p-20 text-center shadow-xs text-gray-400 text-xs flex flex-col items-center justify-center space-y-4">
                <Brain className="w-12 h-12 text-[#0066b2] opacity-50" />
                <div>
                  <p className="font-bold text-slate-700 leading-none">Interactive Assessment Suite</p>
                  <p className="mt-2 text-slate-500 leading-normal">
                    Click any Assigned Assessment or Self-Mastery Drill card on the left panel to begin testing yourself and recording your points!
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* live chat view */
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch min-h-[500px]">
          {/* Chat options left col */}
          <div className="lg:col-span-3 border-r border-gray-100 pr-0 lg:pr-4 space-y-3">
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider pb-2 border-b border-gray-100">
              Instructor Settings
            </h3>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Target Subject Topic</label>
              <select
                id="student-chatsubject-select"
                value={chatSubject.code}
                onChange={(e) => {
                  const targetSub = processedSubjects.find((s) => s.code === e.target.value);
                  if (targetSub) {
                    setChatSubject({
                      code: targetSub.code,
                      name: targetSub.name,
                      marks: targetSub.lowestMarks
                    });
                    setChatMessages([]);
                  }
                }}
                className="w-full text-xs font-bold p-1.5 bg-gray-50 border border-gray-200 rounded focus:outline-none"
              >
                {processedSubjects.map((sub) => (
                  <option key={sub.code} value={sub.code}>
                    {sub.code}: {sub.name.substring(0, 20)}...
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3 bg-blue-50/50 border border-blue-100 rounded text-blue-800 text-[10px] leading-relaxed font-semibold">
              <p className="font-black text-[11px] mb-1">💡 Tips for doubts busting:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Ask to explain specific algorithms like Quicksort, Dijkstra, etc.</li>
                <li>Write code snippets and request a line-by-line tracing view.</li>
                <li>Request custom exam memory hooks.</li>
              </ul>
            </div>
          </div>

          {/* Chat live module right col */}
          <div className="lg:col-span-9 flex flex-col justify-between h-[450px]">
            {/* Header */}
            <div className="pb-3 border-b border-gray-100 flex justify-between items-center bg-gray-50/20 px-3 py-2 rounded">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
                <span className="text-xs font-black text-slate-800 uppercase tracking-tight">
                  AI Remedial Personal Coach Live
                </span>
              </div>
              <span className="text-[10px] font-black text-gray-400">
                Liaising Concept: {chatSubject.code}
              </span>
            </div>

            {/* Messages box */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-55/35 my-2 rounded max-h-[350px]">
              {chatMessages.length === 0 ? (
                <div className="py-20 text-center text-gray-400 text-xs flex flex-col items-center justify-center space-y-2">
                  <Brain className="w-10 h-10 text-[#0066b2] opacity-40" />
                  <div>
                    <p className="font-bold text-slate-700">Doubt Buster System Initiated</p>
                    <p className="mt-1">Ask the mentor to explain anything about {chatSubject.name}!</p>
                  </div>
                </div>
              ) : (
                chatMessages.map((msg, idx) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={idx}
                      className={`flex ${isUser ? "justify-end" : "justify-start"} animate-in fade-in-50 duration-100`}
                    >
                      <div
                        className={`max-w-[85%] p-3 rounded-lg text-xs leading-relaxed ${
                          isUser
                            ? "bg-[#0066b2] text-white rounded-br-none font-semibold"
                            : "bg-white border border-gray-150 text-slate-700 rounded-bl-none shadow-xs"
                        }`}
                      >
                        {!isUser && (
                          <div className="flex items-center gap-1.5 text-[9px] text-[#0066b2] font-black uppercase tracking-wider mb-1 relative border-b border-gray-100 pb-1">
                            <Sparkles className="w-3   h-3 text-[#0066b2]" /> AI Prep Tutor
                          </div>
                        )}
                        {isUser ? (
                          <p>{msg.text}</p>
                        ) : (
                          <MarkdownRenderer content={msg.text} />
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Input form */}
            <form onSubmit={handleSendChatMessage} className="flex gap-2">
              <input
                id="chat-input-text-field"
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Ask doubts about ${chatSubject.name}...`}
                disabled={sendingMessage}
                className="flex-1 text-xs font-bold px-4 py-2 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
              />
              <button
                id="btn-send-chat-remedial"
                type="submit"
                disabled={!chatInput.trim() || sendingMessage}
                className="px-4 py-2 bg-[#0066b2] text-white rounded font-bold text-xs hover:bg-[#005594] disabled:opacity-50 transition-colors cursor-pointer flex items-center justify-center"
              >
                {sendingMessage ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Universal Fullscreen Content Previewer */}
      {fullscreenPreview && (
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-shrink-0">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-400" />
                <h3 className="font-extrabold text-xs md:text-sm uppercase tracking-wider">{fullscreenPreview.title}</h3>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(fullscreenPreview.content);
                    alert("Content copied to clipboard!");
                  }}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded text-[11px] text-white transition-colors uppercase font-mono cursor-pointer whitespace-nowrap"
                >
                  Copy to Clipboard
                </button>
                <button
                  type="button"
                  onClick={() => setFullscreenPreview(null)}
                  className="px-3 py-1.5 bg-red-650 hover:bg-red-700 text-white font-extrabold text-[11px] uppercase rounded cursor-pointer transition-colors whitespace-nowrap"
                >
                  Close View
                </button>
              </div>
            </div>
            {/* Scrollable content container */}
            <div className="p-6 md:p-8 overflow-y-auto space-y-4 bg-[#fcfcfd] flex-1">
              <div className="prose max-w-none text-xs md:text-sm leading-relaxed text-slate-800 font-medium whitespace-pre-wrap select-text">
                <MarkdownRenderer content={fullscreenPreview.content} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Student Practice Exam Results Modal for Teacher */}
      {selectedCompletedQuizForTeacherModal && (
        <div className="fixed inset-0 z-[9999] bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-4 md:p-6 animate-in fade-in duration-200 font-sans">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="bg-[#0066b2] text-white px-6 py-4 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-300 animate-pulse" />
                <div>
                  <h3 className="font-black text-xs md:text-sm uppercase tracking-wider">
                    Detailed Practice Exam Scorecard
                  </h3>
                  <p className="text-[10px] text-blue-100 font-bold">
                    Subject: {selectedCompletedQuizForTeacherModal.subjectName} ({selectedCompletedQuizForTeacherModal.subjectCode})
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-amber-400 text-slate-950 font-black px-3 py-1.5 rounded-lg text-xs tracking-tight shadow-sm">
                  TOTAL SCORE: {Math.round((selectedCompletedQuizForTeacherModal.score / 25) * 100)} / 100 MARKS ({selectedCompletedQuizForTeacherModal.score} / 25 Raw)
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCompletedQuizForTeacherModal(null)}
                  className="bg-red-600 hover:bg-red-700 text-white font-black text-xs px-3 py-1.5 rounded-lg cursor-pointer transition-all uppercase"
                >
                  Close Scorecard
                </button>
              </div>
            </div>

            {/* Scrollable Main Area */}
            <div className="p-6 overflow-y-auto space-y-6 bg-slate-50 flex-1">
              {/* Overview Stats */}
              <div className="bg-white border border-gray-150 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 shadow-xs">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Assessment Topic</p>
                  <p className="text-xs font-black text-slate-800 mt-0.5">{selectedCompletedQuizForTeacherModal.topic}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Assigned Date</p>
                  <p className="text-xs font-black text-slate-800 mt-0.5">{selectedCompletedQuizForTeacherModal.dateSent}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Evaluation Status</p>
                  <p className="text-xs font-black text-emerald-700 mt-0.5 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Graded & Verified by AI</span>
                  </p>
                </div>
              </div>

              {/* Section A: MCQ Answers */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-[#0066b2]" />
                  <span>Section A: MCQ Review (5 Marks)</span>
                </h4>
                
                <div className="space-y-4">
                  {selectedCompletedQuizForTeacherModal.quizData?.mcqs?.map((q: any, i: number) => {
                    const studentAns = selectedCompletedQuizForTeacherModal.mcqAnswers?.[q.id];
                    const isCorrect = studentAns === q.correctAnswer;

                    return (
                      <div key={q.id} className="bg-white border border-gray-150 rounded-xl p-4 shadow-xs space-y-3">
                        <p className="text-xs font-black text-slate-800">
                          Question {i + 1}: {q.question}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {Object.entries(q.options || {}).map(([key, value]: any) => {
                            const isThisCorrect = key === q.correctAnswer;
                            const isThisStudentSelection = key === studentAns;

                            let btnStyle = "bg-gray-50 border-gray-200 text-slate-600";
                            if (isThisCorrect) {
                              btnStyle = "bg-emerald-50 border-emerald-400 text-emerald-800 font-bold";
                            } else if (isThisStudentSelection && !isCorrect) {
                              btnStyle = "bg-rose-50 border-rose-400 text-rose-800 font-bold";
                            }

                            return (
                              <div
                                key={key}
                                className={`p-2.5 rounded-lg border text-xs flex items-center gap-2 ${btnStyle}`}
                              >
                                <span className="font-mono font-black">{key})</span>
                                <span>{value}</span>
                                {isThisCorrect && (
                                  <span className="text-[9px] uppercase font-black bg-emerald-200 text-emerald-800 px-1.5 py-0.5 rounded ml-auto">
                                    Correct Answer
                                  </span>
                                )}
                                {isThisStudentSelection && !isThisCorrect && (
                                  <span className="text-[9px] uppercase font-black bg-rose-200 text-rose-800 px-1.5 py-0.5 rounded ml-auto">
                                    Student Choice
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <div className="p-3 bg-amber-50/70 border border-amber-200/50 rounded-lg text-xs text-amber-900 leading-normal font-medium">
                          <span className="font-bold uppercase tracking-wider text-[10px] text-amber-800 block mb-0.5">Explanation</span>
                          {q.explanation}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section B: Coding Answers */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#0066b2]" />
                  <span>Section B: Coding Challenge Solutions (20 Marks)</span>
                </h4>

                <div className="space-y-4">
                  {selectedCompletedQuizForTeacherModal.quizData?.codingQuestions?.map((cq: any, idx: number) => {
                    const studentCode = selectedCompletedQuizForTeacherModal.codeAnswers?.[cq.id] || "/* No student code written */";
                    
                    return (
                      <div key={cq.id} className="bg-white border border-gray-150 rounded-xl p-4 shadow-xs space-y-3">
                        <div className="border-b border-gray-100 pb-2">
                          <h5 className="text-xs font-black text-slate-800 uppercase tracking-tight">
                            Coding Problem {idx + 1}: {cq.title}
                          </h5>
                          <p className="text-[11px] text-slate-500 mt-1 leading-normal font-semibold">
                            {cq.description}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[10px]">
                          <div className="bg-slate-50 border border-gray-150 p-2.5 rounded">
                            <span className="font-bold text-slate-600 block uppercase mb-1">Sample Input</span>
                            <pre className="font-mono bg-slate-900 text-slate-100 p-2 rounded whitespace-pre-wrap">{cq.sampleInput}</pre>
                          </div>
                          <div className="bg-slate-50 border border-gray-150 p-2.5 rounded">
                            <span className="font-bold text-slate-600 block uppercase mb-1">Expected Output</span>
                            <pre className="font-mono bg-slate-900 text-emerald-400 p-2 rounded whitespace-pre-wrap">{cq.sampleOutput}</pre>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] font-black uppercase text-slate-500">Student's Submitted Implementation Code:</span>
                          <pre className="font-mono bg-slate-900 text-slate-100 text-[11px] p-4 rounded-xl overflow-x-auto whitespace-pre leading-relaxed select-text shadow-sm border border-slate-800">
                            {studentCode}
                          </pre>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section C: AI Evaluation & Feedback */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-yellow-500 animate-spin" />
                  <span>AI Mentor Evaluation & Marks Breakdown</span>
                </h4>

                <div className="bg-slate-950 text-slate-100 p-5 rounded-2xl shadow-lg border border-slate-800 space-y-2">
                  <div className="flex items-center gap-1.5 text-[9px] text-[#0066b2] bg-blue-900/40 px-2 py-0.5 rounded uppercase font-black w-fit border border-blue-800">
                    <Sparkles className="w-3 h-3 text-blue-300" /> AI Evaluator Verified
                  </div>
                  <div className="prose prose-invert max-w-none text-xs leading-relaxed select-text font-mono text-slate-300 whitespace-pre-wrap">
                    <MarkdownRenderer content={selectedCompletedQuizForTeacherModal.evaluation || "No AI evaluation content found."} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
