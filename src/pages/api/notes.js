import getDbConnection from '../../lib/db';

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
  try {
    const { user } = req.query;
    const db = await getDbConnection();

    // 获取用户ID
    const users = await db.get('SELECT id FROM users WHERE username = ?', [user]);
    if (!users) {
      return res.status(404).json({ message: 'User not found' });
    }
    const userId = users.id;

    // 获取所有笔记
    const notes = await db.all(
      'SELECT id, name, content, parent_id, created_at, updated_at FROM notes WHERE user_id = ?',
      [userId]
    );

    // 构建树形结构
    const notesMap = {};
    const rootNotes = [];

    // 首先将所有笔记放入映射中
    notes.forEach(note => {
      notesMap[note.id] = {
        ...note,
        id: note.id.toString(),
        children: [],
        createdAt: note.created_at,
        updatedAt: note.updated_at
      };
    });

    // 然后构建树形结构
    notes.forEach(note => {
      if (note.parent_id) {
        // 如果有父节点，添加到父节点的children中
        if (notesMap[note.parent_id]) {
          notesMap[note.parent_id].children.push(notesMap[note.id]);
        }
      } else {
        // 如果没有父节点，则为根节点
        rootNotes.push(notesMap[note.id]);
      }
    });

    // 递归设置深度
    function setDepth(notes, depth = 0) {
      notes.forEach(note => {
        note.depth = depth;
        if (note.children && note.children.length > 0) {
          setDepth(note.children, depth + 1);
        }
      });
    }

    setDepth(rootNotes);

    // 确保返回的是数组，即使是空数组
    res.status(200).json(Array.isArray(rootNotes) ? rootNotes : []);
  } catch (error) {
    console.error('Error getting notes:', error);
    res.status(500).json({ message: 'Error getting notes', error: error.message });
  }
}

async function createNote(req, res) {
  try {
    const { user, content, parent } = req.body;
    const db = await getDbConnection();

    // 获取用户ID
    const users = await db.get('SELECT id FROM users WHERE username = ?', [user]);
    if (!users) {
      return res.status(404).json({ message: 'User not found' });
    }
    const userId = users.id;

    // 生成笔记名称（从内容中提取标题或使用默认名称）
    let name = 'New Note';
    if (content) {
      const titleMatch = content.match(/^#\s+(.+)$/m);
      if (titleMatch && titleMatch[1]) {
        name = titleMatch[1].trim();
      }
    }

    // 插入新笔记
    const result = await db.run(
      'INSERT INTO notes (name, content, user_id, parent_id) VALUES (?, ?, ?, ?)',
      [name, content, userId, parent || null]
    );

    const newNoteId = result.lastID;

    // 获取新创建的笔记
    const note = await db.get(
      'SELECT id, name, content, created_at, updated_at FROM notes WHERE id = ?',
      [newNoteId]
    );

    if (!note) {
      return res.status(500).json({ message: 'Error creating note' });
    }

    res.status(201).json({
      id: note.id.toString(),
      name: note.name,
      content: note.content,
      createdAt: note.created_at,
      updatedAt: note.updated_at,
      children: [],
      depth: parent ? 1 : 0
    });
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({ message: 'Error creating note', error: error.message });
  }
}

async function updateNote(req, res) {
  try {
    const { user, id, content } = req.body;
    const db = await getDbConnection();

    // 获取用户ID
    const users = await db.get('SELECT id FROM users WHERE username = ?', [user]);
    if (!users) {
      return res.status(404).json({ message: 'User not found' });
    }
    const userId = users.id;

    // 更新笔记内容
    const result = await db.run(
      'UPDATE notes SET content = ? WHERE id = ? AND user_id = ?',
      [content, id, userId]
    );

    if (result.changes === 0) {
      return res.status(404).json({ message: 'Note not found or not owned by user' });
    }

    res.status(200).json({ id, content });
  } catch (error) {
    console.error('Error updating note:', error);
    res.status(500).json({ message: 'Error updating note', error: error.message });
  }
}

async function deleteNote(req, res) {
  try {
    const { user, id } = req.body;
    const db = await getDbConnection();

    // 获取用户ID
    const users = await db.get('SELECT id FROM users WHERE username = ?', [user]);
    if (!users) {
      return res.status(404).json({ message: 'User not found' });
    }
    const userId = users.id;

    // 删除笔记（级联删除会自动删除子笔记）
    const result = await db.run(
      'DELETE FROM notes WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (result.changes === 0) {
      return res.status(404).json({ message: 'Note not found or not owned by user' });
    }

    res.status(200).json({ id });
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({ message: 'Error deleting note', error: error.message });
  }
}

async function renameNote(req, res) {
  try {
    const { user, id, newName } = req.body;
    const db = await getDbConnection();

    // 获取用户ID
    const users = await db.get('SELECT id FROM users WHERE username = ?', [user]);
    if (!users) {
      return res.status(404).json({ message: 'User not found' });
    }
    const userId = users.id;

    // 重命名笔记
    const result = await db.run(
      'UPDATE notes SET name = ? WHERE id = ? AND user_id = ?',
      [newName, id, userId]
    );

    if (result.changes === 0) {
      return res.status(404).json({ message: 'Note not found or not owned by user' });
    }

    res.status(200).json({ id, newName });
  } catch (error) {
    console.error('Error renaming note:', error);
    res.status(500).json({ message: 'Error renaming note', error: error.message });
  }
}
