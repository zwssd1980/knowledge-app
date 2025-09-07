import fs from 'fs/promises';
import path from 'path';

const dataDir = path.join(process.cwd(), 'src/data');

export default async function handler(req, res) {
  const { method } = req;

  switch (method) {
    case 'GET':
      return getNotes(req, res);
    case 'POST':
      return createNote(req, res);
    case 'PUT':
      return updateNote(req, res);
    case 'DELETE':
      return deleteNote(req, res);
    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}

async function getNotes(req, res) {
  const userDir = path.join(dataDir, req.query.user);
const files = await fs.readdir(userDir);
const notes = await Promise.all(files.map(async file => {
  const content = await fs.readFile(path.join(userDir, file), 'utf8');
  return { id: file.replace('.md', ''), content };
}));
  res.status(200).json(notes);
}

async function createNote(req, res) {
  const { user, content } = req.body;
  const userDir = path.join(dataDir, user);
  const id = Date.now().toString();
  const filePath = path.join(userDir, `${id}.md`);
  await fs.writeFile(filePath, content);
  res.status(201).json({ id, content });
}

async function updateNote(req, res) {
  const { user, id, content } = req.body;
  const filePath = path.join(dataDir, user, `${id}.md`);
  await fs.writeFile(filePath, content);
  res.status(200).json({ id, content });
}

async function deleteNote(req, res) {
  const { user, id } = req.body;
  const filePath = path.join(dataDir, user, `${id}.md`);
  await fs.unlink(filePath);
  res.status(200).json({ id });
}
