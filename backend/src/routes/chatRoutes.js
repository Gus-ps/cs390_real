const express = require('express');
const auth = require('../middleware/auth');
const {
  getOrCreateChat,
  getChatHistory,
  sendMessage,
  clearChatHistory
} = require('../controllers/chatController');

const router = express.Router();

// All chat routes require authentication
router.use(auth);

// Get chat for a character (creates if doesn't exist)
router.get('/character/:characterId', getOrCreateChat);

// Get chat history for a character
router.get('/character/:characterId/history', getChatHistory);

// Send a message to the DM
router.post('/character/:characterId/message', sendMessage);

// Clear chat history
router.delete('/character/:characterId/history', clearChatHistory);

module.exports = router;
