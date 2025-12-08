const Chat = require('../models/Chat');
const Character = require('../models/Character');
const { generateStoryTurn } = require('../services/geminiService');

const ensureOwner = (resource, userId) => {
  if (!resource.owner.equals(userId)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }
};

// Get or create chat for a character
const getOrCreateChat = async (req, res, next) => {
  try {
    const character = await Character.findById(req.params.characterId);
    if (!character) {
      return res.status(404).json({ message: 'Character not found' });
    }
    ensureOwner(character, req.user.id);

    let chat = await Chat.findOne({ 
      character: character._id, 
      owner: req.user.id 
    });

    if (!chat) {
      chat = await Chat.create({
        character: character._id,
        owner: req.user.id,
        messages: []
      });
    }

    res.json({ chat });
  } catch (err) {
    next(err);
  }
};

// Get chat history for a character
const getChatHistory = async (req, res, next) => {
  try {
    const character = await Character.findById(req.params.characterId);
    if (!character) {
      return res.status(404).json({ message: 'Character not found' });
    }
    ensureOwner(character, req.user.id);

    const chat = await Chat.findOne({ 
      character: character._id, 
      owner: req.user.id 
    });

    res.json({ 
      messages: chat?.messages || [],
      chatId: chat?._id || null
    });
  } catch (err) {
    next(err);
  }
};

// Send message and get AI response (with persistence)
const sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const character = await Character.findById(req.params.characterId);
    if (!character) {
      return res.status(404).json({ message: 'Character not found' });
    }
    ensureOwner(character, req.user.id);

    // Get or create chat
    let chat = await Chat.findOne({ 
      character: character._id, 
      owner: req.user.id 
    });

    if (!chat) {
      chat = await Chat.create({
        character: character._id,
        owner: req.user.id,
        messages: []
      });
    }

    // Convert stored messages to history format for AI
    const history = chat.messages.map((msg) => ({
      role: msg.role === 'user' ? 'user' : 'dm',
      message: msg.narration ? `${msg.narration}\n${msg.text}` : msg.text
    }));

    // Generate AI response
    const aiTurn = await generateStoryTurn(character, message, history);

    // Create new messages
    const userMessage = {
      role: 'user',
      text: message.trim()
    };

    const dmMessage = {
      role: 'dm',
      text: aiTurn.reply,
      narration: aiTurn.narration || '',
      options: aiTurn.options || []
    };

    // Save messages to database
    chat.messages.push(userMessage, dmMessage);
    await chat.save();

    res.json({ 
      userMessage,
      dmMessage,
      ai: aiTurn 
    });
  } catch (err) {
    next(err);
  }
};

// Clear chat history for a character
const clearChatHistory = async (req, res, next) => {
  try {
    const character = await Character.findById(req.params.characterId);
    if (!character) {
      return res.status(404).json({ message: 'Character not found' });
    }
    ensureOwner(character, req.user.id);

    await Chat.findOneAndUpdate(
      { character: character._id, owner: req.user.id },
      { messages: [] }
    );

    res.json({ message: 'Chat history cleared' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getOrCreateChat,
  getChatHistory,
  sendMessage,
  clearChatHistory
};
