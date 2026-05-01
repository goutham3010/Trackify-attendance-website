const mongoose = require('mongoose');

const ResultSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    semester: {
        type: Number,
        required: true
    },
    subjects: [
        {
            name: { type: String, required: true },
            credits: { type: Number, default: 3 },
            gradePoint: { type: Number, required: true },
            gradeLetter: { type: String, required: true }
        }
    ]
}, { timestamps: true });

module.exports = mongoose.model('Result', ResultSchema);
