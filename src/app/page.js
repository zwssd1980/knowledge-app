"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import MDEditor from "@uiw/react-md-editor";

// ==================== 笔记树组件 ====================
function NoteTree({
  notes,
  onNoteClick,
  selectedNote,
  onNewNote,
  onDeleteNote,
  onRenameNote,
  searchTerm,
  expandedNodes,
  toggleExpand,
}) {
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [newName, setNewName] = useState("");

  const handleRename = (note) => {
    setEditingNoteId(note.id);
    setNewName(note.name);
  };

  const handleRenameSubmit = (noteId) => {
    if (newName.trim()) {
      onRenameNote(noteId, newName);
      setEditingNoteId(null);
    }
  };

  const safeNotes = Array.isArray(notes) ? notes : [];

  const filteredNotes = safeNotes.filter((note) => {
    if (!searchTerm) return true;
    return (
      note.name.includes(searchTerm) ||
      (note.children &&
        note.children.some((child) => child.name.includes(searchTerm)))
    );
  });

  return (
    <ul className="note-tree">
      {filteredNotes.map((note) => (
        <li key={note.id}>
          <div
            className={`note-item flex justify-between items-center cursor-pointer ${
              selectedNote?.id === note.id ? "selected" : ""
            }`}
            style={{ paddingLeft: `${note.depth * 15 + 8}px` }}
          >
            {note.children?.length > 0 && (
              <button
                onClick={() => toggleExpand(note.id)}
                className="mr-2 text-gray-500 hover:text-gray-700"
              >
                {expandedNodes[note.id] ? "▼" : "▶"}
              </button>
            )}
            {editingNoteId === note.id ? (
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onBlur={() => handleRenameSubmit(note.id)}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleRenameSubmit(note.id)
                }
                className="bg-gray-100 border border-gray-300 rounded px-2 py-1 flex-grow"
                autoFocus
              />
            ) : (
              <span
                onClick={() => onNoteClick(note)}
                onDoubleClick={() => handleRename(note)}
                className="flex-grow text-gray-800"
              >
                {note.name}
              </span>
            )}
            <div className="flex space-x-1">
              <button
                onClick={() => onNewNote(note.id)}
                className="btn-icon text-green-500 hover:text-green-700"
                title="添加子笔记"
              >
                +
              </button>
              <button
                onClick={() => onDeleteNote(note.id)}
                className="btn-icon text-red-500 hover:text-red-700"
                title="删除笔记"
              >
                ×
              </button>
            </div>
          </div>
          {note.children?.length > 0 && expandedNodes[note.id] && (
            <NoteTree
              notes={note.children}
              onNoteClick={onNoteClick}
              selectedNote={selectedNote}
              onNewNote={onNewNote}
              onDeleteNote={onDeleteNote}
              onRenameNote={onRenameNote}
              searchTerm={searchTerm}
              expandedNodes={expandedNodes}
              toggleExpand={toggleExpand}
            />
          )}
        </li>
      ))}
    </ul>
  );
}

// ==================== 主组件 ====================
export default function KnowledgeBase() {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [noteContent, setNoteContent] = useState("");
  const [noteTitle, setNoteTitle] = useState(""); // 标题输入框
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedNodes, setExpandedNodes] = useState({});
  const [isCreating, setIsCreating] = useState(false); // 是否新建模式
  const router = useRouter();

  // ------------------ 登录检查 ------------------
  useEffect(() => {
    const checkLogin = async () => {
      const res = await fetch("/api/auth/check"); // 我们需要创建一个 check API
      if (!res.ok) {
        router.push("/login");
      }
    };
    checkLogin();
  }, [router]);

  // 获取笔记树
  useEffect(() => {
    async function fetchNotes() {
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
      } catch (e) {
        console.error("Error fetching notes:", e);
      }
    }
    fetchNotes();
  }, []);

  // 点击笔记 -> 加载内容
  const handleNoteClick = async (note) => {
    setIsCreating(false); // 编辑已有笔记
    setSelectedNote(note);
    try {
      const res = await fetch(`/api/notes/getNoteContent?noteId=${note.id}`);
      const data = await res.json();
      setNoteContent(data.content || "");
      setNoteTitle(note.name || "");
    } catch (e) {
      console.error("Error fetching content:", e);
      setNoteContent("");
    }
  };

  // 新建 -> 打开右侧空白编辑器
  const handleNewNote = (parentId = null) => {
    setIsCreating(true);
    setSelectedNote({ id: null, parentId });
    setNoteTitle("新建笔记");
    setNoteContent("");
  };

  // 保存
  const handleSave = async () => {
    if (isCreating) {
      // 创建新笔记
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
        const formattedNote = {
          ...newNote,
          id: newNote.id.toString(),
          children: [],
        };

        if (!selectedNote.parentId) {
          setNotes((prev) => [...prev, formattedNote]);
        } else {
          const insertNode = (nodes) =>
            nodes.map((n) =>
              n.id === selectedNote.parentId
                ? { ...n, children: [...(n.children || []), formattedNote] }
                : {
                    ...n,
                    children: n.children ? insertNode(n.children) : [],
                  }
            );
          setNotes((prev) => insertNode(prev));
          setExpandedNodes((prev) => ({
            ...prev,
            [selectedNote.parentId]: true,
          }));
        }

        setSelectedNote(formattedNote);
        setIsCreating(false);
      } catch (e) {
        console.error("Error creating note:", e);
      }
    } else {
      // 更新已有笔记
      if (!selectedNote) return;
      try {
        await fetch("/api/notes/saveNote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            noteId: selectedNote.id,
            content: noteContent,
          }),
        });
        setNotes((prev) =>
          prev.map((n) =>
            n.id === selectedNote.id
              ? { ...n, updatedAt: new Date().toISOString(), name: noteTitle }
              : n
          )
        );
      } catch (e) {
        console.error("Error saving note:", e);
      }
    }
  };

  // 删除
  const handleDeleteNote = async (noteId) => {
    try {
      await fetch("/api/notes/deleteNote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteId }),
      });
      const removeNode = (nodes) =>
        nodes
          .filter((n) => n.id !== noteId)
          .map((n) => ({
            ...n,
            children: n.children ? removeNode(n.children) : [],
          }));
      setNotes((prev) => removeNode(prev));
      if (selectedNote?.id === noteId) {
        setSelectedNote(null);
        setNoteContent("");
      }
    } catch (e) {
      console.error("Error deleting note:", e);
    }
  };

  // 重命名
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
    } catch (e) {
      console.error("Error renaming note:", e);
    }
  };

  // 展开/折叠
  const toggleExpand = (id) => {
    setExpandedNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex h-screen bg-white" data-color-mode="light">
      {/* 左侧笔记树 */}
      <div className="w-1/4 border-r border-gray-200 p-4 overflow-auto">
        <h2 className="text-xl font-bold mb-4 text-gray-800">笔记</h2>
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="搜索笔记..."
            className="w-full p-2 pl-8 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="mb-4 flex justify-between items-center">
          <span className="text-sm text-gray-600">全部笔记</span>
          <button
            onClick={() => handleNewNote(null)}
            className="btn btn-success text-sm"
          >
            新建笔记
          </button>
        </div>
        <NoteTree
          notes={notes}
          onNoteClick={handleNoteClick}
          selectedNote={selectedNote}
          onNewNote={handleNewNote}
          onDeleteNote={handleDeleteNote}
          onRenameNote={handleRenameNote}
          searchTerm={searchTerm}
          expandedNodes={expandedNodes}
          toggleExpand={toggleExpand}
        />
      </div>

      {/* 右侧编辑器 */}
      <div className="w-3/4 flex flex-col">
        <div className="editor-toolbar flex justify-between items-center p-4">
          <div>
            {(isCreating || selectedNote) && (
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="输入标题..."
                className="text-xl font-bold border-b border-gray-300 focus:outline-none"
              />
            )}
          </div>
          {(isCreating || selectedNote) && (
            <button onClick={handleSave} className="btn btn-primary">
              保存
            </button>
          )}
        </div>
        <div className="flex-grow p-4 editor-container">
          {(isCreating || selectedNote) ? (
            <MDEditor
              value={noteContent}
              onChange={setNoteContent}
              height="100%"
              preview="live"
              data-color-mode="light"
              className="border-0 shadow-none"
            />
          ) : (
            <div className="text-gray-500 text-center mt-20">
              选择一个笔记进行编辑或创建新笔记。
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
