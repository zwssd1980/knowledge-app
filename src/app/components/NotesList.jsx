"use client";
import NoteDetail from "./NoteDetail";
import ReactMarkdown from 'react-markdown';

export default function NotesList({
  selectedNote,
  rootNotes,
  isMobile,
  onToggleSidebar,
}) {
  // 定义 ReactMarkdown 的 components 属性
  const markdownComponents = {
    pre: ({ node, ...props }) => (
      <pre className="no-wrap overflow-auto w-full p-2 bg-muted/50 relative" {...props} />
    ),
    code: ({ node, inline, className, children, ...props }) => {
      return !inline ? (
        <code className={`language-text block text-sm leading-5 text-foreground ${className || ''}`} {...props}>
          {children}
        </code>
      ) : (
        <code className={className} {...props}>
          {children}
        </code>
      );
    },
  };

  return (
    <div className="flex-grow flex flex-col">
      <div className="flex-grow overflow-auto">
        {selectedNote ? (
          <div className="w-full min-h-full">
            <div className="w-full mx-auto px-4 sm:px-6 md:pt-6 pb-8 py-6">
              <div className="min-w-0 mx-auto w-full max-w-2xl">
                <NoteDetail note={selectedNote} />
              </div>
            </div>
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
                      {note.content ? <ReactMarkdown components={markdownComponents}>{note.content}</ReactMarkdown> : '无内容'}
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
