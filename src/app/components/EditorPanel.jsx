"use client";
import MDEditor from "@uiw/react-md-editor";
import NoteDetail from "./NoteDetail";

export default function EditorPanel({
  selectedNote,
  noteContent,
  setNoteContent,
  noteTitle,
  setNoteTitle,
  handleSave,
  rootNotes,
  isMobile,
  onToggleSidebar,
}) {
  return (
    <div className="flex-grow flex flex-col">
      {selectedNote ? (
        <div className="editor-toolbar flex justify-between items-center p-4 border-b border-gray-200">
          <div className="relative w-3/4 h-auto flex flex-row justify-start items-center">
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="输入标题..."
              className="w-full text-sidebar-foreground bg-sidebar border border-border text-xm rounded-lg p-1 pl-8 outline-0"
            />
          </div>
          <button onClick={handleSave} className="btn btn-primary">
            保存
          </button>
        </div>
      ) : null}

      <div className="flex-grow overflow-auto">
        {selectedNote ? (
          <div className="h-full flex flex-col">
            <div className="flex-grow">
              <MDEditor
                value={noteContent}
                onChange={setNoteContent}
                height="100%"
                preview="edit"
                data-color-mode="light"
                className="border-0 shadow-none"
              />
            </div>
            <NoteDetail note={selectedNote} />
          </div>
        ) : (
          <div className="w-full min-h-full">
            <div className="w-full mx-auto px-4 sm:px-6 md:pt-6 pb-8 py-6">
              <div className="min-w-0 mx-auto w-full max-w-2xl">
                {rootNotes?.map((note) => (
                  <div
                    key={note.id}
                    className="group relative flex flex-col justify-start items-start w-full px-4 py-3 mb-2 gap-2 text-card-foreground rounded-lg border border-border transition-colors bg-card cursor-pointer hover:bg-gray-50"
                    onClick={() => isMobile && onToggleSidebar()}
                  >
                    <div className="w-full text-sm leading-tight text-muted-foreground select-none">
                      {note.name}
                    </div>
                    <div className="w-full flex flex-col justify-start items-start gap-2">
                      {note.content}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
// E:\mycode\js\knowledge-app\src\app\components\EditorPanel.jsx
