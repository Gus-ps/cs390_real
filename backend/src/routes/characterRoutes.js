const express = require('express');
const auth = require('../middleware/auth');
const {
  createCharacter,
  listCharacters,
  getCharacter,
  updateCharacter,
  deleteCharacter,
  chatWithDungeonMaster
} = require('../controllers/characterController');

const router = express.Router();

router.get('/', listCharacters);
router.get('/:id', getCharacter);
router.post('/', auth, createCharacter);
router.post('/:id/chat', auth, chatWithDungeonMaster);
router.put('/:id', auth, updateCharacter);
router.delete('/:id', auth, deleteCharacter);

module.exports = router;
