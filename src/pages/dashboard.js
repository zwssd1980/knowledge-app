import { useState, useEffect } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import { Index } from 'flexsearch';
import jsPDF from 'jspdf';
import MarkdownIt from 'markdown-it';

export default function Dashboard() {
const [notes, setNotes] = useState([]);
const [searchTerm, setSearchTerm] = useState('');
const [category, setCategory] = useState('');
const [tags, setTags] = useState('');
const [index, setIndex] = useState(null);

useEffect(() => {
  const cachedNotes = localStorage.getItem('notes');
  if (cachedNotes) {
    const data = JSON.parse(cachedNotes);
    setNotes(data);
    const idx = new Index();
    data.forEach(note => idx.add(note.id, note.content));
    setIndex(idx);
  } else {
    fetch('/api/notes?user=user1')
      .then(response => response.json())
      .then(data => {
        setNotes(data);
        const idx = new Index();
        data.forEach(note => idx.add(note.id, note.content));
        setIndex(idx);
        localStorage.setItem('notes', JSON.stringify(data));
      });
  }
}, []);

const filteredNotes = searchTerm
  ? index.search(searchTerm).map(id => notes.find(note => note.id === id))
  : notes.filter(note =>
      (category === '' || note.category === category) &&
      (tags === '' || note.tags.includes(tags))
    );

const handleDelete = (id) => {
  fetch(`/api/notes`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ user: 'user1', id }),
  }).then(() => {
    setNotes(notes.filter(note => note.id !== id));
  });
};

const exportAsPDF = (note) => {
  const doc = new jsPDF();
  doc.text(note.content, 10, 10);
  doc.save(`${note.id}.pdf`);
};

const exportAsMarkdown = (note) => {
  const blob = new Blob([note.content], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${note.id}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

  return (
<div>
  <div className="flex h-screen">
    <div className="hidden md:block w-1/4 bg-gray-200 p-4">
      <h2 className="text-xl font-bold mb-4">Sidebar</h2>
      <ul>
        <li className="mb-2"><a href="#" className="text-blue-500">Home</a></li>
        <li className="mb-2"><a href="#" className="text-blue-500">Profile</a></li>
        <li className="mb-2"><a href="#" className="text-blue-500">Settings</a></li>
      </ul>
    </div>
    <div className="w-full md:w-3/4 p-4">
      <h1 className="text-2xl font-bold mb-4">Notes Dashboard</h1>
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search notes..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="border p-2 w-full mb-2"
        />
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="border p-2 w-full mb-2"
        >
          <option value="">All Categories</option>
          {/* Add category options here */}
        </select>
        <input
          type="text"
          placeholder="Filter by tags..."
          value={tags}
          onChange={e => setTags(e.target.value)}
          className="border p-2 w-full"
        />
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filteredNotes.map(note => (
          <li key={note.id} className="border p-4">
            <Link href={`/note/${note.id}`}>
              <a><ReactMarkdown>{note.content}</ReactMarkdown></a>
            </Link>
<div className="flex space-x-2 mt-2">
  <button
    onClick={() => handleDelete(note.id)}
    className="bg-red-500 text-white p-2"
  >
    Delete
  </button>
  <button
    onClick={() => exportAsPDF(note)}
    className="bg-green-500 text-white p-2"
  >
    Export as PDF
  </button>
  <button
    onClick={() => exportAsMarkdown(note)}
    className="bg-blue-500 text-white p-2"
  >
    Export as Markdown
  </button>
</div>
          </li>
        ))}
      </ul>
      <Link href="/note/new">
        <a className="bg-blue-500 text-white p-2 mt-4 inline-block">Create New Note</a>
      </Link>
    </div>
  </div>
  <div className="fixed bottom-0 w-full bg-gray-200 p-4 md:hidden">
    <ul className="flex justify-around">
      <li><a href="#" className="text-blue-500">Home</a></li>
      <li><a href="#" className="text-blue-500">Profile</a></li>
      <li><a href="#" className="text-blue-500">Settings</a></li>
    </ul>
  </div>
</div>
  );
}
