import { db } from '../config/db.js';

export const getUsers = (req, res) => {
  try {
    const safeUsers = db.users.map(({ password, ...u }) => u);
    res.status(200).json({ success: true, count: safeUsers.length, data: safeUsers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateUser = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.users.findIndex(u => u._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'User not found' });

    db.users[index] = { ...db.users[index], ...req.body };
    db.save();

    const { password, ...safeUser } = db.users[index];
    res.status(200).json({ success: true, message: 'User updated', data: safeUser });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteUser = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.users.findIndex(u => u._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'User not found' });
    db.users.splice(index, 1);
    db.save();
    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
