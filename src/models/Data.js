const mongoose = require('mongoose')

const dataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['sales', 'marketing', 'finance', 'operations']
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  value: {
    type: Number,
    required: [true, 'Value is required']
  },
  date: {
    type: Date,
    required: [true, 'Date is required']
  },
  metadata: {
    source: String,
    region: String,
    tags: [String]
  }
}, {
  timestamps: true
})

// Index for better query performance
dataSchema.index({ userId: 1, category: 1, date: -1 })

module.exports = mongoose.model('Data', dataSchema)
