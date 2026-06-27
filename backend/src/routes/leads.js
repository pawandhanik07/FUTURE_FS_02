const express = require('express');
const { getLeads, getStats, createLead, updateLead, deleteLead, addNote, deleteNote } = require('../controllers/leadController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.use(protect);

router.get('/stats', getStats);
router.get('/', getLeads);
router.post('/', createLead);
router.put('/:id', updateLead);
router.delete('/:id', deleteLead);
router.post('/:id/notes', addNote);
router.delete('/:id/notes/:noteId', deleteNote);

module.exports = router;
