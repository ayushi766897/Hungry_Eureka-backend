import express from 'express';
import Contact from '../models/Contact.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();

// Validation helper
const validateContactData = (data) => {
  const { name, email, service, budget, message, deadline } = data;
  if (!name || !email || !service || !budget || !message || !deadline) {
    return { valid: false, error: 'All required fields must be filled (name, email, service, budget, message, deadline).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { valid: false, error: 'Invalid email format.' };
  }
  if (name.length < 2 || name.length > 100) {
    return { valid: false, error: 'Name must be between 2 and 100 characters.' };
  }
  if (message.length < 10 || message.length > 500) {
    return { valid: false, error: 'Message must be between 10 and 500 characters.' };
  }
  if (deadline.length < 1 || deadline.length > 100) {
    return { valid: false, error: 'Please provide a valid deadline (time limit).' };
  }
  return { valid: true };
};

// ensure upload directory exists
const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-\_]/g, '_');
    cb(null, `${unique}-${safeName}`);
  }
});

const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB limit

// POST /api/contact (accepts optional file upload under field name `file`)
router.post('/contact', upload.single('file'), async (req, res) => {
  try {
    // req.body will contain text fields (from multipart/form-data)
    const data = req.body || {};
    const validation = validateContactData(data);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const { name, email, service, budget, message, deadline, subject } = data;
    const filePath = req.file ? `/uploads/${req.file.filename}` : undefined;

    const contact = new Contact({ name, email, service, budget, message, deadline, subject, file: filePath });
    await contact.save();
    return res.status(201).json({ message: 'Contact saved successfully.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error.' });
  }
});

// GET /api/contacts
router.get('/contacts', async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    return res.json(contacts);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error.' });
  }
});

// DELETE /api/contacts/:id
router.delete('/contacts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid contact ID.' });
    }
    const result = await Contact.findByIdAndDelete(id);
    if (!result) {
      return res.status(404).json({ error: 'Contact not found.' });
    }
    return res.json({ message: 'Contact deleted.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error.' });
  }
});

export default router;
