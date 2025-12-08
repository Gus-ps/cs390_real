const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'dm'],
    required: true
  },
  text: {
    type: String,
    required: true
  },
  narration: {
    type: String,
    default: ''
  },
  options: [{
    label: String,
    action: String
  }]
}, { _id: false, timestamps: true });

const chatSchema = new mongoose.Schema(
  {
    character: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Character',
      required: true,
      index: true
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    messages: [messageSchema]
  },
  { timestamps: true }
);

// Compound index for efficient queries
chatSchema.index({ character: 1, owner: 1 });

module.exports = mongoose.model('Chat', chatSchema);
