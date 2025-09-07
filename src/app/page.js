"use client";

import { useState, useEffect } from 'react';
import MDEditor from '@uiw/react-md-editor';

function NoteTree({ notes, onNoteClick, selectedNote, onNewNote, onDeleteNote, onRenameNote }) {
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [newName, setNewName] = useState('');

  const handleRename = (note) => {
    setEditingNoteId(note.id);
    setNewName(note.name);
  };

  const handleRenameSubmit = (noteId) => {
    onRenameNote(noteId, newName);
    setEditingNoteId(null);
  };

  return (
    <ul className="pl-4">
      {notes.map(note => (
        <li key={note.id}>
          <div className={`flex justify-between items-center cursor-pointer p-2 rounded ${selectedNote?.id === note.id ? 'bg-gray-700' : ''}`}>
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
              <span onClick={() => onNoteClick(note)} onDoubleClick={() => handleRename(note)} className="flex-grow">{note.name}</span>
            )}
            <div>
              <button onClick={() => onNewNote(note.id)} className="text-green-500 hover:text-green-700 mr-2">+</button>
              <button onClick={() => onDeleteNote(note.id)} className="text-red-500 hover:text-red-700">x</button>
            </div>
          </div>
          {note.children && <NoteTree notes={note.children} onNoteClick={onNoteClick} selectedNote={selectedNote} onNewNote={onNewNote} onDeleteNote={onDeleteNote} onRenameNote={onRenameNote} />}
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

  useEffect(() => {
    fetch('/api/notes?user=user1')
      .then(res => res.json())
      .then(data => {
        setNotes(data);
      });
  }, []);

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
      body: JSON.stringify({ user: 'user1', id: selectedNote.id, content: noteContent }),
    });
  };

  const handleNewNote = (parentId) => {
    fetch('/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user: 'user1', content: '# New Note', parent: parentId }),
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
        return nodes.filter(node => node.id !== id).map(node => {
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
      {/* Left Sidebar for Note Tree */}
      <div className="w-1/4 bg-gray-900 p-4 overflow-auto">
        <h2 className="text-lg font-bold mb-4">Notes</h2>
        <input
          type="text"
          placeholder="Search notes..."
          className="w-full p-2 mb-4 bg-gray-800 rounded"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <NoteTree notes={notes} onNoteClick={handleNoteClick} selectedNote={selectedNote} onNewNote={handleNewNote} onDeleteNote={handleDeleteNote} onRenameNote={handleRenameNote} />
      </div>

      {/* Main Content Area */}
      <div className="w-3/4 flex flex-col">
        {/* Toolbar */}
        <div className="flex justify-between items-center p-4 bg-gray-800 border-b border-gray-700">
          <h2 className="text-lg font-bold">{selectedNote ? selectedNote.name : 'Editor'}</h2>
          <div>
            <button onClick={() => handleNewNote(null)} className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mr-2">
              New Note
            </button>
            <button onClick={handleSave} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
              Save
            </button>
          </div>
        </div>

        {/* Editor */}
        <div className="flex-grow p-4">
          <MDEditor
            value={noteContent}
            onChange={(value) => setNoteContent(value || '')}
            height="100%"
            preview="live"
          />
        </div>
      </div>
    </div>
  );
}
