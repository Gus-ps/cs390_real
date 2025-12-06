const Character = require('../models/Character');
const { generateStoryTurn } = require('../services/geminiService');

const validatePayload = (payload) => {
  const required = ['name', 'className', 'race', 'campaignTopic'];
  const missing = required.filter((key) => !payload[key] || !String(payload[key]).trim());
  if (missing.length) {
    const err = new Error(`Missing fields: ${missing.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }
};

const createCharacter = async (req, res, next) => {
  try {
    validatePayload(req.body);
    const character = await Character.create({
      name: req.body.name.trim(),
      className: req.body.className.trim(),
      race: req.body.race.trim(),
      campaignTopic: req.body.campaignTopic.trim(),
      backstory: req.body.backstory?.trim() || '',
      owner: req.user.id
    });
    res.status(201).json({ character });
  } catch (err) {
    next(err);
  }
};

const listCharacters = async (_req, res, next) => {
  try {
    const characters = await Character.find().sort({ createdAt: -1 });
    res.json({ characters });
  } catch (err) {
    next(err);
  }
};

const getCharacter = async (req, res, next) => {
  try {
    const character = await Character.findById(req.params.id);
    if (!character) {
      return res.status(404).json({ message: 'Character not found' });
    }
    res.json({ character });
  } catch (err) {
    next(err);
  }
};

const ensureOwner = (character, userId) => {
  if (!character.owner.equals(userId)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }
};

const updateCharacter = async (req, res, next) => {
  try {
    const character = await Character.findById(req.params.id);
    if (!character) {
      return res.status(404).json({ message: 'Character not found' });
    }
    ensureOwner(character, req.user.id);

    const updates = ['name', 'className', 'race', 'campaignTopic', 'backstory'];
    updates.forEach((field) => {
      if (req.body[field] !== undefined) {
        character[field] = req.body[field];
      }
    });
    validatePayload(character);
    await character.save();
    res.json({ character });
  } catch (err) {
    next(err);
  }
};

const deleteCharacter = async (req, res, next) => {
  try {
    const character = await Character.findById(req.params.id);
    if (!character) {
      return res.status(404).json({ message: 'Character not found' });
    }
    ensureOwner(character, req.user.id);
    await character.deleteOne();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

const chatWithDungeonMaster = async (req, res, next) => {
  try {
    const { message, history = [] } = req.body;
    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const character = await Character.findById(req.params.id);
    if (!character) {
      return res.status(404).json({ message: 'Character not found' });
    }
    ensureOwner(character, req.user.id);

    const aiTurn = await generateStoryTurn(character, message, history);
    res.json({ character, ai: aiTurn });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createCharacter,
  listCharacters,
  getCharacter,
  updateCharacter,
  deleteCharacter,
  chatWithDungeonMaster
};
