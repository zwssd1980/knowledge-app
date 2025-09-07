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
/>
<ReactMarkdown>{content}</ReactMarkdown>
      <button onClick={handleSave}>Save</button>
      <Link href="/dashboard">
        <a>Back to Dashboard</a>
      </Link>
    </div>
  );
}
