"use client";
import { useState } from "react";

export default function NoteTree({
  notes,
  selectedNote,
  onNoteClick,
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
            {/* 编辑和显示逻辑 */}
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
            {/* 操作按钮 */}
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
          {/* 递归渲染子节点 */}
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
// E:\mycode\js\knowledge-app\src\app\components\NoteTree.jsx