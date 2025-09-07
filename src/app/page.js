"use client";
import { useState, useEffect, useRef } from 'react';
import MDEditor from '@uiw/react-md-editor';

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
  const [newName, setNewName] = useState('');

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

  const filteredNotes = notes.filter(note => {
    if (!searchTerm) return true;
    return note.name.includes(searchTerm) ||
           (note.children && note.children.some(child => child.name.includes(searchTerm)));
  });

  return (
    <ul className="pl-4">
      {filteredNotes.map(note => (
        <li key={note.id}>
          <div
            className={`flex justify-between items-center cursor-pointer p-2 rounded ${selectedNote?.id === note.id ? 'bg-gray-700' : ''}`}
            style={{ paddingLeft: `${note.depth * 15}px` }}
          >
            {note.children && note.children.length > 0 && (
              <button onClick={() => toggleExpand(note.id)} className="mr-2">
                {expandedNodes[note.id] ? '▼' : '▶'}
              </button>
            )}
            {editingNoteId === note.id ? (
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onBlur={() => handleRenameSubmit(note.id)}
                onKeyDown={(e) => e.key === 'Enter' && handleRenameSubmit(note.id)}
                className="bg-gray-700 text-white flex-grow"
                autoFocus
              />
            ) : (
              <span
                onClick={() => onNoteClick(note)}
                onDoubleClick={() => handleRename(note)}
                className="flex-grow"
              >
                {note.name}
              </span>
            )}
            <div>
              <button
                onClick={() => onNewNote(note.id)}
                className="text-green-500 hover:text-green-700 mr-2"
              >
                +
              </button>
              <button
                onClick={() => onDeleteNote(note.id)}
                className="text-red-500 hover:text-red-700"
              >
                ×
              </button>
            </div>
          </div>
          {note.children && note.children.length > 0 && expandedNodes[note.id] && (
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

export default function KnowledgeBase() {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [noteContent, setNoteContent] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedNodes, setExpandedNodes] = useState({});
  const [debouncedContent, setDebouncedContent] = useState('');
  const debounceTimer = useRef(null);

  // 初始化展开所有根节点
  useEffect(() => {
    if (notes.length > 0) {
      const initialExpanded = {};
      notes.forEach(note => {
        if (note.children && note.children.length > 0) {
          initialExpanded[note.id] = true;
        }
      });
      setExpandedNodes(initialExpanded);
    }
  }, [notes]);

  useEffect(() => {
    fetch('/api/notes?user=user1')
      .then(res => res.json())
      .then(data => {
        setNotes(data);
      });
  }, []);

  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = setTimeout(() => {
      setDebouncedContent(noteContent);
    }, 1000);
  }, [noteContent]);

  useEffect(() => {
    if (debouncedContent !== noteContent && selectedNote) {
      handleSave();
    }
  }, [debouncedContent]);

  const toggleExpand = (noteId) => {
    setExpandedNodes(prev => ({
      ...prev,
      [noteId]: !prev[noteId],
    }));
  };

  const handleNoteClick = (note) => {
    if (note.content) {
      setSelectedNote(note);
      setNoteContent(note.content);
    }
  };

  const handleSave = () => {
    if (!selectedNote) return;
    fetch('/api/notes', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user: 'user1',
        id: selectedNote.id,
        content: noteContent,
      }),
    });
  };

  const handleNewNote = (parentId) => {
    fetch('/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user: 'user1',
        content: '# New Note',
        parent: parentId,
      }),
    })
      .then(res => res.json())
      .then(newNote => {
        const addNoteToTree = (nodes, parentId, newNode) => {
          return nodes.map(node => {
            if (node.id === parentId) {
              return {
                ...node,
                children: [...(node.children || []), newNode],
              };
            }
            if (node.children) {
              return {
                ...node,
                children: addNoteToTree(node.children, parentId, newNode),
              };
            }
            return node;
          });
        };
        setNotes(prevNotes => addNoteToTree(prevNotes, parentId, newNote));
        setExpandedNodes(prev => ({
          ...prev,
          [parentId]: true,
        }));
      });
  };

  const handleDeleteNote = (noteId) => {
    fetch('/api/notes', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user: 'user1', id: noteId }),
    })
      .then(() => {
        const removeNoteFromTree = (nodes, id) => {
          return nodes
            .filter(node => node.id !== id)
            .map(node => {
              if (node.children) {
                return {
                  ...node,
                  children: removeNoteFromTree(node.children, id),
                };
              }
              return node;
            });
        };
        setNotes(prevNotes => removeNoteFromTree(prevNotes, noteId));
        if (selectedNote?.id === noteId) {
          setSelectedNote(null);
          setNoteContent('');
        }
      });
  };

  const handleRenameNote = (noteId, newName) => {
    fetch('/api/notes', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user: 'user1', id: noteId, newName }),
    })
      .then(() => {
        const renameNoteInTree = (nodes, id, newName) => {
          return nodes.map(node => {
            if (node.id === id) {
              return { ...node, name: newName };
            }
            if (node.children) {
              return {
                ...node,
                children: renameNoteInTree(node.children, id, newName),
              };
            }
            return node;
          });
        };
        setNotes(prevNotes => renameNoteInTree(prevNotes, noteId, newName));
      });
  };

  return (
    <div className="flex h-screen bg-gray-800 text-white" data-color-mode="dark">
      {/* 左侧笔记树 */}
      <div className="w-1/4 bg-gray-900 p-4 overflow-auto">
        <h2 className="text-lg font-bold mb-4">Notes</h2>
        <input
          type="text"
          placeholder="Search notes..."
          className="w-full p-2 mb-4 bg-gray-800 rounded"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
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
        {/* 工具栏 */}
        <div className="flex justify-between items-center p-4 bg-gray-800 border-b border-gray-700">
          <div>
            <h2 className="text-lg font-bold">
              {selectedNote ? selectedNote.name : 'Editor'}
            </h2>
            {selectedNote && (
              <div className="text-sm text-gray-400 mt-1">
                <span>Created: {new Date(selectedNote.createdAt).toLocaleString()}</span>
                <span className="ml-4">Updated: {new Date(selectedNote.updatedAt).toLocaleString()}</span>
              </div>
            )}
          </div>
          <div>
            <button
              onClick={() => handleNewNote(null)}
              className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mr-2"
            >
              New Note
            </button>
            <button
              onClick={handleSave}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Save
            </button>
          </div>
        </div>

        {/* 编辑器 */}
        <div className="flex-grow p-4">
          {selectedNote ? (
            <MDEditor
              value={noteContent}
              onChange={setNoteContent}
              height="100%"
              preview="live"
              toolbar={[
                'bold', 'italic', 'strikethrough', 'hr',
                'title', 'list', 'quote', 'code', 'link', 'image',
                'table', 'save',
              ]}
            />
          ) : (
            <div className="text-gray-500 text-center mt-20">
              Select a note to edit or create a new note.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
