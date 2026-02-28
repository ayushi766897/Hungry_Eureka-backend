import express from 'express';
import Contact from '../models/Contact.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get all requirements (protected)
// @route   GET /api/admin/requirements
// @access  Private/Admin
router.get('/requirements', protect, async (req, res) => {
  try {
    const requirements = await Contact.find().sort({ createdAt: -1 });
    res.json(requirements);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @desc    Delete a requirement (protected)
// @route   DELETE /api/admin/requirements/:id
// @access  Private/Admin
router.delete('/requirements/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate ObjectId format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid requirement ID' });
    }

    const requirement = await Contact.findByIdAndDelete(id);
    
    if (!requirement) {
      return res.status(404).json({ error: 'Requirement not found' });
    }

    res.json({ message: 'Requirement deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;