const router = require('express').Router();
const { isValidObjectId } = require('mongoose');
const Message = require('../Models/Message');
const { notify } = require('../socket');
const Ad = require('../Models/Advertisment');
const User = require('../Models/User');
const { authenticate } = require('../Middleware/authMiddleware');

router.use(authenticate);

// latest message of every conversation of the logged in user
router.get('/inbox', async (req, res) => {
    const me = String(req.user._id);
    const all = await Message.find({ $or: [{ From: me }, { To: me }] })
        .sort({ createdAt: -1 }).populate('From To', 'Name').populate('AdId', 'Name');
    const chats = new Map();
    for (const x of all) {
        if (!x.From || !x.To || !x.AdId) continue;
        const other = String(x.From._id) === me ? x.To : x.From;
        const key = `${x.AdId._id}/${other._id}`;
        if (!chats.has(key)) chats.set(key, { key, name: other.Name, ad: x.AdId.Name, text: x.Text });
    }
    res.json([...chats.values()]);
});

// one side of every chat must be the ad owner
async function check(req, res, next) {
    const { adId, userId } = req.params;
    const me = String(req.user._id);
    const ad = isValidObjectId(adId) && isValidObjectId(userId) && await Ad.findById(adId);
    const owner = ad && String(ad.OwnerId);
    if (!ad || me === userId || (owner !== me && owner !== userId))
        return res.status(403).json({ message: 'Chat not allowed' });
    req.ad = ad;
    next();
}

router.get('/:adId/:userId', check, async (req, res) => {
    const { adId, userId } = req.params;
    const me = req.user._id;
    const list = await Message.find({ AdId: adId, $or: [{ From: me, To: userId }, { From: userId, To: me }] })
        .sort({ createdAt: 1 });
    const other = await User.findById(userId).select('Name');
    res.json({ me, messages: list, name: other?.Name, ad: req.ad.Name });
});

router.post('/:adId/:userId', check, async (req, res) => {
    const text = String(req.body.text || '').trim();
    if (!text || text.length > 1000) return res.status(400).json({ message: 'Write 1 to 1000 characters' });
    const { adId, userId } = req.params;
    const message = await Message.create({ AdId: adId, From: req.user._id, To: userId, Text: text });
    notify(req.user._id, userId);
    res.status(201).json(message);
});

module.exports = router;
