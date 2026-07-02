/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Brain,
  Award,
  Sparkles,
  ArrowRight,
  BookOpen,
  Send,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Play,
  FileText,
  User,
  Activity,
  History,
  GraduationCap,
  Inbox,
  Clock,
  Sparkle,
  Laptop,
  Smartphone,
  RotateCw,
  Maximize2,
  Code,
  CheckSquare,
  Trash2
} from "lucide-react";
import { StudentProfile, SidebarTab } from "../types";
import { get100Students, StudentRecord } from "./StudentsView";

interface PreparationViewProps {
  studentProfile: StudentProfile;
  setActiveTab: (tab: SidebarTab) => void;
}

interface AssignedQuiz {
  id: string;
  senderName: string;
  subjectCode: string;
  subjectName: string;
  marksSecured: number; // original failing score
  reportType: "study_guide" | "practice_questions" | "revision_schedule";
  content: string; // The text of questions / instructions
  dateSent: string;
  isCustomTask?: boolean;
  topic?: string;

  // New properties for interactive practice exams
  quizData?: {
    title: string;
    mcqs: Array<{
      id: number;
      question: string;
      options: Record<string, string>;
      correctAnswer: string;
      explanation: string;
    }>;
    codingQuestions: Array<{
      id: number;
      title: string;
      description: string;
      sampleInput: string;
      sampleOutput: string;
    }>;
  };
  completed?: boolean;
  score?: number;
  mcqAnswers?: Record<number, string>;
  codeAnswers?: Record<number, string>;
  evaluation?: string;
}

// Dynamic Interactive CodeEditorWorkspace with device simulations and fullscreen IDE dialog
const CodeEditorWorkspace: React.FC<{
  value: string;
  onChange: (val: string) => void;
  subjectCode: string;
}> = ({ value, onChange, subjectCode }) => {
  const [deviceMode, setDeviceMode] = useState<"desktop" | "mobile">("desktop");
  const [isRotating, setIsRotating] = useState(false);
  const [isLocalFullscreen, setIsLocalFullscreen] = useState(false);
  const [wrapLines, setWrapLines] = useState(false);

  // Code Execution States
  const [executing, setExecuting] = useState(false);
  const [terminalOutput, setTerminalOutput] = useState<string | null>(null);

  const handleRefresh = () => {
    setIsRotating(true);
    setTerminalOutput(null);
    setTimeout(() => {
      setIsRotating(false);
    }, 800);
  };

  const handleExecute = async () => {
    if (!value || !value.trim()) {
      setTerminalOutput("Error: No source code to execute. Please write some code first.");
      return;
    }
    setExecuting(true);
    setTerminalOutput(`[system] Initializing compiler sandbox...\n[system] Target: ${virtualPath}\n[system] Compiling code... Please wait...`);
    try {
      const response = await fetch("/api/ai/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: value, subjectCode })
      });
      if (!response.ok) {
        throw new Error("HTTP connection error: status " + response.status);
      }
      const data = await response.json();
      setTerminalOutput(data.text || "Execution finished with empty output.");
    } catch (err: any) {
      setTerminalOutput(`[compiler error] Compilation failed:\n${err.message || "Failed to reach sandbox server."}`);
    } finally {
      setExecuting(false);
    }
  };

  const virtualPath = `/workspace/src/solutions/prep_${subjectCode.toLowerCase()}.java`;

  return (
    <div className="my-1.5 flex flex-col rounded-lg border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden font-mono text-xs shadow-lg">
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
            title="Clear and reset draft content"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRotating ? "animate-spin text-blue-400" : ""}`} />
          </button>
          
          <div className="w-[1px] h-3 bg-slate-800" />
          
          <button
            type="button"
            onClick={() => setIsLocalFullscreen(true)}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-full cursor-pointer transition-all active:scale-95"
            title="View & Edit Code in Interactive Full Screen"
          >
            <Maximize2 className="w-3.5 h-3.5 text-blue-400" />
          </button>
        </div>

      </div>

      {/* Code Text Editor Window */}
      <div 
        className={`p-2 overflow-x-auto relative transition-all duration-300 ${
          deviceMode === "mobile" ? "max-w-md mx-auto w-full border-x border-slate-850 bg-slate-950" : ""
        }`}
      >
        {isRotating && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center font-bold text-[10px] text-blue-400 select-none uppercase tracking-wider animate-pulse z-10">
            <span>Updating Source Snippet...</span>
          </div>
        )}
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={8}
          placeholder="Provide complete classes, methods, variables, and comments explaining logic..."
          className={`w-full text-xs p-3 bg-slate-950 text-slate-100 border-0 rounded focus:outline-none font-mono resize-y ${wrapLines ? "whitespace-pre-wrap break-all" : "whitespace-pre"}`}
        />
      </div>

      {/* Execution panel buttons */}
      <div className="bg-slate-900 border-t border-slate-800 px-4 py-2 flex items-center justify-between select-none">
        <button
          type="button"
          onClick={handleExecute}
          disabled={executing}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
            executing 
              ? "bg-slate-800 text-slate-500 cursor-not-allowed animate-pulse" 
              : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md active:scale-95"
          }`}
        >
          <Play className={`w-3 h-3 ${executing ? "animate-spin text-emerald-300" : ""}`} />
          <span>{executing ? "Compiling..." : "Compile & Run Code"}</span>
        </button>

        {terminalOutput && (
          <button
            type="button"
            onClick={() => setTerminalOutput(null)}
            className="text-[10px] text-rose-400 hover:text-rose-300 uppercase font-black tracking-widest cursor-pointer"
          >
            Clear Console
          </button>
        )}
      </div>

      {/* Terminal Output */}
      {terminalOutput && (
        <div className="bg-[#030712] border-t border-slate-800 p-3.5 font-mono text-[11px] leading-relaxed text-emerald-400 max-h-48 overflow-y-auto">
          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2 border-b border-slate-850 pb-1.5 select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span>Virtual Console Standard Output (Stdout)</span>
          </div>
          <pre className="whitespace-pre-wrap font-mono select-text">{terminalOutput}</pre>
        </div>
      )}

      {/* Detailed Full Screen Modal for analyzing code */}
      {isLocalFullscreen && (
        <div className="fixed inset-0 z-[10000] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-200">
          <div className="bg-slate-950 rounded-xl shadow-2xl border border-slate-800 w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden font-mono text-xs text-slate-100">
            
            {/* Modal Header */}
            <div className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-shrink-0 select-none font-sans">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-[#0066b2]" />
                <div className="flex flex-col">
                  <span className="font-extrabold text-[10px] text-slate-400 uppercase tracking-widest leading-none">Interactive Code Suite</span>
                  <span className="text-white font-mono font-bold text-xs tracking-wide">{virtualPath}</span>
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
                    navigator.clipboard.writeText(value);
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

            {/* Modal Content - Editable textarea */}
            <div className="p-0 bg-[#090d16] flex-1 flex flex-col min-h-0">
              <div className="flex-1 min-h-0">
                <textarea
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder="Provide complete classes, methods, variables, and comments explaining logic..."
                  className={`w-full h-full p-6 md:p-8 bg-[#090d16] text-slate-100 text-sm border-0 focus:outline-none font-mono resize-none leading-relaxed ${wrapLines ? "whitespace-pre-wrap break-all" : "whitespace-pre"}`}
                />
              </div>

              {/* Fullscreen compile button and terminal output */}
              <div className="border-t border-slate-800 bg-slate-900 px-6 py-3 flex items-center justify-between select-none">
                <button
                  type="button"
                  onClick={handleExecute}
                  disabled={executing}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                    executing 
                      ? "bg-slate-800 text-slate-500 cursor-not-allowed animate-pulse" 
                      : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md active:scale-95"
                  }`}
                >
                  <Play className={`w-3.5 h-3.5 ${executing ? "animate-spin text-emerald-300" : ""}`} />
                  <span>{executing ? "Compiling..." : "Execute & Run Tests"}</span>
                </button>

                {terminalOutput && (
                  <button
                    type="button"
                    onClick={() => setTerminalOutput(null)}
                    className="text-[10px] text-rose-400 hover:text-rose-300 uppercase font-black tracking-widest cursor-pointer"
                  >
                    Clear Console
                  </button>
                )}
              </div>

              {terminalOutput && (
                <div className="bg-[#030712] border-t border-slate-800 p-5 font-mono text-xs leading-relaxed text-emerald-400 h-44 overflow-y-auto">
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2 border-b border-slate-850 pb-1.5 select-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>Virtual Console Output</span>
                  </div>
                  <pre className="whitespace-pre-wrap font-mono select-text">{terminalOutput}</pre>
                </div>
              )}
            </div>

            {/* Modal Status Footer */}
            <div className="bg-slate-900 border-t border-slate-800 py-2.5 px-6 flex items-center justify-between text-[10px] text-slate-500 select-none flex-shrink-0">
              <div className="flex items-center gap-3 font-sans">
                <span>FORMAT: JAVA/C++/PYTHON</span>
                <span>LINES: {value.split("\n").length}</span>
              </div>
              <span className="font-sans">LIVE COGNITIVE PRACTICE SUITE EDITOR</span>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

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

  const virtualPath = `/workspace/src/solutions/prep.${language === "python" || language === "py" ? "py" : language === "javascript" || language === "js" ? "js" : language === "java" ? "java" : language === "sql" ? "sql" : "txt"}`;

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

// Basic Custom Markdown renderer for clean formatting of model answers, feedback, formulas and code blocks
const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  if (!content) return null;

  const lines = content.split("\n");
  let inCodeBlock = false;
  let codeBlockLanguage = "";
  let codeBlockContent: string[] = [];
  const renderedElements: React.JSX.Element[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith("```")) {
      if (inCodeBlock) {
        inCodeBlock = false;
        const codeText = codeBlockContent.join("\n");
        renderedElements.push(
          <CodeBlock
            key={`code-block-prep-${i}`}
            blockId={`${i}`}
            codeText={codeText}
            language={codeBlockLanguage}
          />
        );
        codeBlockContent = [];
        codeBlockLanguage = "";
      } else {
        inCodeBlock = true;
        codeBlockLanguage = line.trim().substring(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockContent.push(line);
      continue;
    }

    const trimmedLine = line.trim();

    if (trimmedLine.startsWith("###")) {
      const headingText = trimmedLine.replace(/^###\s*/, "");
      renderedElements.push(
        <h4 id={`h4-prep-${i}`} key={`h4-prep-${i}`} className="text-xs font-black text-indigo-900 mt-4 mb-2 pl-2 border-l-4 border-indigo-500 uppercase tracking-tight">
          {parseInlineFormatting(headingText)}
        </h4>
      );
    } else if (trimmedLine.startsWith("##")) {
      const headingText = trimmedLine.replace(/^##\s*/, "");
      renderedElements.push(
        <h3 id={`h3-prep-${i}`} key={`h3-prep-${i}`} className="text-sm font-black text-slate-800 mt-5 mb-2.5 border-b border-gray-100 pb-1 uppercase tracking-wide">
          {parseInlineFormatting(headingText)}
        </h3>
      );
    } else if (trimmedLine.startsWith("#")) {
      const headingText = trimmedLine.replace(/^#\s*/, "");
      renderedElements.push(
        <h2 id={`h1-prep-${i}`} key={`h1-prep-${i}`} className="text-base font-extrabold text-[#0066b2] mt-5 mb-2.5">
          {parseInlineFormatting(headingText)}
        </h2>
      );
    } else if (trimmedLine.startsWith("-") || trimmedLine.startsWith("*")) {
      const listText = trimmedLine.replace(/^[-*]\s*/, "");
      renderedElements.push(
        <li id={`li-prep-${i}`} key={`li-prep-${i}`} className="text-xs text-gray-600 ml-4 pl-1 list-disc my-1 leading-relaxed">
          {parseInlineFormatting(listText)}
        </li>
      );
    } else if (/^\d+\.\s*/.test(trimmedLine)) {
      const listText = trimmedLine.replace(/^\d+\.\s*/, "");
      renderedElements.push(
        <li id={`oli-prep-${i}`} key={`oli-prep-${i}`} className="text-xs text-gray-600 ml-4 pl-1 list-decimal my-1 leading-relaxed">
          {parseInlineFormatting(listText)}
        </li>
      );
    } else if (trimmedLine === "") {
      renderedElements.push(<div key={`space-prep-${i}`} className="h-2" />);
    } else {
      renderedElements.push(
        <p id={`p-prep-${i}`} key={`p-prep-${i}`} className="text-xs text-gray-600 leading-relaxed my-1.5 font-medium">
          {parseInlineFormatting(line)}
        </p>
      );
    }
  }

  return <div className="space-y-1 font-sans">{renderedElements}</div>;
};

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

// Pre-seeded high-fidelity prep tests for instant interactive trials
const systemTasks: AssignedQuiz[] = [
  {
    id: "sys-task-1",
    senderName: "Mrs. Pooja Shrivastrav",
    subjectCode: "MMC203",
    subjectName: "Data Structure and Algorithms",
    marksSecured: 18,
    reportType: "practice_questions",
    content: `### 📝 SECTION A: 5 MULTIPLE CHOICE QUESTIONS (MCQs)\nAnswer them interactively in your workspace.\n\n### 💻 SECTION B: 2 CODING CHALLENGES\nProvide implementation files for Coding Questions 1 and 2 in your IDE.`,
    dateSent: "Advisor Portal Pre-set",
    quizData: {
      title: "Interactive Practice: Circular Queues & Prime Numbers",
      mcqs: [
        {
          id: 1,
          question: "Which of the following describes the key functional advantage of a Circular Queue over a standard Linear Queue?",
          options: {
            A: "It requires less physical memory space on disk.",
            B: "It avoids memory wastage by reusing vacant locations created by dequeue operations.",
            C: "It guarantees O(log N) dequeue time complexity.",
            D: "It doesn't require front or rear index trackers."
          },
          correctAnswer: "B",
          explanation: "Circular Queues reuse indices via modulo division, ensuring slots freed up by dequeue can be filled again."
        },
        {
          id: 2,
          question: "What is the mathematical wrapping condition used for rear pointer increment in an array of capacity N?",
          options: {
            A: "rear = (rear + 1) * N",
            B: "rear = rear + 1",
            C: "rear = (rear + 1) % N",
            D: "rear = (rear - 1) % N"
          },
          correctAnswer: "C",
          explanation: "Modulo wrapping 'rear = (rear + 1) % N' wraps rear back to 0 when it reaches N."
        },
        {
          id: 3,
          question: "When is a Circular Queue of size N considered completely Full (Overflow)?",
          options: {
            A: "front == rear",
            B: "(rear + 1) % N == front",
            C: "rear == N - 1",
            D: "front == N"
          },
          correctAnswer: "B",
          explanation: "In standard implementations, a Circular Queue is full if the next slot after rear is front."
        },
        {
          id: 4,
          question: "What is the time complexity of the enqueue and dequeue operations in a properly implemented Circular Queue?",
          options: {
            A: "O(1) for both operations",
            B: "O(N) for both operations",
            C: "O(log N) for enqueue and O(1) for dequeue",
            D: "O(1) for enqueue and O(N) for dequeue"
          },
          correctAnswer: "A",
          explanation: "Since enqueue and dequeue only update front/rear trackers, they run in O(1) constant time."
        },
        {
          id: 5,
          question: "In a Circular Queue initialized with capacity 5, after enqueueing 2 elements and dequeueing 1 element, where does front point if it started at index 0?",
          options: {
            A: "Index 0",
            B: "Index 1",
            C: "Index 2",
            D: "Index 4"
          },
          correctAnswer: "B",
          explanation: "Initially front=0. After two enqueues and one dequeue, front increments once to point to index 1."
        }
      ],
      codingQuestions: [
        {
          id: 1,
          title: "Prime Number Finder",
          description: "Write a program in your preferred language that checks if an integer 'n' is a Prime Number. A prime number is a number greater than 1 that has no positive divisors other than 1 and itself.",
          sampleInput: "n = 29",
          sampleOutput: "29 is a Prime Number"
        },
        {
          id: 2,
          title: "Pyramid Star Pattern Printer",
          description: "Write a program that takes an integer 'height' and prints a centered star (*) pyramid of that height.",
          sampleInput: "height = 4",
          sampleOutput: "   *\n  ***\n *****\n*******"
        }
      ]
    }
  },
  {
    id: "sys-task-2",
    senderName: "Prof. Varsha P",
    subjectCode: "MMC201",
    subjectName: "Machine Learning and data analytics python",
    marksSecured: 16,
    reportType: "practice_questions",
    content: `### 📝 SECTION A: 5 MULTIPLE CHOICE QUESTIONS (MCQs)\nAnswer them interactively in your workspace.\n\n### 💻 SECTION B: 2 CODING CHALLENGES\nProvide implementation files for Coding Questions 1 and 2 in your IDE.`,
    dateSent: "Advisor Portal Pre-set",
    quizData: {
      title: "Interactive Practice: Decision Boundary & Even or Odd Checkers",
      mcqs: [
        {
          id: 1,
          question: "What is the formula for the Gini Impurity of a binary state node?",
          options: {
            A: "Gini = 1 - p1^2 - p2^2",
            B: "Gini = p1 * log2(p1) + p2 * log2(p2)",
            C: "Gini = 1 - p1 - p2",
            D: "Gini = (p1 - p2)^2"
          },
          correctAnswer: "A",
          explanation: "The Gini Impurity formula is Gini = 1 - sum(pi^2)."
        },
        {
          id: 2,
          question: "Why does a purer leaf node yield a lower Gini Impurity index value?",
          options: {
            A: "Because the number of features increases.",
            B: "Because one category dominates, making the squared sum of probabilities closer to 1, which reduces (1 - sum(pi^2)).",
            C: "Because impurity depends only on the depth of the tree.",
            D: "Because pure nodes always contain exactly 0 samples."
          },
          correctAnswer: "B",
          explanation: "In a completely pure node (probability = 1), Gini = 1 - 1^2 = 0. Therefore, higher purity yields lower Gini value."
        },
        {
          id: 3,
          question: "What is the Gini Impurity of a node containing equal numbers of two binary classes?",
          options: {
            A: "0.0",
            B: "1.0",
            C: "0.5",
            D: "0.25"
          },
          correctAnswer: "C",
          explanation: "For 50/50 split, p1=0.5, p2=0.5. Gini = 1 - (0.5^2 + 0.5^2) = 1 - 0.5 = 0.5."
        },
        {
          id: 4,
          question: "Which of the following is true regarding Gini Impurity vs Entropy?",
          options: {
            A: "Gini Impurity is faster to compute because it does not require logarithmic calculations.",
            B: "Entropy is always faster to compute.",
            C: "Gini Impurity is always more accurate.",
            D: "They yield completely different tree structures in almost all cases."
          },
          correctAnswer: "A",
          explanation: "Gini Impurity avoids log calculations, making it computationally faster to compute than Entropy."
        },
        {
          id: 5,
          question: "In Machine Learning, a split that decreases weighted Gini Impurity of child nodes compared to parent node results in:",
          options: {
            A: "Information Gain",
            B: "Overfitting on every split",
            C: "Lower accuracy",
            D: "Reduction in tree depth"
          },
          correctAnswer: "A",
          explanation: "Information Gain represents the reduction in impurity (Gini or Entropy) achieved by partitioning the data."
        }
      ],
      codingQuestions: [
        {
          id: 1,
          title: "Even or Odd Checker",
          description: "Write a python script that reads an integer 'num' and prints whether it is Even or Odd.",
          sampleInput: "num = 45",
          sampleOutput: "45 is Odd"
        },
        {
          id: 2,
          title: "Inverted Pyramid Pattern",
          description: "Write a program that prints an inverted star pyramid of a given height.",
          sampleInput: "height = 3",
          sampleOutput: "*****\n ***\n  *"
        }
      ]
    }
  },
  {
    id: "sys-task-3",
    senderName: "Ms. Kiruthika T",
    subjectCode: "MMC204",
    subjectName: "Software Engineering",
    marksSecured: 12,
    reportType: "practice_questions",
    content: `### 📝 SECTION A: 5 MULTIPLE CHOICE QUESTIONS (MCQs)\nAnswer them interactively in your workspace.\n\n### 💻 SECTION B: 2 CODING CHALLENGES\nProvide implementation files for Coding Questions 1 and 2 in your IDE.`,
    dateSent: "Advisor Portal Pre-set",
    quizData: {
      title: "Interactive Practice: Use-Case Stereotypes & Sprint Planning",
      mcqs: [
        {
          id: 1,
          question: "In UML Use-Case diagrams, how does the <<include>> stereotype differ from <<extend>>?",
          options: {
            A: "<<include>> denotes optional behavior, while <<extend>> is mandatory.",
            B: "<<include>> denotes mandatory sub-tasks that always execute, while <<extend>> denotes conditional/optional helper behavior.",
            C: "Both <<include>> and <<extend>> represent inheritance.",
            D: "There is no functional difference between them."
          },
          correctAnswer: "B",
          explanation: "An inclusion <<include>> represents a shared, mandatory step of the base use case, whereas an extension <<extend>> specifies conditional branch points."
        },
        {
          id: 2,
          question: "What does team velocity historically represent in Agile Scrum sprints?",
          options: {
            A: "The amount of lines of code written per day.",
            B: "The number of backlog story points a team successfully completes per sprint.",
            C: "The server deployment speed in milliseconds.",
            D: "The clock duration of the daily standup meeting."
          },
          correctAnswer: "B",
          explanation: "Velocity is the measure of the amount of work (expressed in story points) a team can tackle in a single sprint."
        },
        {
          id: 3,
          question: "Which of the following is an example of an <<extend>> stereotype use-case?",
          options: {
            A: "User logging in -> Verify credentials.",
            B: "Student paying fees -> Trigger 'Late Fee Penalty' only if paid after due date.",
            C: "Entering bank portal -> Read Account Balance.",
            D: "System saving record -> Check database connection."
          },
          correctAnswer: "B",
          explanation: "Applying late fee penalty is conditional (only happens if payment is overdue), making it an extension."
        },
        {
          id: 4,
          question: "If a sprint backlog contains 32 story points but the team's historical velocity is 24, what is the best Agile action?",
          options: {
            A: "Work 24/7 to finish all 32 points.",
            B: "De-prioritize 8 points to the product backlog according to business priority.",
            C: "Pretend the velocity is 32 points.",
            D: "Cancel the sprint."
          },
          correctAnswer: "B",
          explanation: "Agile teams plan based on historic velocity; work exceeding the velocity should remain in the backlog."
        },
        {
          id: 5,
          question: "Who is primarily responsible for maintaining and prioritizing the Product Backlog in Scrum?",
          options: {
            A: "The Scrum Master",
            B: "The Product Owner",
            C: "The Lead Architect",
            D: "The QA Team"
          },
          correctAnswer: "B",
          explanation: "The Product Owner is solely responsible for backlog grooming, management, and prioritization."
        }
      ],
      codingQuestions: [
        {
          id: 1,
          title: "Prime Numbers in Range Finder",
          description: "Write a program that takes two integers 'start' and 'end' and outputs all prime numbers in that inclusive range.",
          sampleInput: "start = 10, end = 20",
          sampleOutput: "Primes: 11, 13, 17, 19"
        },
        {
          id: 2,
          title: "Double Sided Pyramid Pattern",
          description: "Write a program that prints a numeric pyramid of height N, counting up and then down.",
          sampleInput: "height = 3",
          sampleOutput: "  1  \n 121 \n12321"
        }
      ]
    }
  }
];

interface DailyChallenge {
  id: string;
  topic: string;
  subjectCode: string;
  subjectName: string;
  question: string;
  difficulty: "Easy" | "Medium" | "Hard";
  estimatedTime: string;
  quizData: AssignedQuiz["quizData"];
}

const dailyChallengesList: DailyChallenge[] = [
  {
    id: "challenge-1",
    topic: "Array Manipulation & Two Pointers",
    subjectCode: "MMC203",
    subjectName: "Data Structure and Algorithms",
    difficulty: "Medium",
    estimatedTime: "25 mins",
    question: `### 🎯 Daily Challenge: Maximize Water Container Volume\n\n**Difficulty: Medium | 10 Marks**\n\nThis challenge tests your understanding of optimization using the two-pointer approach compared to a brute force O(N²) nested loops approach.`,
    quizData: {
      title: "Daily Challenge: Water Containers & Even-Odd Lists",
      mcqs: [
        {
          id: 1,
          question: "Which of the following best describes the core mathematical benefit of the two-pointer approach for the water container problem?",
          options: {
            A: "It increases the maximum height of the bars dynamically.",
            B: "It reduces the search space from O(N^2) to O(N) by discarding configurations that cannot yield a larger volume.",
            C: "It guarantees that the array gets sorted in O(1) auxiliary space.",
            D: "It eliminates the need for any comparison operators."
          },
          correctAnswer: "B",
          explanation: "By shifting the pointer that points to the shorter line, we search for potential height increases while decrementing width, reducing search complexity to O(N)."
        },
        {
          id: 2,
          question: "What is the formula used to compute the area (volume of water) between two indices 'i' and 'j' with heights H[i] and H[j]?",
          options: {
            A: "Area = max(H[i], H[j]) * (j - i)",
            B: "Area = min(H[i], H[j]) * (j - i)",
            C: "Area = (H[i] + H[j]) * (j - i) / 2",
            D: "Area = (H[i] * H[j]) / (j - i)"
          },
          correctAnswer: "B",
          explanation: "The limiting factor of the water container is the shorter wall, so the area is min(H[i], H[j]) multiplied by the distance (j - i)."
        },
        {
          id: 3,
          question: "When moving pointers in the two-pointer solution, why do we always increment/decrement the pointer with the shorter bar?",
          options: {
            A: "Because the shorter bar can never be part of a larger volume container with any remaining bars.",
            B: "Because the longer bar is already at its maximum possible index.",
            C: "Because moving the longer bar always keeps the height the same while reducing width.",
            D: "To ensure that we do not encounter array index out of bounds exceptions."
          },
          correctAnswer: "A",
          explanation: "Since the height of the container is bounded by the shorter bar, moving the longer bar can only decrease the width while the height cannot exceed the current short bar. Thus, only moving the shorter bar has a chance to increase the area."
        },
        {
          id: 4,
          question: "In Python, which of the following expressions safely computes the minimum height of two bars H[left] and H[right]?",
          options: {
            A: "H[left] if H[left] > H[right] else H[right]",
            B: "min(H[left], H[right])",
            C: "H.get_min(left, right)",
            D: "H[left] && H[right]"
          },
          correctAnswer: "B",
          explanation: "The standard Python built-in function `min(a, b)` returns the smaller value of the two elements."
        },
        {
          id: 5,
          question: "What is the worst-case space complexity of the optimal two-pointer water container algorithm?",
          options: {
            A: "O(1) auxiliary space",
            B: "O(N) heap space",
            C: "O(N log N) recursive stack space",
            D: "O(N^2) auxiliary memory space"
          },
          correctAnswer: "A",
          explanation: "The two-pointer approach only uses two integer pointers (`left` and `right`) and a single `max_area` variable, requiring O(1) constant auxiliary space."
        }
      ],
      codingQuestions: [
        {
          id: 1,
          title: "Even or Odd Checker",
          description: "Write a program in your preferred language that reads an integer input and determines if it is Even or Odd, returning the exact output text.",
          sampleInput: "num = 42",
          sampleOutput: "42 is Even"
        },
        {
          id: 2,
          title: "Centered Star Pyramid Pattern",
          description: "Write a program that prints a centered star (*) pyramid of a given height.",
          sampleInput: "height = 3",
          sampleOutput: "  *\n ***\n*****"
        }
      ]
    }
  },
  {
    id: "challenge-2",
    topic: "Custom Sorting & Lambda Functions",
    subjectCode: "MMC102",
    subjectName: "Machine Learning and data analytics python",
    difficulty: "Easy",
    estimatedTime: "15 mins",
    question: `### 🎯 Daily Challenge: Lambda Key Sorting\n\n**Difficulty: Easy | 10 Marks**\n\nThis challenge tests your understanding of Python lambda expressions and sorting dictionaries.`,
    quizData: {
      title: "Daily Challenge: Lambdas & Number Prime Verification",
      mcqs: [
        {
          id: 1,
          question: "What is a lambda function in Python?",
          options: {
            A: "A function that can only be executed in a remote server/cloud environment.",
            B: "An anonymous inline function defined with the 'lambda' keyword, without a formal 'def' statement.",
            C: "A special decorator used for class inheritance.",
            D: "A compiled extension that runs at O(1) speed."
          },
          correctAnswer: "B",
          explanation: "Lambda functions are small anonymous functions defined inline containing a single expression."
        },
        {
          id: 2,
          question: "Which keyword is used to pass a custom sorting behavior or key to the sorted() function in Python?",
          options: {
            A: "lambda",
            B: "key",
            C: "reverse",
            D: "cmp"
          },
          correctAnswer: "B",
          explanation: "The `key` parameter of `sorted()` or `.sort()` takes a function that extracts a comparison key from each element."
        },
        {
          id: 3,
          question: "What does the expression 'lambda x: -x['grade']' do when passed as a sorting key?",
          options: {
            A: "It reverses the list items in-place.",
            B: "It sorts the list in descending order of the 'grade' attribute values.",
            C: "It throws a syntax error because negative signs cannot be used with dictionary lookups.",
            D: "It deletes the grade key from the dictionary."
          },
          correctAnswer: "B",
          explanation: "Negating a numeric value like grade in the sorting key causes the ascending sort to effectively behave as a descending sort on that attribute."
        },
        {
          id: 4,
          question: "How do you define multiple sorting keys in a single lambda function in Python? (e.g. grade descending, then id ascending)",
          options: {
            A: "lambda x: x['grade'] and x['id']",
            B: "lambda x: (-x['grade'], x['id'])",
            C: "lambda x: (-x['grade'], x['id'])",
            D: "lambda x: x['grade'] + x['id']"
          },
          correctAnswer: "B",
          explanation: "Returning a tuple `(-x['grade'], x['id'])` sorts elements primarily by grade descending, and resolves ties by ID ascending."
        },
        {
          id: 5,
          question: "Is Python's sorted() function stable?",
          options: {
            A: "No, it uses randomized Quicksort.",
            B: "Yes, it guarantees that elements with equal sorting keys retain their original relative order.",
            C: "Yes, but only for sorting lists of integers.",
            D: "No, stability is only supported in NumPy array sorting."
          },
          correctAnswer: "B",
          explanation: "Python uses Timsort, which is a stable sorting algorithm (retains original relative ordering of tie items)."
        }
      ],
      codingQuestions: [
        {
          id: 1,
          title: "Prime Number Finder",
          description: "Write a program to verify if a given input 'n' is a Prime Number.",
          sampleInput: "n = 17",
          sampleOutput: "17 is a Prime Number"
        },
        {
          id: 2,
          title: "Standard Number Pyramid",
          description: "Write a program that prints a left-aligned numeric pyramid of height N.",
          sampleInput: "height = 3",
          sampleOutput: "1\n12\n123"
        }
      ]
    }
  },
  {
    id: "challenge-3",
    topic: "SQL Nested Correlated Queries",
    subjectCode: "MMC203",
    subjectName: "Web Application Development",
    difficulty: "Hard",
    estimatedTime: "30 mins",
    question: `### 🎯 Daily Challenge: Department Top 3 Salaries\n\n**Difficulty: Hard | 10 Marks**\n\nTests your analytical SQL capability with correlated subqueries or analytical window functions.`,
    quizData: {
      title: "Daily Challenge: SQL Subqueries & Even/Odd Prime Logic",
      mcqs: [
        {
          id: 1,
          question: "What distinguishes a Correlated Subquery from a standard Non-Correlated Subquery in SQL?",
          options: {
            A: "Correlated subqueries run in a separate database instance.",
            B: "A correlated subquery references columns from the outer query, meaning it is executed repeatedly once for each candidate row processed by the outer query.",
            C: "Correlated subqueries can only contain JOIN statements.",
            D: "Non-correlated subqueries cannot be executed independently."
          },
          correctAnswer: "B",
          explanation: "A correlated subquery uses values from the outer query, preventing it from being evaluated as an independent standalone statement."
        },
        {
          id: 2,
          question: "Which of the following window functions is best suited to find the top 3 salaries in a department, allowing ties to share the same rank without skipping ranks?",
          options: {
            A: "ROW_NUMBER()",
            B: "RANK()",
            C: "DENSE_RANK()",
            D: "LEAD()"
          },
          correctAnswer: "C",
          explanation: "`DENSE_RANK()` does not skip ranks after ties. For example, if two employees tie for rank 1, the next employee is ranked 2."
        },
        {
          id: 3,
          question: "In the expression 'DENSE_RANK() OVER (PARTITION BY DepartmentId ORDER BY Salary DESC)', what does 'PARTITION BY DepartmentId' achieve?",
          options: {
            A: "It physically splits the database table into different storage partitions.",
            B: "It groups/calculates the salary ranking independently within each unique department group.",
            C: "It deletes the DepartmentId column from the final select query.",
            D: "It sorts the entire output set globally."
          },
          correctAnswer: "B",
          explanation: "`PARTITION BY` groups rows with identical values in that column so the window function calculates ranks independently inside each group."
        },
        {
          id: 4,
          question: "What is the key performance drawback of correlated subqueries on very large tables?",
          options: {
            A: "They convert all numeric data types to strings.",
            B: "They execute the subquery for every single row of the outer table, potentially causing O(N^2) execution cost.",
            C: "They disable index lookups entirely.",
            D: "They cause the database transactions to fail immediately."
          },
          correctAnswer: "B",
          explanation: "Because a correlated query relies on outer query variables, the engine evaluates it per row, making it slower than indexed joins or set-based operations."
        },
        {
          id: 5,
          question: "Which clause is used to filter window function ranking results, since window functions are not directly allowed in the WHERE clause?",
          options: {
            A: "HAVING clause",
            B: "A wrapper Subquery or Common Table Expression (CTE)",
            C: "GROUP BY clause",
            D: "ORDER BY DESC"
          },
          correctAnswer: "B",
          explanation: "Window functions execute after the WHERE clause; therefore, you must wrap the ranked query in a CTE or subquery to filter by the rank value."
        }
      ],
      codingQuestions: [
        {
          id: 1,
          title: "Prime or Composite Verification",
          description: "Write a program that determines if a given number 'num' is Prime or Composite (having more than two divisors). Output the exact result string.",
          sampleInput: "num = 12",
          sampleOutput: "12 is a Composite Number"
        },
        {
          id: 2,
          title: "Inverted Star Pyramid",
          description: "Write a program that prints an inverted star pyramid of a given height.",
          sampleInput: "height = 3",
          sampleOutput: "*****\n ***\n  *"
        }
      ]
    }
  },
  {
    id: "challenge-4",
    topic: "Java Polymorphism & Method Refinement",
    subjectCode: "MMC101",
    subjectName: "Object Oriented Programming using Java",
    difficulty: "Medium",
    estimatedTime: "20 mins",
    question: `### 🎯 Daily Challenge: Dynamic Method Dispatch\n\n**Difficulty: Medium | 10 Marks**\n\nTests runtime polymorphism, abstract shape declarations, and virtual dispatch.`,
    quizData: {
      title: "Daily Challenge: Java Dispatch & Odd-Even Star Pyramids",
      mcqs: [
        {
          id: 1,
          question: "What is Dynamic Method Dispatch in Object-Oriented Java?",
          options: {
            A: "The loading of classes at runtime using a remote ClassLoader.",
            B: "The process by which a call to an overridden method is resolved at runtime rather than compile-time.",
            C: "The compilation of Java classes to byte code dynamically.",
            D: "The physical reallocation of memory during object destruction."
          },
          correctAnswer: "B",
          explanation: "Dynamic Method Dispatch decides which overridden implementation to call depending on the actual underlying object type at runtime."
        },
        {
          id: 2,
          question: "To achieve dynamic method dispatch in Java, which of the following is required?",
          options: {
            A: "The child class must override a method defined in the parent class.",
            B: "All classes must be declared final.",
            C: "Methods must be declared private.",
            D: "The parent class reference cannot point to a child subclass object."
          },
          correctAnswer: "A",
          explanation: "Subclasses must override the base method so that runtime calls dispatch to the subclass's specific implementation."
        },
        {
          id: 3,
          question: "What compile-time error occurs if you try to instantiate an abstract class using the 'new' keyword?",
          options: {
            A: "No error; abstract classes instantiate with default empty constructor variables.",
            B: "Compile-time error: 'Shape is abstract; cannot be instantiated'.",
            C: "Runtime NullPointerException occurs on execution.",
            D: "The class is automatically converted to an interface."
          },
          correctAnswer: "B",
          explanation: "Abstract classes cannot be directly instantiated. You must instantiate a concrete subclass instead."
        },
        {
          id: 4,
          question: "In Java, can an abstract class have concrete (fully implemented) methods?",
          options: {
            A: "No, all methods inside an abstract class must be declared abstract.",
            B: "Yes, an abstract class can contain both abstract and concrete methods.",
            C: "Yes, but only if they are declared static or final.",
            D: "No, concrete methods are only supported inside interfaces in Java 7."
          },
          correctAnswer: "B",
          explanation: "Unlike interfaces (prior to Java 8), abstract classes can have standard instance variables and fully implemented methods."
        },
        {
          id: 5,
          question: "Which of the following modifiers is used to prevent a subclass from overriding a method in Java?",
          options: {
            A: "abstract",
            B: "final",
            C: "synchronized",
            D: "volatile"
          },
          correctAnswer: "B",
          explanation: "Declaring a method as `final` prevents subclass inheritance from overriding its logic."
        }
      ],
      codingQuestions: [
        {
          id: 1,
          title: "Odd or Even Integer Filter",
          description: "Write a program that classifies a number as Even or Odd.",
          sampleInput: "num = 13",
          sampleOutput: "13 is Odd"
        },
        {
          id: 2,
          title: "Double Star Pyramid",
          description: "Write a program that prints a centered star (*) pyramid of height N where each line has a count of stars incrementing by 2.",
          sampleInput: "height = 3",
          sampleOutput: "  *\n ***\n*****"
        }
      ]
    }
  },
  {
    id: "challenge-5",
    topic: "Binary Tree Deletion Mechanics",
    subjectCode: "MMC203",
    subjectName: "Data Structure and Algorithms",
    difficulty: "Hard",
    estimatedTime: "30 mins",
    question: `### 🎯 Daily Challenge: BST Delete Node\n\n**Difficulty: Hard | 10 Marks**\n\nTests recursive search, leaf removal, and successor replacement logic in Binary Search Trees.`,
    quizData: {
      title: "Daily Challenge: BST Traversals & Output-Driven Patterns",
      mcqs: [
        {
          id: 1,
          question: "When deleting a node with exactly two children from a Binary Search Tree, what is the standard replacement node?",
          options: {
            A: "The root node of the entire tree.",
            B: "The in-order successor (smallest key in the right subtree) or in-order predecessor (largest key in the left subtree).",
            C: "The left child of the node's left child.",
            D: "A newly created leaf node with value 0."
          },
          correctAnswer: "B",
          explanation: "To preserve the BST property, we replace the target node with either its in-order successor or predecessor."
        },
        {
          id: 2,
          question: "What is the time complexity of deleting a node in a completely balanced BST of N nodes?",
          options: {
            A: "O(1)",
            B: "O(N)",
            C: "O(log N)",
            D: "O(N log N)"
          },
          correctAnswer: "C",
          explanation: "For a balanced BST, height is O(log N), and traversing down to find the node and its successor takes O(log N) time."
        },
        {
          id: 3,
          question: "What is the worst-case deletion complexity if the BST is highly skewed (resembles a single linked list)?",
          options: {
            A: "O(1)",
            B: "O(log N)",
            C: "O(N)",
            D: "O(2^N)"
          },
          correctAnswer: "C",
          explanation: "In a skewed tree, height becomes N, making lookup and deletion times degrade to O(N)."
        },
        {
          id: 4,
          question: "Which tree traversal produces the keys of a Binary Search Tree in sorted, ascending order?",
          options: {
            A: "Pre-order traversal",
            B: "Post-order traversal",
            C: "In-order traversal",
            D: "Level-order traversal"
          },
          correctAnswer: "C",
          explanation: "In-order traversal visits nodes in Left -> Root -> Right sequence, which outputs keys in sorted ascending order."
        },
        {
          id: 5,
          question: "What does deletion of a leaf node (node with zero children) in a BST involve?",
          options: {
            A: "Replacing it with its parent.",
            B: "Simply setting its reference in the parent node to null.",
            C: "Moving the root to its index.",
            D: "Re-balancing the entire tree structure through 3 rotations."
          },
          correctAnswer: "B",
          explanation: "Since a leaf has no children, we can delete it instantly by nullifying its reference in its parent node."
        }
      ],
      codingQuestions: [
        {
          id: 1,
          title: "Prime Finder in Limit",
          description: "Write a program that prints whether a given number 'n' is Prime.",
          sampleInput: "n = 5",
          sampleOutput: "5 is a Prime Number"
        },
        {
          id: 2,
          title: "Double Height Star Pyramid",
          description: "Write a program that prints a star pyramid pattern of height N.",
          sampleInput: "height = 2",
          sampleOutput: " * \n***"
        }
      ]
    }
  }
];

export default function PreparationView({
  studentProfile,
  setActiveTab
}: PreparationViewProps) {
  const [studentPool, setStudentPool] = useState<StudentRecord[]>([]);
  const [simulationActive, setSimulationActive] = useState(true);
  const [activeQuizzes, setActiveQuizzes] = useState<AssignedQuiz[]>([]);
  const [selectedQuiz, setSelectedQuiz] = useState<AssignedQuiz | null>(null);

  // Test session state
  const [isAttending, setIsAttending] = useState(false);
  const [answer1, setAnswer1] = useState("");
  const [answer2, setAnswer2] = useState("");
  const [answer3, setAnswer3] = useState("");

  const [loadingEvaluation, setLoadingEvaluation] = useState(false);
  const [progressMsg, setProgressMsg] = useState("");
  const [gradeResult, setGradeResult] = useState<string | null>(null);
  const [testCompletedAndImproved, setTestCompletedAndImproved] = useState(false);
  const [improvedScore, setImprovedScore] = useState<number | null>(null);
  const [lastQuizScore, setLastQuizScore] = useState<number | null>(null);

  // Completed history
  const [practiceHistory, setPracticeHistory] = useState<{
    quizId: string;
    subjectName: string;
    subjectCode: string;
    dateCompleted: string;
    scoreText: string;
    topic?: string;
  }[]>([]);

  // Daily Challenge state
  const [todayChallenge, setTodayChallenge] = useState<AssignedQuiz | null>(null);
  const [timeUntilMidnight, setTimeUntilMidnight] = useState("");
  const [sessionTimeRemaining, setSessionTimeRemaining] = useState<number>(1800);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Interactive MCQ & Coding Exam states
  const [selectedMcqChoices, setSelectedMcqChoices] = useState<Record<number, string>>({});
  const [showMcqCorrections, setShowMcqCorrections] = useState<Record<number, boolean>>({});

  // Helper inside PreparationView component: deterministic today challenge selector
  const getTodayChallenge = (): AssignedQuiz => {
    const day = new Date().getDate();
    const challengeIndex = day % dailyChallengesList.length;
    const challenge = dailyChallengesList[challengeIndex];
    return {
      id: `daily-challenge-${challenge.id}`,
      senderName: "AI Daily Challenge Bot",
      subjectCode: challenge.subjectCode,
      subjectName: challenge.subjectName,
      marksSecured: 10,
      reportType: "practice_questions",
      content: challenge.question,
      dateSent: `Active Daily Challenge - ${challenge.topic}`,
      quizData: challenge.quizData
    };
  };

  // Set today's challenge on mount
  useEffect(() => {
    setTodayChallenge(getTodayChallenge());
  }, []);

  // Update time until midnight every second
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      const diffMs = midnight.getTime() - now.getTime();
      
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
      
      setTimeUntilMidnight(`${hours}h ${minutes}m ${seconds}s`);
    };
    
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Session timer countdown ticking
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isTimerRunning && sessionTimeRemaining > 0) {
      timer = setInterval(() => {
        setSessionTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isTimerRunning, sessionTimeRemaining]);

  const formatSessionTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStartDailyChallenge = (challenge: AssignedQuiz) => {
    setSelectedQuiz(challenge);
    setIsAttending(true);
    setAnswer1("");
    setAnswer2("");
    setAnswer3("");
    setGradeResult(null);
    setTestCompletedAndImproved(false);
    setImprovedScore(null);

    let initialSecs = 1800; // 30 minutes default
    if (challenge.content.includes("Difficulty: Easy")) initialSecs = 900;
    else if (challenge.content.includes("Difficulty: Medium")) initialSecs = 1200;
    else if (challenge.content.includes("Difficulty: Hard")) initialSecs = 1800;

    setSessionTimeRemaining(initialSecs);
    setIsTimerRunning(true);
  };

  // 1. Initialise pool data and custom dispatches
  useEffect(() => {
    const pool = get100Students();
    setStudentPool(pool);
    localStorage.setItem("portal_student_records", JSON.stringify(pool));

    // Load custom professor dispatches
    const usn = studentProfile.rollNo || "1CR25MC073";
    const dispatchesKey = `remedial_dispatches_${usn}`;
    let dispatches: AssignedQuiz[] = [];
    try {
      const saved = localStorage.getItem(dispatchesKey);
      if (saved) {
        dispatches = JSON.parse(saved);
      }
    } catch (e) {
      dispatches = [];
    }

    // Combine system tasks with any real teacher-sent materials
    // Convert Teacher reports into AssignedQuizzes
    const adaptedDispatches: AssignedQuiz[] = dispatches.map((d: any) => {
      const isSystemTask = d.id && d.id.startsWith("sys-task-");
      return {
        id: d.id || `custom-${Math.random().toString(36).substring(2, 9)}`,
        senderName: d.senderName || (isSystemTask ? "Advisor Portal" : "Professor"),
        subjectCode: d.subjectCode,
        subjectName: d.subjectName,
        marksSecured: d.marksSecured || 16,
        reportType: d.reportType,
        content: d.content,
        dateSent: d.dateSent,
        isCustomTask: isSystemTask ? false : (d.isCustomTask !== undefined ? d.isCustomTask : true),
        topic: d.topic,
        quizData: d.quizData,
        completed: d.completed,
        score: d.score,
        mcqAnswers: d.mcqAnswers,
        codeAnswers: d.codeAnswers,
        evaluation: d.evaluation
      };
    });

    const existingIds = new Set(adaptedDispatches.map(d => d.id));
    const uniqueSystemTasks = systemTasks.filter(t => !existingIds.has(t.id));

    setActiveQuizzes([...adaptedDispatches, ...uniqueSystemTasks]);

    // Load student's completion logs
    const completedKey = `preparation_history_${usn}`;
    try {
      const savedHist = localStorage.getItem(completedKey);
      if (savedHist) setPracticeHistory(JSON.parse(savedHist));
    } catch (e) {
      setPracticeHistory([]);
    }
  }, [studentProfile, testCompletedAndImproved]);

  const currentStudentRecord = studentPool.find((s) => s.usn === (studentProfile.rollNo || "1CR25MC073")) || {
    usn: studentProfile.rollNo || "1CR25MC073",
    name: studentProfile.name,
    status: "Below Benchmark" as const,
    cgpa: 7.2
  };

  // Helper: Find student's real recorded low marks for a subject
  const getRecordedSubjectMarks = (subjectCode: string) => {
    if (!simulationActive) {
      // Find within the actual IAT records
      const st = studentPool.find((s) => s.usn === (studentProfile.rollNo || "1CR25MC073"));
      if (st && st.iat) {
        // Find smallest across tests
        const m1 = st.iat.iat1.find((s) => s.code === subjectCode)?.marks ?? 45;
        const m2 = st.iat.iat2.find((s) => s.code === subjectCode)?.marks ?? 45;
        const m3 = st.iat.iat3.find((s) => s.code === subjectCode)?.marks ?? 45;
        return Math.min(m1, m2, m3);
      }
    }

    // Return the simulation low score corresponding to this preseed subject
    const foundTask = systemTasks.find((t) => t.subjectCode === subjectCode);
    return foundTask ? foundTask.marksSecured : 16;
  };

  const handleStartQuiz = (quiz: AssignedQuiz) => {
    setSelectedQuiz(quiz);
    setIsAttending(true);
    setAnswer1("");
    // Re-use answer2 and answer3 for coding questions 1 and 2
    setAnswer2(quiz.codeAnswers?.[1] || "");
    setAnswer3(quiz.codeAnswers?.[2] || "");
    
    setSelectedMcqChoices(quiz.mcqAnswers || {});
    const corrections: Record<number, boolean> = {};
    if (quiz.completed && quiz.quizData?.mcqs) {
      quiz.quizData.mcqs.forEach((q) => {
        corrections[q.id] = true;
      });
    }
    setShowMcqCorrections(corrections);

    setGradeResult(quiz.evaluation || null);
    setTestCompletedAndImproved(quiz.completed || false);
    setImprovedScore(quiz.score || null);
    setLastQuizScore(quiz.score !== undefined ? quiz.score : null);
    setIsTimerRunning(false);
  };

  // Submit test to AI Evaluator endpoint
  const handleSubmitAnswers = async () => {
    if (!selectedQuiz) return;
    setLoadingEvaluation(true);
    setGradeResult(null);

    const steps = [
      "Securing student submission tokens...",
      "Evaluating Multiple Choice Questions (Section A)...",
      "Analyzing algorithm syntax & time complexities (Section B)...",
      "Compiling complete performance report..."
    ];
    setProgressMsg(steps[0]);

    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % steps.length;
      setProgressMsg(steps[i]);
    }, 1800);

    // 1. Calculate Section A MCQ Marks dynamically on client side for instantaneous accuracy!
    let mcqPointsSecured = 0;
    if (selectedQuiz.quizData?.mcqs) {
      selectedQuiz.quizData.mcqs.forEach((q) => {
        const studentAns = selectedMcqChoices[q.id];
        if (studentAns === q.correctAnswer) {
          mcqPointsSecured += 1;
        }
      });
    }

    // 2. Format content for Section B grading
    const codingQuestionsPrompt = selectedQuiz.quizData?.codingQuestions
      ? selectedQuiz.quizData.codingQuestions.map((q, idx) => `Coding Question ${idx + 1}: ${q.title}\nDescription: ${q.description}`).join("\n\n")
      : "Coding logic questions.";

    const studentAnswersConcat = `### STUDENT CODE WORKSPACE SUBMISSIONS
    
**Coding Question 1 Student Solution:**
${answer2 || "/* No implementation submitted */"}

---

**Coding Question 2 Student Solution:**
${answer3 || "/* No implementation submitted */"}`;

    try {
      // Fetch qualitative grading for coding solutions using Gemini
      const response = await fetch("/api/ai/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectCode: selectedQuiz.subjectCode,
          subjectName: selectedQuiz.subjectName,
          studentName: studentProfile.name,
          questions: codingQuestionsPrompt,
          studentAnswers: studentAnswersConcat,
          mcqPointsSecured
        })
      });

      const data = await response.json();
      clearInterval(interval);

      if (!response.ok) {
        throw new Error(data.error || "AI grading failed to calculate result.");
      }

      // Check coding points out of 20 from AI grading by parsing each question's score
      let q1Score = 0;
      let q2Score = 0;

      const q1Match = data.text.match(/Coding\s+Question\s+1\s*:\s*(\d+)\s*\/\s*10/i);
      if (q1Match && q1Match[1]) {
        q1Score = parseInt(q1Match[1], 10);
      }

      const q2Match = data.text.match(/Coding\s+Question\s+2\s*:\s*(\d+)\s*\/\s*10/i);
      if (q2Match && q2Match[1]) {
        q2Score = parseInt(q2Match[1], 10);
      }

      let codingPointsSecured = q1Score + q2Score;

      // Fallback parser if standard layout wasn't perfectly formatted
      if (codingPointsSecured === 0) {
        const scoreMatch = data.text.match(/(\d+)\s*\/\s*20/);
        if (scoreMatch && scoreMatch[1]) {
          codingPointsSecured = Math.min(20, parseInt(scoreMatch[1], 10));
        } else {
          const genericMatch = data.text.match(/Score\s*:\s*(\d+)/i);
          if (genericMatch && genericMatch[1]) {
            codingPointsSecured = Math.min(20, parseInt(genericMatch[1], 10));
          } else {
            // Check if student submissions are empty
            const isQ1Empty = !answer2 || answer2.trim() === "" || answer2.includes("No implementation submitted") || answer2.length < 20;
            const isQ2Empty = !answer3 || answer3.trim() === "" || answer3.includes("No implementation submitted") || answer3.length < 20;
            if (isQ1Empty && isQ2Empty) {
              codingPointsSecured = 0;
            } else if (isQ1Empty || isQ2Empty) {
              codingPointsSecured = 8;
            } else {
              codingPointsSecured = 14;
            }
          }
        }
      }

      const totalMarksSecured = mcqPointsSecured + codingPointsSecured; // Out of 25 marks!

      // Generate a comprehensive hybrid grading report
      const hybridEvaluationMarkdown = `### 📊 DETAILED PRACTICE EXAM SCORECARD

#### 📝 SECTION A: CONCEPTUAL FOUNDATIONS (MCQs)
- **Score**: **${mcqPointsSecured} / 5 Marks**
${selectedQuiz.quizData?.mcqs?.map((q, idx) => {
  const ans = selectedMcqChoices[q.id] || "No Answer";
  const isCorrect = ans === q.correctAnswer;
  return `- Question ${idx + 1}: Chosen \`${ans}\` -> ${isCorrect ? "✅ **Correct** (+1 Mark)" : `❌ **Incorrect** (Correct answer is \`${q.correctAnswer}\`)`}`;
}).join("\n")}

#### 💻 SECTION B: PROGRAMMING & ALGORITHM LOGIC
- **Score**: **${codingPointsSecured} / 20 Marks**
- **AI Mentor Coding Feedback**:
${data.text}

---
### 🎓 FINAL SUMMARY
- **Total Practice Exam Score**: **${totalMarksSecured} / 25 Marks** (${Math.round((totalMarksSecured / 25) * 100)}%)
- **Improvement Metric**: Verified and synchronized to your Academic Registry!`;

      setGradeResult(hybridEvaluationMarkdown);
      setLastQuizScore(totalMarksSecured);
      setIsTimerRunning(false);

      // Boost and sync their registered marks in global database!
      // Scale up score out of 25 to marks out of 50. E.g. 23/25 is mapped to 46/50
      const scaledBoostScore = Math.min(50, Math.round((totalMarksSecured / 25) * 50));
      setImprovedScore(scaledBoostScore);

      // Trigger central registry update
      triggerPerformanceSync(selectedQuiz.subjectCode, scaledBoostScore);
      setTestCompletedAndImproved(true);

      // Save complete scorecard states inside local dispatches for the teacher cockpit to read!
      const usn = studentProfile.rollNo || "1CR25MC073";
      const dispatchesKey = `remedial_dispatches_${usn}`;
      let dispatches: any[] = [];
      try {
        const saved = localStorage.getItem(dispatchesKey);
        if (saved) dispatches = JSON.parse(saved);
      } catch (e) {
        dispatches = [];
      }

      let foundInDispatches = false;
      dispatches = dispatches.map((d: any) => {
        if (d.subjectCode === selectedQuiz.subjectCode && d.reportType === "practice_questions") {
          foundInDispatches = true;
          return {
            ...d,
            completed: true,
            score: totalMarksSecured,
            mcqAnswers: selectedMcqChoices,
            codeAnswers: { 1: answer2, 2: answer3 },
            evaluation: hybridEvaluationMarkdown
          };
        }
        return d;
      });

      if (!foundInDispatches) {
        dispatches.unshift({
          id: selectedQuiz.id || "quiz-" + Date.now(),
          subjectCode: selectedQuiz.subjectCode,
          subjectName: selectedQuiz.subjectName,
          title: selectedQuiz.title || `Interactive MCQ & Coding Practice: ${selectedQuiz.topic || "Topic"}`,
          reportType: "practice_questions",
          completed: true,
          score: totalMarksSecured,
          mcqAnswers: selectedMcqChoices,
          codeAnswers: { 1: answer2, 2: answer3 },
          evaluation: hybridEvaluationMarkdown,
          quizData: selectedQuiz.quizData,
          topic: selectedQuiz.topic || "Practice Exam (5 MCQs & 2 Coding Questions)",
          dateSent: selectedQuiz.dateSent || `Assigned: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}`
        });
      }
      localStorage.setItem(dispatchesKey, JSON.stringify(dispatches));

      // Sync global remedial dispatches database
      const savedRemedial = localStorage.getItem("portal_student_remedial_material");
      let allRemedial: any[] = [];
      if (savedRemedial) {
        try {
          allRemedial = JSON.parse(savedRemedial);
        } catch (e) {
          allRemedial = [];
        }
      }

      let foundInRemedial = false;
      allRemedial = allRemedial.map((it: any) => {
        if (it.studentUsn === usn && it.subjectCode === selectedQuiz.subjectCode && it.reportType === "practice_questions") {
          foundInRemedial = true;
          return {
            ...it,
            completed: true,
            score: totalMarksSecured,
            mcqAnswers: selectedMcqChoices,
            codeAnswers: { 1: answer2, 2: answer3 },
            evaluation: hybridEvaluationMarkdown
          };
        }
        return it;
      });

      if (!foundInRemedial) {
        allRemedial.unshift({
          id: selectedQuiz.id || "rem-global-" + Math.random().toString(36).substring(2, 9),
          studentUsn: usn,
          subjectCode: selectedQuiz.subjectCode,
          subjectName: selectedQuiz.subjectName,
          title: selectedQuiz.title || `Interactive MCQ & Coding Practice: ${selectedQuiz.topic || "Topic"}`,
          reportType: "practice_questions",
          completed: true,
          score: totalMarksSecured,
          mcqAnswers: selectedMcqChoices,
          codeAnswers: { 1: answer2, 2: answer3 },
          evaluation: hybridEvaluationMarkdown,
          quizData: selectedQuiz.quizData,
          topic: selectedQuiz.topic || "Practice Exam (5 MCQs & 2 Coding Questions)",
          dateSent: selectedQuiz.dateSent || `Assigned: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}`
        });
      }
      localStorage.setItem("portal_student_remedial_material", JSON.stringify(allRemedial));

      // Sync global assigned exams database
      try {
        const savedExams = localStorage.getItem("portal_assigned_exams");
        let examsList: any[] = [];
        if (savedExams) {
          try {
            examsList = JSON.parse(savedExams);
          } catch (e) {
            examsList = [];
          }
        }

        let foundExam = false;
        examsList = examsList.map((exam: any) => {
          if (exam.id === selectedQuiz.id || (exam.subjectCode === selectedQuiz.subjectCode && exam.topic === selectedQuiz.topic)) {
            foundExam = true;
            const submissions = exam.submissions || {};
            submissions[usn] = {
              studentName: studentProfile.name,
              usn: usn,
              score: totalMarksSecured,
              completedAt: new Date().toLocaleString(),
              mcqAnswers: selectedMcqChoices,
              codeAnswers: { 1: answer2, 2: answer3 },
              evaluation: hybridEvaluationMarkdown,
              id: selectedQuiz.id || exam.id,
              subjectCode: selectedQuiz.subjectCode,
              subjectName: selectedQuiz.subjectName,
              topic: selectedQuiz.topic || exam.topic,
              dateSent: selectedQuiz.dateSent || exam.dateSent,
              quizData: selectedQuiz.quizData || exam.quizData,
              completed: true
            };
            return { ...exam, submissions };
          }
          return exam;
        });

        if (!foundExam) {
          const newExamRecord = {
            id: selectedQuiz.id || "exam-" + Date.now(),
            subjectCode: selectedQuiz.subjectCode,
            subjectName: selectedQuiz.subjectName,
            topic: selectedQuiz.topic || "Practice Exam (5 MCQs & 2 Coding Questions)",
            dateSent: selectedQuiz.dateSent || `Assigned: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}`,
            quizData: selectedQuiz.quizData,
            submissions: {
              [usn]: {
                studentName: studentProfile.name,
                usn: usn,
                score: totalMarksSecured,
                completedAt: new Date().toLocaleString(),
                mcqAnswers: selectedMcqChoices,
                codeAnswers: { 1: answer2, 2: answer3 },
                evaluation: hybridEvaluationMarkdown,
                id: selectedQuiz.id || "exam-" + Date.now(),
                subjectCode: selectedQuiz.subjectCode,
                subjectName: selectedQuiz.subjectName,
                topic: selectedQuiz.topic || "Practice Exam",
                quizData: selectedQuiz.quizData,
                completed: true
              }
            }
          };
          examsList.unshift(newExamRecord);
        }
        localStorage.setItem("portal_assigned_exams", JSON.stringify(examsList));
      } catch (e) {
        console.error("Failed to sync score to global assigned exams:", e);
      }

      // Log to history log
      const completedKey = `preparation_history_${usn}`;
      const newHistoryItem = {
        quizId: selectedQuiz.id,
        subjectName: selectedQuiz.subjectName,
        subjectCode: selectedQuiz.subjectCode,
        topic: selectedQuiz.topic || "Practice Exam (5 MCQs & 2 Coding)",
        dateCompleted: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        }),
        scoreText: `${totalMarksSecured}/25 (${Math.round((totalMarksSecured / 25) * 100)}% Pass)`
      };

      let existingHistory: any[] = [];
      try {
        const savedHist = localStorage.getItem(completedKey);
        if (savedHist) existingHistory = JSON.parse(savedHist);
      } catch (e) {
        existingHistory = [];
      }

      const updatedHist = [newHistoryItem, ...existingHistory];
      setPracticeHistory(updatedHist);
      localStorage.setItem(completedKey, JSON.stringify(updatedHist));

    } catch (err: any) {
      clearInterval(interval);
      setGradeResult(`### ❌ AI Scoring Connection Failure\n\n${err.message || "Failed to establish a handshake connection with the Gemini server. Verify Settings > Secrets key configurations."}`);
    } finally {
      setLoadingEvaluation(false);
    }
  };

  // Upgrades student records database dynamically
  const triggerPerformanceSync = (subjectCode: string, newHighscore: number) => {
    const targetUsn = studentProfile.rollNo || "1CR25MC073";

    // 1. Fetch current pool state to mutate
    const updatedPool = studentPool.map((studentRecord) => {
      if (studentRecord.usn === targetUsn) {
        // Locate failing indices inside iat1, iat2 or iat3 and change marks!
        if (studentRecord.iat) {
          let updatedIat1 = [...studentRecord.iat.iat1];
          let updatedIat2 = [...studentRecord.iat.iat2];
          let updatedIat3 = [...studentRecord.iat.iat3];

          let didChange = false;

          // Check and update in IAT-1
          updatedIat1 = updatedIat1.map((sub) => {
            if (sub.code === subjectCode && sub.marks < 25) {
              didChange = true;
              return { ...sub, marks: newHighscore };
            }
            return sub;
          });

          // Check and update in IAT-2
          updatedIat2 = updatedIat2.map((sub) => {
            if (sub.code === subjectCode && sub.marks < 25) {
              didChange = true;
              return { ...sub, marks: newHighscore };
            }
            return sub;
          });

          // Check and update in IAT-3
          updatedIat3 = updatedIat3.map((sub) => {
            if (sub.code === subjectCode && sub.marks < 25) {
              didChange = true;
              return { ...sub, marks: newHighscore };
            }
            return sub;
          });

          // If they weren't failing on actual records, let's just make sure we update anyway
          if (!didChange) {
            updatedIat1 = updatedIat1.map((sub) => {
              if (sub.code === subjectCode) return { ...sub, marks: newHighscore };
              return sub;
            });
          }

          // Recalculate percentiles
          const sum1 = updatedIat1.reduce((s, k) => s + k.marks, 0);
          const sum2 = updatedIat2.reduce((s, k) => s + k.marks, 0);
          const sum3 = updatedIat3.reduce((s, k) => s + k.marks, 0);

          const iat1Pct = parseFloat(((sum1 / 250) * 100).toFixed(1));
          const iat2Pct = parseFloat(((sum2 / 250) * 100).toFixed(1));
          const iat3Pct = parseFloat(((sum3 / 250) * 100).toFixed(1));
          const overallPct = parseFloat(((iat1Pct + iat2Pct + iat3Pct) / 3).toFixed(1));

          // Clear "Below Benchmark" status if they have passed all courses now
          let allPassed = true;
          [updatedIat1, updatedIat2, updatedIat3].forEach((iatTest) => {
            iatTest.forEach((item) => {
              if (item.marks < 25) allPassed = false;
            });
          });

          return {
            ...studentRecord,
            status: allPassed ? ("Safe" as const) : studentRecord.status,
            iat: {
              iat1: updatedIat1,
              iat2: updatedIat2,
              iat3: updatedIat3,
              iat1Pct,
              iat2Pct,
              iat3Pct,
              overallPct
            }
          };
        }
      }
      return studentRecord;
    });

    // 2. Save mutated records back to localStorage to sync completely
    setStudentPool(updatedPool);
    localStorage.setItem("portal_student_records", JSON.stringify(updatedPool));
  };

  const revertPerformanceSync = (subjectCode: string, originalFailingScore: number) => {
    const targetUsn = studentProfile.rollNo || "1CR25MC073";

    const updatedPool = studentPool.map((studentRecord) => {
      if (studentRecord.usn === targetUsn) {
        if (studentRecord.iat) {
          let updatedIat1 = [...studentRecord.iat.iat1];
          let updatedIat2 = [...studentRecord.iat.iat2];
          let updatedIat3 = [...studentRecord.iat.iat3];

          updatedIat1 = updatedIat1.map((sub) => {
            if (sub.code === subjectCode) return { ...sub, marks: originalFailingScore };
            return sub;
          });
          updatedIat2 = updatedIat2.map((sub) => {
            if (sub.code === subjectCode) return { ...sub, marks: originalFailingScore };
            return sub;
          });
          updatedIat3 = updatedIat3.map((sub) => {
            if (sub.code === subjectCode) return { ...sub, marks: originalFailingScore };
            return sub;
          });

          const sum1 = updatedIat1.reduce((s, k) => s + k.marks, 0);
          const sum2 = updatedIat2.reduce((s, k) => s + k.marks, 0);
          const sum3 = updatedIat3.reduce((s, k) => s + k.marks, 0);

          const iat1Pct = parseFloat(((sum1 / 250) * 100).toFixed(1));
          const iat2Pct = parseFloat(((sum2 / 250) * 100).toFixed(1));
          const iat3Pct = parseFloat(((sum3 / 250) * 100).toFixed(1));
          const overallPct = parseFloat(((iat1Pct + iat2Pct + iat3Pct) / 3).toFixed(1));

          let allPassed = true;
          [updatedIat1, updatedIat2, updatedIat3].forEach((iatTest) => {
            iatTest.forEach((item) => {
              if (item.marks < 25) allPassed = false;
            });
          });

          return {
            ...studentRecord,
            status: allPassed ? ("Safe" as const) : ("Below Benchmark" as const),
            iat: {
              iat1: updatedIat1,
              iat2: updatedIat2,
              iat3: updatedIat3,
              iat1Pct,
              iat2Pct,
              iat3Pct,
              overallPct
            }
          };
        }
      }
      return studentRecord;
    });

    setStudentPool(updatedPool);
    localStorage.setItem("portal_student_records", JSON.stringify(updatedPool));
  };

  const handleDeletePracticeExam = (quizId: string, subjectCode: string) => {
    const usn = studentProfile.rollNo || "1CR25MC073";

    // 1. Remove from practiceHistory
    const completedKey = `preparation_history_${usn}`;
    let hist: any[] = [];
    try {
      const savedHist = localStorage.getItem(completedKey);
      if (savedHist) hist = JSON.parse(savedHist);
    } catch (e) {}
    const updatedHist = hist.filter(item => !(item.quizId === quizId || (item.subjectCode === subjectCode && item.quizId === quizId)));
    setPracticeHistory(updatedHist);
    localStorage.setItem(completedKey, JSON.stringify(updatedHist));

    // Find original failing score of the quiz
    let originalFailingScore = 16;
    const matchedQuiz = activeQuizzes.find(q => q.id === quizId) || systemTasks.find(q => q.id === quizId);
    if (matchedQuiz) {
      originalFailingScore = matchedQuiz.marksSecured || 16;
    }

    // 2. Revert in remedial_dispatches_${usn}
    const dispatchesKey = `remedial_dispatches_${usn}`;
    let dispatches: any[] = [];
    try {
      const saved = localStorage.getItem(dispatchesKey);
      if (saved) dispatches = JSON.parse(saved);
    } catch (e) {}

    let updatedDispatches = dispatches.map((d: any) => {
      if (d.id === quizId || d.subjectCode === subjectCode) {
        return {
          ...d,
          completed: false,
          score: undefined,
          mcqAnswers: undefined,
          codeAnswers: undefined,
          evaluation: undefined
        };
      }
      return d;
    });
    localStorage.setItem(dispatchesKey, JSON.stringify(updatedDispatches));

    // 3. Reset in portal_student_remedial_material
    const savedRemedial = localStorage.getItem("portal_student_remedial_material");
    if (savedRemedial) {
      try {
        let allRemedial = JSON.parse(savedRemedial);
        let updatedRemedial = allRemedial.map((it: any) => {
          if (it.studentUsn === usn && (it.id === quizId || it.subjectCode === subjectCode)) {
            return {
              ...it,
              completed: false,
              score: undefined,
              mcqAnswers: undefined,
              codeAnswers: undefined,
              evaluation: undefined
            };
          }
          return it;
        });
        localStorage.setItem("portal_student_remedial_material", JSON.stringify(updatedRemedial));
      } catch (e) {}
    }

    // 4. Reset in portal_assigned_exams if it exists
    try {
      const savedExams = localStorage.getItem("portal_assigned_exams");
      if (savedExams) {
        let examsList = JSON.parse(savedExams);
        let updatedExams = examsList.filter((ex: any) => !(ex.studentUsn === usn && (ex.subjectCode === subjectCode || ex.id === quizId)));
        localStorage.setItem("portal_assigned_exams", JSON.stringify(updatedExams));
      }
    } catch (e) {}

    // 5. Revert performance sync to global student database
    revertPerformanceSync(subjectCode, originalFailingScore);

    // 6. Reset UI States
    setIsAttending(false);
    setSelectedQuiz(null);
    setGradeResult(null);
    setImprovedScore(null);
    setLastQuizScore(null);
    setTestCompletedAndImproved(false);

    alert("Completed practice exam record successfully deleted and reset!");
  };

  return (
    <div id="preparation-root-viewport" className="space-y-6">
      {/* Intro Header */}
      <div className="bg-gradient-to-r from-[#0066b2] to-indigo-900 text-white rounded-xl p-6 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden font-sans">
        <div className="space-y-1.5 z-10">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/20 text-blue-200 text-[10px] font-black uppercase tracking-wider">
            <Brain className="w-3.5 h-3.5" /> Study & Score Booster
          </span>
          <h2 className="text-xl font-black uppercase tracking-tight">Active Preparation Terminal</h2>
          <p className="text-xs text-blue-100 max-w-xl leading-relaxed">
            Attend target practice tests sent by your course advisors. Submit your drafts to receive instant AI evaluation, master complex algorithms, and dynamically upgrade your academic standing.
          </p>
        </div>

        {/* Real-time status badge */}
        <div className="z-10 bg-white/10 p-3 rounded-lg border border-white/20 flex items-center gap-3">
          <Activity className="w-8 h-8 text-indigo-300 flex-shrink-0 animate-pulse" />
          <div className="text-right">
            <p className="text-[9px] uppercase font-black text-indigo-200 tracking-widest">Collegiate Rating</p>
            <p className="text-xs font-black text-white capitalize leading-snug">
              Status: {currentStudentRecord.status || "Safe"}
            </p>
            <p className="text-[10px] font-semibold text-slate-300">CGPA Metric: {currentStudentRecord.cgpa}</p>
          </div>
        </div>
      </div>

      {/* Simulator Switch */}
      <div className="bg-white border border-gray-100 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs font-sans">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <div>
            <p className="text-xs font-black text-slate-800">Remedial Assessment Mode Selector</p>
            <p className="text-[10px] text-gray-500 font-semibold">
              Currently displaying {simulationActive ? "Simulated Low IAT marks (12-18/50) for robust testing" : "Live Real-time recorded student database"}
            </p>
          </div>
        </div>
        <button
          id="btn-toggle-prep-simulation"
          onClick={() => {
            setSimulationActive(!simulationActive);
            setSelectedQuiz(null);
            setIsAttending(false);
          }}
          className="w-full sm:w-auto px-4 py-2 bg-slate-900 text-white rounded text-xs font-black hover:bg-slate-800 transition-colors uppercase cursor-pointer"
        >
          {simulationActive ? "Switch to Live Registry" : "Simulate Marks Deficit"}
        </button>
      </div>

      {/* Main Examination Sandbox vs Active Lists */}
      {isAttending && selectedQuiz ? (
        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm space-y-6 font-sans">
          {/* Active test head */}
          <div className="border-b border-gray-100 pb-4 flex justify-between items-start">
            <div>
              <span className="inline-flex items-center gap-1 text-[9px] font-black text-[#0066b2] bg-blue-50 border border-blue-105 px-2 py-0.5 rounded uppercase tracking-wider mb-2">
                <Clock className="w-3 h-3" /> Practice Exam Session
              </span>
              <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">
                {selectedQuiz.subjectName} ({selectedQuiz.subjectCode})
              </h3>
              <p className="text-xs text-gray-400 font-semibold mt-0.5">
                Practice Kit Assigned by: <span className="font-bold text-slate-700">{selectedQuiz.senderName}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              {isTimerRunning && (
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-xs font-black shadow-xs ${
                  sessionTimeRemaining < 300 
                    ? "bg-rose-50 border-rose-200 text-rose-600 animate-pulse" 
                    : "bg-amber-50 border-amber-200 text-amber-700"
                }`}>
                  <Clock className={`w-3.5 h-3.5 ${sessionTimeRemaining < 300 ? "text-rose-500 animate-spin" : "text-amber-500"}`} />
                  <span>TIME REMAINING: {formatSessionTime(sessionTimeRemaining)}</span>
                </div>
              )}
              <button
                onClick={() => {
                  setIsAttending(false);
                  setSelectedQuiz(null);
                  setGradeResult(null);
                  setIsTimerRunning(false);
                }}
                className="text-xs font-black text-rose-600 hover:underline px-3 py-2 bg-rose-50 rounded-lg border border-rose-100 cursor-pointer transition-colors"
              >
                QUIT SANDBOX
              </button>
            </div>
          </div>

          {sessionTimeRemaining === 0 && !isTimerRunning && selectedQuiz?.id.startsWith("daily-") && (
            <div className="p-4 bg-rose-100/80 border border-rose-350 text-rose-900 rounded-lg flex items-center gap-3 shadow-xs font-sans animate-bounce duration-1000">
              <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
              <div>
                <h5 className="text-xs font-black text-rose-850 uppercase tracking-tight">⚠️ Assessment Time Expired</h5>
                <p className="text-[11px] text-rose-700 font-semibold leading-normal mt-0.5">
                  Allocated practice timer has completed. Please submit whatever workspace answers you have drafted to the AI Evaluator now.
                </p>
              </div>
            </div>
          )}

          {selectedQuiz.quizData ? (
            /* Custom highly interactive MCQ + Coding Practice Exam Section */
            <div className="space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                {/* Left Column: Conceptual MCQs */}
                <div className="xl:col-span-6 space-y-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
                    <CheckSquare className="w-5 h-5 text-[#0066b2] mt-0.5" />
                    <div>
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                        Section A: Conceptual MCQs (5 Marks)
                      </h4>
                      <p className="text-[10px] text-slate-500 font-semibold leading-normal mt-0.5">
                        Choose your answer for each question. Real-time correctness flags and detailed answers will reveal instantly!
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {selectedQuiz.quizData.mcqs.map((q, idx) => {
                      const studentChoice = selectedMcqChoices[q.id];
                      const isChecked = showMcqCorrections[q.id] || !!studentChoice;
                      const isCorrect = studentChoice === q.correctAnswer;

                      return (
                        <div key={q.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs space-y-3">
                          <p className="text-xs font-black text-slate-800 leading-relaxed">
                            <span className="text-[#0066b2] font-mono mr-1">Question {idx + 1}:</span>
                            {q.question}
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {Object.entries(q.options || {}).map(([key, val]) => {
                              const isSelected = studentChoice === key;
                              const isThisCorrect = key === q.correctAnswer;

                              let optStyle = "bg-slate-50 hover:bg-slate-100 border-gray-150 text-slate-700 cursor-pointer";
                              if (isSelected) {
                                if (isChecked) {
                                  optStyle = isThisCorrect
                                    ? "bg-emerald-50 border-emerald-400 text-emerald-800 font-bold"
                                    : "bg-rose-50 border-rose-400 text-rose-800 font-bold";
                                } else {
                                  optStyle = "bg-blue-50 border-[#0066b2] text-[#0066b2] font-bold";
                                }
                              } else if (isChecked && isThisCorrect) {
                                optStyle = "bg-emerald-50 border-emerald-350 text-emerald-800 font-semibold";
                              }

                              return (
                                <button
                                  key={key}
                                  type="button"
                                  disabled={selectedQuiz.completed}
                                  onClick={() => {
                                    setSelectedMcqChoices((prev) => ({ ...prev, [q.id]: key }));
                                    setShowMcqCorrections((prev) => ({ ...prev, [q.id]: true }));
                                  }}
                                  className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-center gap-2 ${optStyle}`}
                                >
                                  <span className="font-mono font-black">{key})</span>
                                  <span>{val}</span>
                                  {isChecked && isThisCorrect && (
                                    <span className="ml-auto text-[9px] uppercase font-black bg-emerald-200 text-emerald-800 px-1.5 py-0.5 rounded">
                                      Correct Option
                                    </span>
                                  )}
                                  {isChecked && isSelected && !isThisCorrect && (
                                    <span className="ml-auto text-[9px] uppercase font-black bg-rose-200 text-rose-800 px-1.5 py-0.5 rounded">
                                      Your Choice
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {isChecked && (
                            <div className="p-3 bg-amber-50/70 border border-amber-200/50 rounded-lg text-xs text-amber-900 animate-in fade-in slide-in-from-top-2 duration-150 font-medium leading-relaxed">
                              <span className="font-bold uppercase tracking-wider text-[10px] text-amber-800 block mb-0.5">Explanation</span>
                              {q.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Column: Code Editor Space */}
                <div className="xl:col-span-6 space-y-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
                    <Code className="w-5 h-5 text-[#0066b2] mt-0.5" />
                    <div>
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                        Section B: Interactive Coding Challenges (20 Marks)
                      </h4>
                      <p className="text-[10px] text-slate-500 font-semibold leading-normal mt-0.5">
                        Build your code for the requested output. Write full logic implementations.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {selectedQuiz.quizData.codingQuestions.map((cq, idx) => {
                      const isQ1 = idx === 0;
                      const codeValue = isQ1 ? answer2 : answer3;
                      const setCodeValue = isQ1 ? setAnswer2 : setAnswer3;

                      return (
                        <div key={cq.id} className="bg-white border border-gray-250/80 rounded-xl p-5 shadow-xs space-y-3">
                          <div className="border-b border-gray-100 pb-2">
                            <span className="inline-flex text-[9px] bg-slate-900 text-slate-100 px-2 py-0.5 rounded font-black uppercase tracking-wider">
                              Challenge {idx + 1} &bull; 10 Marks
                            </span>
                            <h5 className="text-xs font-black text-slate-800 uppercase mt-1.5">{cq.title}</h5>
                            <p className="text-[11px] text-slate-600 font-semibold leading-relaxed mt-1">
                              {cq.description}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[10px]">
                            <div className="bg-slate-50 border border-gray-150 p-2.5 rounded">
                              <span className="font-bold text-slate-500 block uppercase mb-1">Sample Input</span>
                              <pre className="font-mono bg-slate-900 text-slate-100 p-2 rounded whitespace-pre-wrap">{cq.sampleInput}</pre>
                            </div>
                            <div className="bg-slate-50 border border-gray-150 p-2.5 rounded">
                              <span className="font-bold text-slate-500 block uppercase mb-1">Expected Output</span>
                              <pre className="font-mono bg-slate-900 text-emerald-400 p-2 rounded whitespace-pre-wrap">{cq.sampleOutput}</pre>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Write Your Code Solution:</span>
                            <CodeEditorWorkspace
                              value={codeValue}
                              onChange={setCodeValue}
                              subjectCode={selectedQuiz.subjectCode}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Submit triggers for interactive mode */}
              {!gradeResult && !loadingEvaluation && (
                <button
                  id="btn-submit-interactive-practice-exam"
                  onClick={handleSubmitAnswers}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-[#0066b2] hover:bg-slate-900 text-white font-extrabold text-xs rounded-xl uppercase tracking-wider cursor-pointer shadow-md transition-all mt-4"
                >
                  <Sparkles className="w-4 h-4 animate-pulse text-amber-300" /> Submit Completed Practice Exam to AI Tutor
                </button>
              )}

              {loadingEvaluation && (
                <div className="p-6 border border-indigo-100 rounded-xl bg-indigo-50/50 flex flex-col items-center justify-center text-center space-y-3 mt-4">
                  <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
                  <div>
                    <p className="text-xs font-black text-indigo-900 uppercase tracking-widest">Attending & Grading...</p>
                    <p className="text-xs text-indigo-700 font-semibold mt-1 animate-pulse">{progressMsg}</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Questions Panel */}
              <div className="lg:col-span-5 bg-slate-50 border border-gray-150 p-4 rounded-lg space-y-3">
                <p className="text-[10px] font-black text-indigo-900 uppercase tracking-widest flex items-center gap-1">
                  <FileText className="w-4 h-4 text-indigo-600" /> Exam Question Paper
                </p>
                <div id="prep-question-paper-rendered" className="text-xs max-h-[380px] overflow-y-auto pr-1">
                  <MarkdownRenderer content={selectedQuiz.content} />
                </div>
              </div>

              {/* Answers Workspace */}
              <div className="lg:col-span-7 space-y-5">
                <p className="text-[10px] font-black text-emerald-950 uppercase tracking-widest flex items-center gap-1">
                  <Send className="w-4 h-4 text-emerald-600" /> Answer Submission Workspace
                </p>

                {(() => {
                  const isMcqPlusCoding = selectedQuiz.topic?.includes("5 MCQs") || selectedQuiz.content?.includes("SECTION A");
                  return (
                    <>
                      {/* Box 1 */}
                      <div className="space-y-1.5 animate-fadeIn">
                        <label className="block text-xs font-bold text-slate-700">
                          {isMcqPlusCoding ? "Section A Answers (5 MCQs - 5 Marks)" : "Question 1 Answer Draft (Part A - 5 Marks Concept)"}
                        </label>
                        <textarea
                          id="answer-box-q1"
                          rows={3}
                          value={answer1}
                          onChange={(e) => setAnswer1(e.target.value)}
                          placeholder={isMcqPlusCoding ? "Enter your MCQ options here (e.g., 1-A, 2-B, 3-C, 4-A, 5-D)..." : "Draft your conceptual definition here. Include math models, properties, or short traces..."}
                          className="w-full text-xs p-3 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-gray-50/20 font-sans"
                        />
                      </div>

                      {/* Box 2 */}
                      <div className="space-y-1.5 animate-fadeIn">
                        <label className="block text-xs font-bold text-slate-700">
                          {isMcqPlusCoding ? "Coding Question 1 Answer (Section B - 10 Marks Code / Core Algorithm)" : "Question 2 Answer Draft (Part B - 10 Marks Code / Core Algorithm)"}
                        </label>
                        <CodeEditorWorkspace
                          value={answer2}
                          onChange={setAnswer2}
                          subjectCode={selectedQuiz.subjectCode}
                        />
                      </div>

                      {/* Box 3 */}
                      <div className="space-y-1.5 animate-fadeIn">
                        <label className="block text-xs font-bold text-slate-700">
                          {isMcqPlusCoding ? "Coding Question 2 Answer (Section B - 10 Marks Code / Core Algorithm)" : "Question 3 Answer Draft (Part C - 10 Marks Scenario or Problem Trace)"}
                        </label>
                        <textarea
                          id="answer-box-q3"
                          rows={4}
                          value={answer3}
                          onChange={(e) => setAnswer3(e.target.value)}
                          placeholder={isMcqPlusCoding ? "Write implementation code, pseudocode or complexity analysis for Coding Question 2 here..." : "Outline step-by-step math trace calculations or Agile sprint prioritization chart..."}
                          className="w-full text-xs p-3 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-gray-50/20 font-sans"
                        />
                      </div>
                    </>
                  );
                })()}

                {/* Submit triggers */}
                {!gradeResult && !loadingEvaluation && (
                  <button
                    id="btn-submit-prep-sandbox-answers"
                    onClick={handleSubmitAnswers}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-[#0066b2] hover:bg-slate-900 text-white font-extrabold text-xs rounded uppercase tracking-wider cursor-pointer shadow-sm transition-all"
                  >
                    <Sparkles className="w-4 h-4 animate-pulse" /> Submit to AI Tutor for Evaluation
                  </button>
                )}

                {/* Loading overlay states */}
                {loadingEvaluation && (
                  <div id="remedial-evaluation-progress-screen" className="p-6 border border-indigo-100 rounded bg-indigo-50/50 flex flex-col items-center justify-center text-center space-y-3">
                    <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
                    <div>
                      <p className="text-xs font-black text-indigo-900 uppercase tracking-widest">Attending & Grading...</p>
                      <p className="text-xs text-indigo-700 font-semibold mt-1 animate-pulse">{progressMsg}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Grading Evaluation Result Block */}
          {gradeResult && (
            <div id="ai-evaluation-rendered-card" className="border-t border-gray-150 pt-6 space-y-4">
              <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-white/10">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#0066b2] flex items-center gap-1.5">
                    <Award className="w-5 h-5 text-indigo-400 animate-bounce" /> Interactive Gradebook Report
                  </h4>
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-bold px-2 py-0.5 rounded border border-indigo-500/10 uppercase font-mono">
                    Session complete
                  </span>
                </div>

                {/* Scorecard block showing 100-scale and feedback status */}
                {lastQuizScore !== null && (
                  <div className="p-5 bg-gradient-to-br from-indigo-950 to-slate-900 border border-indigo-500/20 rounded-xl text-center space-y-3 shadow-md animate-fadeIn">
                    <div className="inline-flex items-center justify-center p-3 bg-indigo-500/10 rounded-full border border-indigo-500/20 text-indigo-400">
                      <Award className="w-8 h-8 animate-pulse text-amber-400" />
                    </div>
                    <div>
                      <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Official Practice Exam Scorecard</h3>
                      <p className="text-xl sm:text-2xl font-black text-white mt-1">
                        You have scored <span className="text-amber-400 font-extrabold">{Math.round((lastQuizScore / 25) * 100)} out of 100</span>
                      </p>
                      <p className="text-xs text-slate-400 mt-1 font-bold">
                        (Scored {Math.round((lastQuizScore / 25) * 100)}/100 • {lastQuizScore} / 25 raw marks)
                      </p>
                    </div>

                    <div className="max-w-md mx-auto">
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            Math.round((lastQuizScore / 25) * 100) >= 80 
                              ? "bg-emerald-500" 
                              : Math.round((lastQuizScore / 25) * 100) >= 50 
                                ? "bg-amber-500" 
                                : "bg-rose-500"
                          }`}
                          style={{ width: `${Math.round((lastQuizScore / 25) * 100)}%` }}
                        />
                      </div>
                    </div>

                    <p className="text-xs font-semibold italic text-indigo-200">
                      {Math.round((lastQuizScore / 25) * 100) >= 80 
                        ? "🎉 Fantastic score! Excellent command of concepts and code syntax." 
                        : Math.round((lastQuizScore / 25) * 100) >= 50 
                          ? "👍 Solid effort! Review the AI feedback below to address code bugs." 
                          : "📚 Needs practice. Try studying the remedial notes and take the quiz again to improve!"}
                    </p>
                  </div>
                )}

                {/* Score improvement announcement */}
                {testCompletedAndImproved && improvedScore && (
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center gap-3">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400 flex-shrink-0" />
                    <div>
                      <h5 className="text-xs font-black text-emerald-400">IAT RATING IMPROVED!</h5>
                      <p className="text-[11px] text-emerald-200 mt-0.5">
                        Your performance is verified. Your grade score for <span className="font-bold underline">{selectedQuiz.subjectName}</span> gets automatically recorded as <span className="font-bold text-white bg-emerald-600 px-1 py-0.5 rounded">{improvedScore}/50 Marks</span> in the live registrar database!
                      </p>
                    </div>
                  </div>
                )}

                {/* Markdown Feedback details */}
                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-slate-100 max-h-[420px] overflow-y-auto">
                  <MarkdownRenderer content={gradeResult} />
                </div>

                {/* Success closure */}
                <div className="flex justify-between items-center pt-2 gap-2">
                  <button
                    id="btn-delete-completed-exam"
                    onClick={() => {
                      if (confirm("Are you sure you want to delete this exam attempt? Your improved score will be cleared and this attempt will be deleted from your practice history.")) {
                        handleDeletePracticeExam(selectedQuiz.id, selectedQuiz.subjectCode);
                      }
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs uppercase tracking-wide rounded cursor-pointer transition-all border border-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete Exam Attempt
                  </button>

                  <button
                    id="btn-close-and-return-remedial"
                    onClick={() => {
                      setIsAttending(false);
                      setSelectedQuiz(null);
                      setGradeResult(null);
                    }}
                    className="px-5 py-2 bg-[#0066b2] hover:bg-white hover:text-slate-900 border border-[#0066b2] text-white font-extrabold text-xs uppercase tracking-wide rounded cursor-pointer transition-all"
                  >
                    Finish Preparation Unit
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* List Dashboard Screen */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans animate-fadeIn">
          {/* Left panel: Active practice tasks list */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Daily Coding Challenge Card */}
            <div id="daily-coding-challenge-card" className="bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-xl p-5 shadow-sm text-white space-y-4 relative overflow-hidden font-sans">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center p-1.5 bg-indigo-500/20 text-indigo-400 rounded-lg border border-indigo-500/30 animate-pulse">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                  </span>
                  <div>
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest leading-none block">Challenge of the Day</span>
                    <h4 className="text-sm font-black text-slate-100 uppercase tracking-tight mt-1 truncate max-w-[280px] sm:max-w-[420px]">
                      {todayChallenge?.subjectName}
                    </h4>
                  </div>
                </div>
                
                <div className="flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-3 py-1 font-mono text-[10px] text-indigo-300">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Reset: {timeUntilMidnight}</span>
                </div>
              </div>

              <div className="bg-slate-950/60 border border-white/5 p-3.5 rounded-lg space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Interactive Focus Area</span>
                  <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded ${
                    todayChallenge?.content?.includes("Difficulty: Easy") ? "bg-emerald-500/20 text-emerald-300" :
                    todayChallenge?.content?.includes("Difficulty: Medium") ? "bg-amber-500/20 text-amber-300" :
                    "bg-rose-500/20 text-rose-300"
                  }`}>
                    {todayChallenge?.content?.includes("Difficulty: Easy") ? "Easy" :
                     todayChallenge?.content?.includes("Difficulty: Medium") ? "Medium" : "Hard"}
                  </span>
                </div>
                
                <p className="text-xs font-bold text-slate-200 leading-tight">
                  {todayChallenge?.dateSent?.replace("Active Daily Challenge - ", "")}
                </p>
                <p className="text-[11px] text-zinc-300 font-medium leading-relaxed">
                  A dynamic, curated logic challenge designed to test your high-level coding syntax and theoretical algorithm parameters. Run under strict assessment timers!
                </p>
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-1">
                <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1 self-start sm:self-center">
                  <Award className="w-3.5 h-3.5 text-amber-400" /> Challenge Reward: 10 Course XP Points
                </span>
                
                <button
                  type="button"
                  id="btn-attend-daily-challenge"
                  onClick={() => todayChallenge && handleStartDailyChallenge(todayChallenge)}
                  className="w-full sm:w-auto px-5 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase tracking-wide rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5 active:scale-98 shadow-sm justify-self-end"
                >
                  <span>Enlist & Start Challenge</span> <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Pending Prep Practice Sheets */}
            <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-gray-50">
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Inbox className="w-4 h-4 text-[#0066b2]" /> Pending Prep Practice Sheets
              </h3>
              <span className="bg-blue-50 border border-blue-100 px-2.5 py-0.5 text-[#0066b2] text-[10px] font-black rounded-full">
                {activeQuizzes.length} Materials
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activeQuizzes.map((quiz) => {
                const isCustom = quiz.isCustomTask;
                // Get original and actual scores
                const liveMarksSecured = getRecordedSubjectMarks(quiz.subjectCode);
                const isStillFailing = liveMarksSecured < 25;

                return (
                  <div
                    id={`active-quiz-card-${quiz.id}`}
                    key={quiz.id}
                    className="border border-gray-150 rounded-xl p-4 flex flex-col justify-between space-y-4 bg-white hover:border-indigo-200 transition-colors group"
                  >
                    <div className="space-y-1">
                      <div className="flex justify-between items-start gap-2">
                        <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded leading-none ${
                          isCustom ? "bg-amber-50 border border-amber-200 text-amber-700" : "bg-slate-100 text-slate-600"
                        }`}>
                          {isCustom ? "Custom Teacher Dispatch" : "Systems Diagnostics"}
                        </span>
                        <div className="text-right">
                          <p className="text-[9px] text-gray-400 font-semibold uppercase leading-none">Min-Score</p>
                          <p className={`text-[10px] font-bold mt-1 ${isStillFailing ? "text-rose-600" : "text-emerald-700"}`}>
                            {liveMarksSecured}/50 {isStillFailing ? "" : "✅ Improved"}
                          </p>
                        </div>
                      </div>

                      <h4 id={`quiz-subject-header-${quiz.id}`} className="text-xs font-black text-slate-800 uppercase tracking-tight group-hover:text-indigo-900 mt-2">
                        {quiz.subjectName}
                      </h4>
                      <p className="text-[10px] text-gray-400 font-semibold">Code: {quiz.subjectCode} | Assigned: {quiz.senderName}</p>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-gray-50 mt-auto">
                      <span className="text-[9px] text-gray-500 font-semibold">{quiz.dateSent}</span>
                      <button
                        id={`btn-attend-quiz-${quiz.id}`}
                        onClick={() => handleStartQuiz(quiz)}
                        className={`flex items-center gap-1 text-[11px] font-extrabold px-3 py-1.5 rounded transition-all cursor-pointer ${
                          isStillFailing
                            ? "bg-[#0066b2] text-white hover:bg-slate-900"
                            : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                        }`}
                      >
                        {isStillFailing ? (
                          <>
                            Attend Practice <Play className="w-3 h-3 ml-0.5 fill-current" />
                          </>
                        ) : (
                          <>
                            Re-Take Practice <RefreshCw className="w-3 h-3 ml-0.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

          {/* Right panel: History Logs & Statistics */}
          <div className="lg:col-span-4 space-y-6">
            {/* Stats Block */}
            <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-gray-50">
                <Award className="w-4 h-4 text-[#0066b2]" /> Academic Progress Metrics
              </h3>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-50 border border-gray-100 p-3 rounded text-center">
                  <p className="text-[10px] text-gray-400 uppercase font-black tracking-wider leading-none">Total Tests</p>
                  <p className="text-2xl font-black text-slate-800 mt-1">{activeQuizzes.length}</p>
                </div>
                <div className="bg-slate-50 border border-gray-100 p-3 rounded text-center">
                  <p className="text-[10px] text-gray-400 uppercase font-black tracking-wider leading-none">Completed</p>
                  <p className="text-2xl font-black text-emerald-700 mt-1">{practiceHistory.length}</p>
                </div>
              </div>

              {practiceHistory.length > 0 && (
                <div className="p-3 bg-emerald-50 border border-emerald-150 rounded text-emerald-850 text-[11px] font-semibold leading-relaxed">
                  Congratulations! You attended remedial targets. Your overall scoring has significantly improved!
                </div>
              )}
            </div>

            {/* Practice History Section */}
            <div id="practice-history-section" className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-gray-50">
                <History className="w-4 h-4 text-[#0066b2]" /> Practice History
              </h3>

              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {practiceHistory.length > 0 ? (
                  practiceHistory.map((item, idx) => {
                    const displayTopic = item.topic || item.subjectName;
                    return (
                      <div
                        id={`practice-history-item-${idx}`}
                        key={idx}
                        onClick={() => {
                          if (item.quizId && item.quizId.startsWith("daily-challenge-")) {
                            const rawId = item.quizId.replace("daily-challenge-", "");
                            const challenge = dailyChallengesList.find(c => c.id === rawId);
                            if (challenge) {
                              const adaptedQuiz: AssignedQuiz = {
                                id: `daily-challenge-${challenge.id}`,
                                senderName: "AI Daily Challenge Bot",
                                subjectCode: challenge.subjectCode,
                                subjectName: challenge.subjectName,
                                marksSecured: 10,
                                reportType: "practice_questions",
                                content: challenge.question,
                                dateSent: `Active Daily Challenge - ${challenge.topic}`
                              };
                              handleStartDailyChallenge(adaptedQuiz);
                              return;
                            }
                          }
                          const targetQuiz = activeQuizzes.find(q => q.id === item.quizId) || systemTasks.find(q => q.id === item.quizId);
                          if (targetQuiz) {
                            handleStartQuiz(targetQuiz);
                          } else {
                            // Find any related course sheet for that code
                            const relatedQuiz = activeQuizzes.find(q => q.subjectCode === item.subjectCode) || systemTasks.find(q => q.subjectCode === item.subjectCode);
                            if (relatedQuiz) {
                              handleStartQuiz(relatedQuiz);
                            } else {
                              alert("Testing resource loaded successfully.");
                            }
                          }
                        }}
                        className="p-2.5 border border-transparent hover:border-blue-100 hover:bg-blue-50/40 rounded-lg transition-all text-xs flex flex-col space-y-1 cursor-pointer group select-none"
                        title="Click to retake this practice topic"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div className="space-y-0.5 flex-1 pr-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Topic Practiced</span>
                            <p className="font-extrabold text-slate-800 group-hover:text-[#0066b2] transition-colors leading-snug">
                              {displayTopic}
                            </p>
                          </div>
                          <span className="text-[10px] font-black font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded leading-none flex-shrink-0">
                            {item.scoreText.split(" ")[0]}
                          </span>
                        </div>

                        <div className="flex justify-between items-center pt-1 text-[10px] text-gray-400 font-semibold border-t border-dashed border-gray-100 mt-1">
                          <span>{item.subjectCode} - {item.dateCompleted}</span>
                          <div className="flex items-center gap-2">
                            <button
                              title="Delete this attempt"
                              onClick={(e) => {
                                e.stopPropagation(); // Prevent launching quiz retake on click
                                if (confirm("Are you sure you want to delete this exam attempt? Your improved score will be cleared and this attempt will be deleted from your practice history.")) {
                                  handleDeletePracticeExam(item.quizId, item.subjectCode);
                                }
                              }}
                              className="text-rose-500 hover:text-rose-700 hover:scale-110 p-1 rounded transition-all cursor-pointer flex items-center justify-center bg-transparent border-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-[#0066b2] font-black uppercase text-[9px] flex items-center gap-1 group-hover:underline">
                              Retake Unit 🎯
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-6 text-center text-gray-400 text-[10px] font-medium leading-relaxed">
                    No evaluations complete yet. Choose any test above and submit your answers to start!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
