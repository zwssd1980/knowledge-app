"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import NoteTree from "./NoteTree";
import EditorPanel from "./EditorPanel";

export default function KnowledgeBase() {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [noteContent, setNoteContent] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedNodes, setExpandedNodes] = useState({});
  const [isCreating, setIsCreating] = useState(false);
  const router = useRouter();

  // 登录检查
  useEffect(() => {
    const checkLogin = async () => {
      const res = await fetch("/api/auth/check");
      if (!res.ok) router.push("/login");
    };
    checkLogin();
  }, [router]);

  // 获取笔记列表
  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const res = await fetch("/api/notes/getNotes");
        const data = await res.json();
        setNotes(data);
        const expanded = {};
        const expandAll = (nodes) => {
          nodes.forEach((node) => {
            if (node.children?.length) {
              expanded[node.id] = true;
              expandAll(node.children);
            }
          });
        };
        expandAll(data);
        setExpandedNodes(expanded);
      } catch (err) {
        console.error(err);
      }
    };
    fetchNotes();
  }, []);

  const handleNoteClick = async (note) => {
    setIsCreating(false);
    setSelectedNote(note);
    try {
      const res = await fetch(`/api/notes/getNoteContent?noteId=${note.id}`);
      const data = await res.json();
      setNoteContent(data.content || "");
      setNoteTitle(note.name || "");
    } catch (err) {
      console.error(err);
      setNoteContent("");
    }
  };

  const handleNewNote = (parentId = null) => {
    setIsCreating(true);
    setSelectedNote({ id: null, parentId });
    setNoteTitle("新建笔记");
    setNoteContent("");
  };

  const handleSave = async () => {
    if (isCreating) {
      try {
        const res = await fetch("/api/notes/createNote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            parentId: selectedNote.parentId,
            name: noteTitle,
            content: noteContent,
          }),
        });
        const newNote = await res.json();
        setNotes((prev) => [...prev, { ...newNote, id: newNote.id.toString(), children: [] }]);
        setSelectedNote(newNote);
        setIsCreating(false);
      } catch (err) {
        console.error(err);
      }
    } else if (selectedNote) {
      try {
        await fetch("/api/notes/saveNote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ noteId: selectedNote.id, content: noteContent }),
        });
        setNotes((prev) =>
          prev.map((n) =>
            n.id === selectedNote.id ? { ...n, name: noteTitle } : n
          )
        );
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      await fetch("/api/notes/deleteNote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteId }),
      });
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      if (selectedNote?.id === noteId) {
        setSelectedNote(null);
        setNoteContent("");
        setNoteTitle("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRenameNote = async (noteId, newName) => {
    try {
      await fetch("/api/notes/renameNote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteId, newName }),
      });
      const updateName = (nodes) =>
        nodes.map((n) =>
          n.id === noteId
            ? { ...n, name: newName }
            : { ...n, children: n.children ? updateName(n.children) : [] }
        );
      setNotes((prev) => updateName(prev));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleExpand = (id) => {
    setExpandedNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // const rootNotes = notes.filter((n) => !n.parentId);
  const rootNotes = Array.isArray(notes) ? notes.filter((n) => !n.parentId) : [];

  return (
    <div className="flex h-screen bg-white">
      {/* 左侧笔记树 */}
      <div className="w-1/4 border-r border-gray-200 p-4 overflow-auto px-3 py-6">
        <input
          type="text"
          placeholder="搜索笔记"
          className="w-7/8 text-sidebar-foreground bg-sidebar border border-border text-sm rounded-lg p-1 pl-8 outline-0"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <NoteTree
          notes={notes}
          selectedNote={selectedNote}
          onNoteClick={handleNoteClick}
          onNewNote={handleNewNote}
          onDeleteNote={handleDeleteNote}
          onRenameNote={handleRenameNote}
          searchTerm={searchTerm}
          expandedNodes={expandedNodes}
          toggleExpand={toggleExpand}
        />
      </div>

      {/* 右侧编辑器/文章列表 */}
      <EditorPanel
        selectedNote={selectedNote}
        noteContent={noteContent}
        setNoteContent={setNoteContent}
        noteTitle={noteTitle}
        setNoteTitle={setNoteTitle}
        handleSave={handleSave}
        rootNotes={rootNotes}
      />
    </div>
  );
}