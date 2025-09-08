"use client";
import { useState, useEffect, useRef } from 'react';
import MDEditor from '@uiw/react-md-editor';
import getDbConnection from '../../lib/db';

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

  // 确保notes是数组
  const safeNotes = Array.isArray(notes) ? notes : [];

  const filteredNotes = safeNotes.filter(note => {
    if (!searchTerm) return true;
    return note.name.includes(searchTerm) ||
           (note.children && note.children.length > 0 && note.children.some(child => child.name.includes(searchTerm)));
  });

  return (
    <ul className="note-tree">
      {filteredNotes.map(note => (
        <li key={note.id}>
          <div
            className={`note-item flex justify-between items-center cursor-pointer ${selectedNote?.id === note.id ? 'selected' : ''}`}
            style={{ paddingLeft: `${note.depth * 15 + 8}px` }}
          >
            {note.children && note.children.length > 0 && (
              <button onClick={() => toggleExpand(note.id)} className="mr-2 text-gray-500 hover:text-gray-700">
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
                <span className="text-lg">+</span>
              </button>
              <button
                onClick={() => onDeleteNote(note.id)}
                className="btn-icon text-red-500 hover:text-red-700"
                title="删除笔记"
              >
                <span className="text-lg">×</span>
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

  // 移除初始化展开根节点的useEffect，因为已经在获取笔记时处理
  useEffect(() => {
    async function fetchNotes() {
      try {
        const db = await getDbConnection();
        const data = await db.all('SELECT id, name, content, parent_id, created_at, updated_at FROM notes WHERE user_id = (SELECT id FROM users WHERE username = ?)', ['user1']);

        // 确保data是数组
        const safeData = Array.isArray(data) ? data : [];
        setNotes(safeData);

        // 初始化展开所有节点
        const initialExpanded = {};
        const expandAllNodes = (nodes) => {
          if (!Array.isArray(nodes)) return;

          nodes.forEach(node => {
            if (node && node.id && node.children && node.children.length > 0) {
              initialExpanded[node.id] = true;
              expandAllNodes(node.children);
            }
          });
        };

        expandAllNodes(safeData);
        setExpandedNodes(initialExpanded);
      } catch (error) {
        console.error('Error fetching notes:', error);
        setNotes([]);
      }
    }

    fetchNotes();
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
    setSelectedNote(note);
    setNoteContent(note.content || '');
  };

  const handleSave = async () => {
    if (!selectedNote) return;
    try {
      const db = await getDbConnection();
      await db.run('UPDATE notes SET content = ? WHERE id = ? AND user_id = (SELECT id FROM users WHERE username = ?)', [noteContent, selectedNote.id, 'user1']);
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  const handleNewNote = async (parentId) => {
    try {
      const db = await getDbConnection();
      const result = await db.run('INSERT INTO notes (name, content, user_id, parent_id) VALUES (?, ?, (SELECT id FROM users WHERE username = ?), ?)', ['New Note', '# New Note', 'user1', parentId || null]);
      const newNoteId = result.lastID;

      const newNote = await db.get('SELECT id, name, content, created_at, updated_at FROM notes WHERE id = ?', [newNoteId]);

      // 确保newNote有正确的格式
      const formattedNote = {
        ...newNote,
        id: newNote.id.toString(),
        children: [],
      };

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
      setNotes(prevNotes => addNoteToTree(prevNotes, parentId, formattedNote));
      setExpandedNodes(prev => ({
        ...prev,
        [parentId]: true,
      }));
    } catch (error) {
      console.error('Error creating new note:', error);
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      const db = await getDbConnection();
      await db.run('DELETE FROM notes WHERE id = ? AND user_id = (SELECT id FROM users WHERE username = ?)', [noteId, 'user1']);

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
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const handleRenameNote = async (noteId, newName) => {
    try {
      const db = await getDbConnection();
      await db.run('UPDATE notes SET name = ? WHERE id = ? AND user_id = (SELECT id FROM users WHERE username = ?)', [newName, noteId, 'user1']);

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
    } catch (error) {
      console.error('Error renaming note:', error);
    }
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
          <svg className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="mb-4 flex justify-between items-center">
          <span className="text-sm text-gray-600">全部笔记</span>
          <button
            onClick={() => handleNewNote(null)}
            className="btn btn-success text-sm"
            title="创建新笔记"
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
        {/* 工具栏 */}
        <div className="editor-toolbar flex justify-between items-center p-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {selectedNote ? selectedNote.name : '编辑器'}
            </h2>
            {selectedNote && (
              <div className="text-sm text-gray-500 mt-1">
                <span>创建时间: {new Date(selectedNote.createdAt).toLocaleString()}</span>
                <span className="ml-4">更新时间: {new Date(selectedNote.updatedAt).toLocaleString()}</span>
              </div>
            )}
          </div>
          <div>
            <button
              onClick={handleSave}
              className="btn btn-primary"
            >
              保存
            </button>
          </div>
        </div>

        {/* 编辑器 */}
        <div className="flex-grow p-4 editor-container">
          {selectedNote ? (
            <MDEditor
              value={noteContent}
              onChange={setNoteContent}
              height="100%"
              preview="live"
              data-color-mode="light"
              className="border-0 shadow-none"
              toolbar={[
                'bold', 'italic', 'strikethrough', 'hr',
                'title', 'list', 'quote', 'code', 'link', 'image',
                'table', 'save',
              ]}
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
