import mongoose from 'mongoose'

const commentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
  comment: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
}, { timestamps: true })

export default mongoose.model('Comment', commentSchema)
