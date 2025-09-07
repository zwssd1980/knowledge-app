import fs from 'fs/promises';
import path from 'path';

const dataDir = path.join(process.cwd(), 'src/data');

async function findFileById(dir, id) {
  const dirents = await fs.readdir(dir, { withFileTypes: true });
  for (const dirent of dirents) {
    const res = path.resolve(dir, dirent.name);
    if (dirent.isDirectory()) {
      const found = await findFileById(res, id);
      if (found) {
        return found;
      }
    } else {
      if (dirent.name.replace('.md', '') === id) {
        return res;
      }
    }
  }
}

async function readNotesRecursive(dir) {
  const dirents = await fs.readdir(dir, { withFileTypes: true });
  const notes = await Promise.all(dirents.map(async (dirent) => {
    const res = path.resolve(dir, dirent.name);
    if (dirent.isDirectory()) {
      return {
        id: dirent.name,
        name: dirent.name,
        children: await readNotesRecursive(res),
      };
    } else {
      const content = await fs.readFile(res, 'utf8');
      return {
        id: dirent.name.replace('.md', ''),
        name: dirent.name.replace('.md', ''),
        content,
      };
    }
  }));
  return notes;
}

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
    case 'PATCH':
      return renameNote(req, res);
    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}

async function getNotes(req, res) {
  const userDir = path.join(dataDir, req.query.user);
  const notes = await readNotesRecursive(userDir);
  res.status(200).json(notes);
}

async function createNote(req, res) {
  const { user, content, parent } = req.body;
  const userDir = path.join(dataDir, user);
  const id = Date.now().toString();
  let parentDir = userDir;
  if (parent) {
    const foundPath = await findFileById(userDir, parent);
    if (foundPath) {
      parentDir = path.dirname(foundPath);
    }
  }
  
  const filePath = path.join(parentDir, `${id}.md`);
  await fs.writeFile(filePath, content);
  res.status(201).json({ id, content });
}

async function updateNote(req, res) {
  const { user, id, content } = req.body;
  const userDir = path.join(dataDir, user);
  const filePath = await findFileById(userDir, id);
  if (filePath) {
    await fs.writeFile(filePath, content);
    res.status(200).json({ id, content });
  } else {
    res.status(404).json({ message: 'Note not found' });
  }
}

async function deleteNote(req, res) {
  const { user, id } = req.body;
  const userDir = path.join(dataDir, user);
  const filePath = await findFileById(userDir, id);
  if (filePath) {
    await fs.unlink(filePath);
    res.status(200).json({ id });
  } else {
    res.status(404).json({ message: 'Note not found' });
  }
}

async function renameNote(req, res) {
  const { user, id, newName } = req.body;
  const userDir = path.join(dataDir, user);
  const filePath = await findFileById(userDir, id);
  if (filePath) {
    const newPath = path.join(path.dirname(filePath), `${newName}.md`);
    await fs.rename(filePath, newPath);
    res.status(200).json({ id, newName });
  } else {
    res.status(404).json({ message: 'Note not found' });
  }
}
