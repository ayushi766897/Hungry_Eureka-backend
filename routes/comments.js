import express from 'express'
import { body, validationResult } from 'express-validator'
import Comment from '../models/Comment.js'

const router = express.Router()

// POST /api/comments
router.post('/',
  body('name').isLength({ min: 1, max: 100 }).trim().withMessage('Name is required'),
  body('comment').isLength({ min: 1, max: 1000 }).trim().withMessage('Comment is required'),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg })
    try {
      const { name, comment } = req.body
      const c = new Comment({ name, comment })
      await c.save()
      return res.status(201).json(c)
    } catch (err) {
      console.error('Comments POST error', err)
      return res.status(500).json({ error: 'Server error' })
    }
  }
)

// GET /api/comments
router.get('/', async (req, res) => {
  try {
    const comments = await Comment.find().sort({ createdAt: -1 })
    return res.json(comments)
  } catch (err) {
    console.error('Comments GET error', err)
    return res.status(500).json({ error: 'Server error' })
  }
})

// DELETE /api/comments/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    if (!id.match(/^[0-9a-fA-F]{24}$/)) return res.status(400).json({ error: 'Invalid id' })
    const doc = await Comment.findByIdAndDelete(id)
    if (!doc) return res.status(404).json({ error: 'Comment not found' })
    return res.json({ message: 'Comment deleted' })
  } catch (err) {
    console.error('Comments DELETE error', err)
    return res.status(500).json({ error: 'Server error' })
  }
})

export default router
