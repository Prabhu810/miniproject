/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { MessageSquare, ThumbsUp, Heart, PlusCircle, ArrowLeft, Send, Check } from "lucide-react";
import { Blog } from "../types";

export default function BlogsView() {
  const [blogs, setBlogs] = useState<Blog[]>([
    {
      id: "b-1",
      title: "Building Modern Web Apps with React 19 & Tailwind v4",
      excerpt: "Explore the new compiler optimizations, clean syntax structures and streamlined bundle delivery patterns in frontend systems.",
      content: "Front-end engineering has evolved fast. With React 19, the team introduces type stripping and built-in transition support, simplifying asset loadings on navigation flows. Paired with Tailwind v4's CSS engine, building highly responsive student hubs is fast, lightweight, and incredibly fun. Here at our campus campus labs, we are already using these modules to modernize MCA practicum dashboards.",
      author: "Prabhu Kumar B V",
      date: "2026-06-02",
      likes: 12,
      comments: [
        { author: "Kiran Naik", text: "Truly helpful insights! Tailwind v4 config is extremely streamlined.", date: "2026-06-03" },
      ],
    },
    {
      id: "b-2",
      title: "Demystifying Gradient Descent in Deep Neural Networks",
      excerpt: "A simple overview of learning rates, stochastic momentum optimizations, and weights updates inside backpropagation models.",
      content: "Stochastic Gradient Descent (SGD) remains the fundamental optimizer backing complex deep neural networks. By evaluating gradients iteratively over subsets of trainings data, SGD computes updates without loading standard full matrices. In our Sem II Machine Learning course, we study these optimizations and their corresponding convergence ratios inside convolutional models.",
      author: "Academic Committee",
      date: "2026-05-28",
      likes: 24,
      comments: [],
    },
  ]);

  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newExcerpt, setNewExcerpt] = useState("");
  const [newContent, setNewContent] = useState("");
  const [writeCommentText, setWriteCommentText] = useState("");

  const handleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid opening blog on like click
    const updated = blogs.map((b) => {
      if (b.id === id) {
        const liked = !b.hasLiked;
        return {
          ...b,
          likes: liked ? b.likes + 1 : b.likes - 1,
          hasLiked: liked,
        };
      }
      return b;
    });
    setBlogs(updated);

    // Sync selected blog view
    if (selectedBlog && selectedBlog.id === id) {
      setSelectedBlog(updated.find((b) => b.id === id) || null);
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!writeCommentText.trim() || !selectedBlog) return;

    const newComment = {
      author: "Prabhu Kumar B V",
      text: writeCommentText.trim(),
      date: new Date().toISOString().split("T")[0],
    };

    const updated = blogs.map((b) => {
      if (b.id === selectedBlog.id) {
        return {
          ...b,
          comments: [...b.comments, newComment],
        };
      }
      return b;
    });

    setBlogs(updated);
    setSelectedBlog(updated.find((b) => b.id === selectedBlog.id) || null);
    setWriteCommentText("");
  };

  const handleCreateBlogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;

    const newPost: Blog = {
      id: `b-${Date.now()}`,
      title: newTitle,
      excerpt: newExcerpt || newContent.substring(0, 120) + "...",
      content: newContent,
      author: "Prabhu Kumar B V",
      date: new Date().toISOString().split("T")[0],
      likes: 0,
      comments: [],
    };

    setBlogs([newPost, ...blogs]);
    setShowCreateForm(false);
    setNewTitle("");
    setNewExcerpt("");
    setNewContent("");
  };

  return (
    <div id="blogs-view-root" className="max-w-4xl space-y-6">
      {/* Blog view heading */}
      <div className="bg-white p-5 rounded-lg border border-gray-150 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-sm font-extrabold uppercase text-gray-800 tracking-wider">
            MCA Campus Student Forum & Blogs
          </h2>
          <p className="text-xs text-gray-400 font-semibold mt-0.5">Read technical blogs or write and publish code milestones inside the department feed.</p>
        </div>

        {!showCreateForm && !selectedBlog && (
          <button
            id="blogs-btn-new-post"
            onClick={() => setShowCreateForm(true)}
            className="flex items-center gap-1.5 bg-[#0066b2] hover:bg-[#005594] text-white py-1.5 px-3.5 rounded text-xs font-bold cursor-pointer transition-colors shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Compose Blog
          </button>
        )}
      </div>

      {/* Writing New Blog Form Block */}
      {showCreateForm ? (
        <div id="blogs-compose-form-card" className="bg-white p-5 rounded-lg border border-gray-150 shadow-sm space-y-4 font-sans text-xs">
          <div className="border-b border-gray-150 pb-2.5 flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase text-gray-700 tracking-wider">Compose Tech Blog Publication</h3>
            <button
              onClick={() => setShowCreateForm(false)}
              className="p-1 hover:bg-gray-100 rounded text-gray-400"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleCreateBlogSubmit} className="space-y-4 font-medium text-gray-750">
            <div>
              <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">Article Title</label>
              <input
                id="blog-form-title"
                type="text"
                required
                placeholder="e.g. Navigating AVL Trees Rotations"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
              />
            </div>

            <div>
              <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">Brief Excerpt</label>
              <input
                id="blog-form-excerpt"
                type="text"
                placeholder="Short summary of article's main concept..."
                value={newExcerpt}
                onChange={(e) => setNewExcerpt(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
              />
            </div>

            <div>
              <label className="block text-[10px] text-gray-500 font-extrabold uppercase mb-1">Article Content</label>
              <textarea
                id="blog-form-content"
                required
                rows={6}
                placeholder="Write your detailed blog post here..."
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="w-full text-xs px-2.5 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
              />
            </div>

            <div className="flex gap-2 pt-2 justify-end">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded font-bold cursor-pointer transition-colors"
              >
                Discard Draft
              </button>
              <button
                type="submit"
                className="flex items-center gap-1 bg-[#0066b2] hover:bg-[#005594] text-white px-4 py-2 rounded font-bold cursor-pointer transition-colors"
              >
                <Check className="w-3.5 h-3.5" /> Publish Blog Post
              </button>
            </div>
          </form>
        </div>
      ) : selectedBlog ? (
        /* Detailed Opened Blog View */
        <div id="opened-blog-detail" className="bg-white rounded-lg border border-gray-150 shadow-sm p-5 space-y-5">
          <button
            id="blog-btn-back-to-list"
            onClick={() => setSelectedBlog(null)}
            className="flex items-center gap-1 text-xs font-bold text-[#0066b2] hover:text-[#005594] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Feed
          </button>

          <div className="space-y-1 bg-gray-50/55 p-3.5 border border-gray-150/50 rounded">
            <h3 className="text-sm font-black text-gray-800 uppercase tracking-wide leading-snug">
              {selectedBlog.title}
            </h3>
            <div className="text-[10px] text-gray-400 font-bold flex gap-4">
              <span>Author: {selectedBlog.author}</span>
              <span>Date: {selectedBlog.date}</span>
            </div>
          </div>

          <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line font-medium border-l-2 border-gray-200 pl-4">
            {selectedBlog.content}
          </p>

          <div className="flex gap-3 items-center border-y border-gray-100 py-3 text-xs">
            <button
              id={`blog-like-btn-${selectedBlog.id}`}
              onClick={(e) => handleLike(selectedBlog.id, e)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-sm cursor-pointer ${
                selectedBlog.hasLiked
                  ? "bg-rose-50 text-rose-600 font-bold"
                  : "hover:bg-gray-100 text-gray-500 font-semibold"
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${selectedBlog.hasLiked ? "fill-rose-500 text-rose-600" : ""}`} /> 
              {selectedBlog.likes} Likes
            </button>
            <span className="text-gray-400 font-medium">Comments ({selectedBlog.comments.length})</span>
          </div>

          {/* Comments section block */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-widest leading-none">Feedback Comments</h4>
            
            <div className="space-y-2.5 font-sans">
              {selectedBlog.comments.map((comm, cIndex) => (
                <div key={cIndex} className="p-3 bg-gray-50 border border-gray-150 rounded text-xs text-gray-650 leading-relaxed font-semibold">
                  <div className="flex justify-between font-black text-[10px] text-gray-400 uppercase tracking-tight mb-1">
                    <span>{comm.author}</span>
                    <span>{comm.date}</span>
                  </div>
                  <p>{comm.text}</p>
                </div>
              ))}

              {selectedBlog.comments.length === 0 && (
                <p className="text-xs text-gray-400 italic">No feedback registered yet. Be the first to post!</p>
              )}
            </div>

            {/* Comment Form */}
            <form onSubmit={handleCommentSubmit} className="pt-3 border-t border-gray-100 flex gap-2">
              <input
                id="blog-comment-input"
                type="text"
                required
                placeholder="Post your feedback review on this article..."
                value={writeCommentText}
                onChange={(e) => setWriteCommentText(e.target.value)}
                className="flex-1 text-xs px-3.5 py-2 border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white font-medium"
              />
              <button
                id="blog-comment-submit-btn"
                type="submit"
                className="bg-[#0066b2] hover:bg-[#005594] text-white px-3.5 rounded cursor-pointer transition-colors font-bold text-xs flex items-center justify-center gap-1 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* Blog Main Lists page */
        <div id="blogs-posts-feed" className="grid grid-cols-1 gap-4">
          {blogs.map((b) => (
            <div
              id={`blog-item-card-${b.id}`}
              key={b.id}
              onClick={() => setSelectedBlog(b)}
              className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs hover:shadow-sm hover:border-gray-200 transition-all cursor-pointer space-y-2 text-xs"
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] text-gray-400 font-extrabold">{b.date}</span>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded uppercase">Ref: {b.author}</span>
              </div>
              
              <h3 className="font-extrabold uppercase text-gray-800 text-xs tracking-wide leading-snug">
                {b.title}
              </h3>
              <p className="text-gray-500 font-medium leading-relaxed italic">{b.excerpt}</p>
              
              <div className="flex gap-4 pt-2.5 items-center border-t border-gray-50 text-[10px] uppercase font-black text-gray-400 tracking-wider">
                <button
                  id={`blog-feed-like-btn-${b.id}`}
                  onClick={(e) => handleLike(b.id, e)}
                  className={`flex items-center gap-1 rounded cursor-pointer ${
                    b.hasLiked ? "text-rose-600 font-bold" : "hover:text-gray-600"
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 shrink-0 ${b.hasLiked ? "fill-rose-500 text-rose-650" : ""}`} />
                  {b.likes} Likes
                </button>
                <span className="flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" /> {b.comments.length} Comments
                </span>
                <span className="text-[#0066b2] font-black text-right ml-auto">Read Details &rarr;</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
