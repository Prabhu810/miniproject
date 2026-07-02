/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Search, Book, Bookmark, FileClock, HelpCircle, Activity } from "lucide-react";
import { Book as BookType } from "../types";

interface LibraryProps {
  books: BookType[];
  toggleIssueBook: (id: string) => void;
}

export default function LibraryView({ books, toggleIssueBook }: LibraryProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  const categories = ["All", "Machine Learning", "Data Structures", "Java Programming", "Software Engineering", "Web Technologies"];

  // Filter book inventory list
  const filteredBooks = books.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.author.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterCategory === "All") return matchesSearch;
    return matchesSearch && b.category === filterCategory;
  });

  const activeIssuedBooks = books.filter((b) => b.isIssued);

  return (
    <div id="library-view-root" className="space-y-6">
      {/* Library Summary overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 bg-white p-5 rounded-lg border border-gray-150 shadow-sm gap-4 items-center">
        <div className="md:col-span-2">
          <h2 className="text-sm font-extrabold uppercase text-gray-800 tracking-wider">
            Virtual Campus Library Portal
          </h2>
          <p className="text-xs text-gray-500 mt-1 font-medium leading-relaxed">
            Borrow reading materials digitally for reference. You have an active quota of **3 maximum concurrent issued books**. 
            Toggling the issue button adds/removes items from your profile and synchronizes the count in your sidebar.
          </p>
        </div>
        <div className="bg-[#007a53]/5 p-4 border border-[#007a53]/20 rounded text-center">
          <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-widest block">
            Digital Books Issued
          </span>
          <span id="active-issued-books-indicator" className="text-2xl font-black text-emerald-700 block mt-1">
            {activeIssuedBooks.length} / 3 Books
          </span>
          <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden mt-2">
            <div
              style={{ width: `${(activeIssuedBooks.length / 3) * 100}%` }}
              className="bg-emerald-600 h-full transition-all duration-300"
            />
          </div>
        </div>
      </div>

      {/* Primary search and category header */}
      <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-gray-400" />
          <input
            id="library-search-input"
            type="text"
            placeholder="Search textbook title or author..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-8 pr-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
          />
        </div>

        {/* Categories Tab pills */}
        <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto py-1 text-[10px] uppercase font-extrabold tracking-wider">
          {categories.map((cat) => (
            <button
              id={`library-cat-${cat.toLowerCase().replace(" ", "-")}`}
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-2.5 py-1.5 rounded-full border cursor-pointer ${
                filterCategory === cat
                  ? "bg-[#007a53] text-white border-[#007a53]"
                  : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Book Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredBooks.map((b) => (
          <div
            id={`library-book-${b.id}`}
            key={b.id}
            className={`p-4 bg-white border rounded-lg shadow-xs flex justify-between gap-4 transition-all ${
              b.isIssued ? "border-emerald-200 bg-emerald-50/10" : "border-gray-150 hover:border-gray-300"
            }`}
          >
            <div className="space-y-1 overflow-hidden">
              <span className="text-[9px] font-extrabold text-[#007a53] uppercase bg-[#007a53]/5 px-2 py-0.5 rounded tracking-wide leading-none block w-max mb-1.5">
                {b.category}
              </span>
              <h3 className="text-xs font-bold text-gray-800 leading-snug uppercase truncate">
                {b.title}
              </h3>
              <p className="text-[11px] text-gray-500 font-semibold italic">by {b.author}</p>
              
              {b.isIssued && b.dueDate && (
                <div className="flex items-center gap-1.5 text-[10px] text-emerald-700 font-bold pt-1">
                  <FileClock className="w-3.5 h-3.5" /> Due back: {b.dueDate}
                </div>
              )}
            </div>

            <div className="flex-shrink-0 flex flex-col justify-between items-end">
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${b.isIssued ? "bg-emerald-100 text-emerald-800" : "bg-gray-150 text-gray-600"}`}>
                {b.isIssued ? "BORROWED" : "SHELF AVAILABLE"}
              </span>

              <button
                id={`book-issue-btn-${b.id}`}
                disabled={!b.isIssued && activeIssuedBooks.length >= 3}
                onClick={() => toggleIssueBook(b.id)}
                className={`text-[10px] font-extrabold border uppercase tracking-wider px-3.5 py-1.5 rounded cursor-pointer transition-all ${
                  b.isIssued
                    ? "border-red-200 text-red-600 bg-red-50/50 hover:bg-red-50 hover:text-red-700"
                    : activeIssuedBooks.length >= 3
                    ? "border-gray-200 text-gray-300 bg-gray-50 cursor-not-allowed"
                    : "border-emerald-200 text-[#007a53] bg-emerald-50/50 hover:bg-[#007a53] hover:text-white"
                }`}
              >
                {b.isIssued ? "Return Book" : activeIssuedBooks.length >= 3 ? "Quota Full" : "Issue Book"}
              </button>
            </div>
          </div>
        ))}

        {filteredBooks.length === 0 && (
          <div className="col-span-full bg-white border border-gray-150 p-12 text-center rounded text-gray-400 text-xs">
            No textbooks matching search parameters are presently shelved.
          </div>
        )}
      </div>

      {/* Active Borrow History details */}
      {activeIssuedBooks.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-150 shadow-xs overflow-hidden">
          <div className="px-4 py-3 bg-gray-50/60 border-b border-gray-150 text-[10px] font-bold text-gray-700 uppercase tracking-widest">
            Currently Borrowed Materials Active Record
          </div>
          <div className="divide-y divide-gray-100 font-sans text-xs">
            {activeIssuedBooks.map((b) => (
              <div key={`rec-${b.id}`} className="p-3 flex justify-between items-center bg-emerald-50/5 text-gray-600 font-medium">
                <div>
                  <p className="font-extrabold text-gray-800">{b.title}</p>
                  <p className="text-[10px] text-gray-400 font-semibold">{b.category} &bull; Ref Barcode: {b.id.toUpperCase()}</p>
                </div>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-100 font-bold px-2 py-0.5 rounded">
                  Due: {b.dueDate}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
