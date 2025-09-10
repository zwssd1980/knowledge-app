"use client"

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import NoteTree from "./NoteTree";
import NotesList from "./NotesList";
import EditorNote from "./EditorNote";

export default function KnowledgeBase() {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [noteContent, setNoteContent] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedNodes, setExpandedNodes] = useState({});
  const [isCreating, setIsCreating] = useState(false);
  const [isMobile, setIsMobile] = useState(false); // 是否移动端
  const [showSidebar, setShowSidebar] = useState(false); // 移动端抽屉
  const router = useRouter();

  // 判断移动端
  useEffect(() => {
    const mobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      ) || window.matchMedia("(pointer: coarse)").matches;
    setIsMobile(mobile);
  }, []);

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
        
        // 构建树形结构
        const buildTree = (notes, parentId = null, depth = 0) => {
          return notes
            .filter(note => note.parent_id === parentId)
            .map(note => ({
              ...note,
              depth,
              children: buildTree(notes, note.id, depth + 1)
            }));
        };
        
        const treeData = buildTree(data);
        setNotes(treeData);
        
        // 初始化展开状态
        const expanded = {};
        const expandAll = (nodes) => {
          nodes.forEach((node) => {
            if (node.children?.length) {
              expanded[node.id] = true;
              expandAll(node.children);
            }
          });
        };
        expandAll(treeData);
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
    if (isMobile) setShowSidebar(false); // 移动端点击隐藏侧栏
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
    setNoteTitle("笔记标题");
    setNoteContent("");
  };

  const handleEditNote = (note) => {
    setIsCreating(true);
    setSelectedNote({id: note.id});
    setNoteTitle(note.name);
    setNoteContent(note.content);
  }

  const handleSave = async () => {
    if (selectedNote.id == null) {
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
    } else {
      try {
        await fetch("/api/notes/saveNote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ noteId: selectedNote.id, name: noteTitle, content: noteContent }),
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

  const rootNotes = Array.isArray(notes)
  ? notes
      .filter((n) => !n.parentId)
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
  : [];

  return (
    <div className="flex h-screen bg-white relative">
      {/* 手机端菜单按钮 */}
      {isMobile && (
        <button
          className="absolute top-4 left-4 z-50 bg-gray-100 p-2 rounded shadow"
          onClick={() => setShowSidebar(true)}
        >
          ☰
        </button>
      )}

      {/* 左侧笔记树 */}
      {(!isMobile || showSidebar) && (
        <div className={`border-r border-gray-200 p-4 overflow-auto px-3 py-6 ${isMobile ? "fixed inset-y-0 left-0 w-3/4 max-w-xs bg-white z-50 shadow-lg bg-background" : "w-1/4"}`}>
          {isMobile && (
            <button className="mb-4 text-gray-500" onClick={() => setShowSidebar(false)}>
              ← 关闭
            </button>
          )}

          {/* 新增笔记按钮 */}
          <button
            onClick={() => handleNewNote(null)}
            className="mb-4 w-full btn btn-success"
          >
            新增笔记
          </button>

          <input
            type="text"
            placeholder="搜索笔记"
            className="w-full text-sidebar-foreground bg-sidebar border border-border text-sm rounded-lg p-1 pl-8 outline-0 mb-4"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <NoteTree
            notes={notes}
            selectedNote={selectedNote}
            onNoteClick={handleNoteClick}
            onNewNote={handleNewNote}
            onEditNote={handleEditNote}
            onDeleteNote={handleDeleteNote}
            onRenameNote={handleRenameNote}
            searchTerm={searchTerm}
            expandedNodes={expandedNodes}
            toggleExpand={toggleExpand}
          />
        </div>
      )}

      {/* 右侧笔记列表 */}
      {isCreating ? (
        <EditorNote
          selectedNote={selectedNote}
          noteContent={noteContent}
          setNoteContent={setNoteContent}
          noteTitle={noteTitle}
          setNoteTitle={setNoteTitle}
          handleSave={handleSave}
          isMobile={isMobile}
          onToggleSidebar={() => setShowSidebar(true)}
        />
      ) : (
        <NotesList
          selectedNote={selectedNote}
          rootNotes={rootNotes}
          onToggleSidebar={() => setShowSidebar(true)}
        />
      )}
    </div>
  );
}
// E:\mycode\js\knowledge-app\src\app\components\KnowledgeBase.jsx
