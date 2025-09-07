import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';

export default function NewNote() {
  const router = useRouter();
  const [content, setContent] = useState('');

  const handleSave = () => {
    fetch('/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user: 'user1', content }),
    }).then(() => {
      router.push('/dashboard');
    });
  };

  return (
    <div>
      <h1>Create New Note</h1>
<textarea
  value={content}
  onChange={e => setContent(e.target.value)}
  placeholder="Enter note content"
  className="border p-2 w-full mb-2"
/>
<ReactMarkdown>{content}</ReactMarkdown>
      <button onClick={handleSave}>Save</button>
      <Link href="/dashboard" className="bg-blue-500 text-white p-2 mt-4 inline-block">
        Back to Dashboard
      </Link>
    </div>
  );
}
