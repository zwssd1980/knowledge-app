"use client";

import MDEditor from "@uiw/react-md-editor";

export default function EditorPanel({
  selectedNote,
  noteContent,
  setNoteContent,
  noteTitle,
  setNoteTitle,
  handleSave,
  rootNotes,
  isMobile,
  onToggleSidebar
}) {
  return (
    <div className="flex-1 p-4 flex flex-col h-full overflow-hidden">
      {/* 移动端菜单按钮 */}
      {isMobile && (
        <button
          className="mb-4 text-gray-500"
          onClick={onToggleSidebar}
        >
          ☰ 菜单
        </button>
      )}

      {/* 标题输入框 */}
      <input
        type="text"
        value={noteTitle}
        onChange={(e) => setNoteTitle(e.target.value)}
        className="text-xl font-bold mb-4 p-2 border border-gray-300 rounded"
        placeholder="笔记标题"
      />

      {/* Markdown编辑器 */}
      <div className="flex-1 overflow-hidden">
        <MDEditor
          value={noteContent}
          onChange={setNoteContent}
          height="100%"
          preview="edit"
          hideToolbar={false}
        />
      </div>

      {/* 保存按钮 */}
      <button
        onClick={handleSave}
        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
      >
        保存笔记
      </button>
    </div>
  );
}
