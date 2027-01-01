const { Schema, model } = require('mongoose');
const id = (ref) => ({ type: Schema.Types.ObjectId, ref, required: true });

module.exports = model('Message', new Schema({
    AdId: id('Advertisment'), From: id('User'), To: id('User'),
    Text: { type: String, required: true, trim: true, maxlength: 1000 },
}, { timestamps: true }));
