const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
    name: { type: String, required: true },
    target: { type: Number, required: true, default: 75 }
});

module.exports = mongoose.model('Subject', subjectSchema);
