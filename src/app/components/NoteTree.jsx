"use client";
import { useState } from "react";

export default function NoteTree({
  notes,
  selectedNote,
  onNoteClick,
  onNewNote,
  onEditNote,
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
            className={`note-item group flex justify-between items-center cursor-pointer ${selectedNote?.id === note.id ? "selected" : ""
              }`}
            style={{ paddingLeft: `${note.depth * 15 + 8}px` }}
          >
            {note.children?.length > 0 && (
              <button
                onClick={() => toggleExpand(note.id)}
                className="cursor-pointer hover:opacity-80 transition-opacity"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right w-5 h-auto shrink-0 opacity-40">
                  <path d={expandedNodes[note.id] ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"}></path>
                </svg>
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
            <div className="group-hover:visible flex items-center space-x-1">
              <button
                onClick={() => onNewNote(note.id)}
                className="p-1 rounded hover:bg-gray-100 transition-colors"
                title="添加子笔记"
              >
                <svg width="16" height="16" fill="none" stroke="green" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <button
                onClick={() => onEditNote(note)}
                className="p-1 rounded hover:bg-gray-100 transition-colors"
                title="编辑笔记"
              >
                <svg width="16" height="16" fill="none" stroke="blue" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                onClick={() => {
                  if (window.confirm(`确定要删除笔记 "${note.name}" 吗？`)) {
                    onDeleteNote(note.id);
                  }
                }}
                className="p-1 rounded hover:bg-gray-100 transition-colors"
                title="删除笔记"
              >
                <svg width="16" height="16" fill="none" stroke="red" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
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
              onEditNote={onEditNote}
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