import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import dynamic from 'next/dynamic';
import 'react-quill/dist/quill.snow.css';

// Dynamically import ReactQuill with no SSR (server-side rendering)
const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
  loading: () => <p>Loading editor...</p>,
});

export default function Note() {
  const router = useRouter();
  const { id } = router.query;
  const [note, setNote] = useState(null);
  const [content, setContent] = useState('');

  useEffect(() => {
    if (id) {
      fetch(`/api/notes?user=user1&id=${id}`)
        .then((response) => response.json())
        .then((data) => {
          setNote(data);
          setContent(data.content);
        });
    }
  }, [id]);

  const handleSave = () => {
    fetch(`/api/notes`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user: 'user1', id, content }),
    }).then(() => {
      router.push('/dashboard');
    });
  };

  const handleDelete = () => {
    fetch(`/api/notes`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user: 'user1', id }),
    }).then(() => {
      router.push('/dashboard');
    });
  };

  if (!note) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Edit Note</h1>
      <div className="mb-4">
        <div className="block md:hidden">
          <ReactQuill
            value={content}
            onChange={setContent}
            className="border p-2 w-full mb-2"
            placeholder="Edit note content"
          />
        </div>
        <div className="hidden md:block">
          <div className="flex">
            <div className="w-1/2 pr-2">
              <ReactQuill
                value={content}
                onChange={setContent}
                className="border p-2 w-full mb-2"
                placeholder="Edit note content"
              />
            </div>
            <div className="w-1/2 pl-2">
              <div className="border p-2 w-full">
                <ReactMarkdown>{content}</ReactMarkdown>
              </div>
            </div>
          </div>
        </div>
      </div>
      <button
        onClick={handleSave}
        className="bg-green-500 text-white p-2 mt-2 mr-2"
      >
        Save
      </button>
      <button
        onClick={handleDelete}
        className="bg-red-500 text-white p-2 mt-2"
      >
        Delete
      </button>
      <Link href="/dashboard" className="bg-blue-500 text-white p-2 mt-4 inline-block">
        Back to Dashboard
      </Link>
    </div>
  );
}
