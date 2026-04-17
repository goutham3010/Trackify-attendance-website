const mongoose = require('mongoose');

const recordSchema = new mongoose.Schema({
    date: { type: String, required: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['present', 'absent'], required: true }
});

module.exports = mongoose.model('AttendanceRecord', recordSchema);
