require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const User = require('./models/User');
const Subject = require('./models/Subject');
const AttendanceRecord = require('./models/AttendanceRecord');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/attendance_app';

// Middleware
app.use(cors());
app.use(express.json());



// Connect to MongoDB
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(async () => {
        console.log('Connected to MongoDB');
        // Seed initial demo users if DB is empty
        const count = await User.countDocuments();
        if (count === 0) {
            console.log('Seeding initial data...');
            const f1 = new User({ name: 'Dr. Jane Smith', username: 'faculty', password: 'password', role: 'faculty' });
            const s1 = new User({ name: 'John Doe', username: 'student', password: 'password', role: 'student' });
            const s2 = new User({ name: 'Alice Walker', username: 'alice', password: 'password', role: 'student' });
            await User.insertMany([f1, s1, s2]);

            const sub1 = new Subject({ name: 'EAD', target: 75 });
            const sub2 = new Subject({ name: 'EEA', target: 75 });
            const sub3 = new Subject({ name: 'DBMS', target: 75 });
            const sub4 = new Subject({ name: 'PQT', target: 75 });
            const sub5 = new Subject({ name: 'PE-I', target: 75 });
            const sub6 = new Subject({ name: 'ES', target: 75 });
            await Subject.insertMany([sub1, sub2, sub3, sub4, sub5, sub6]);
            console.log('Seeding complete.');
        }
    })
    .catch(err => console.error('MongoDB connection error:', err));

// ==========================================
// API ROUTES
// ==========================================

// AUTH
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, username, password, role } = req.body;
        const exists = await User.findOne({ username: username.toLowerCase() });
        if (exists) return res.status(400).json({ error: 'Username already exists.' });
        
        const newUser = new User({ name, username: username.toLowerCase(), password, role });
        await newUser.save();
        res.status(201).json({ message: 'User registered successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Server error during registration.' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username: username.toLowerCase(), password });
        if (!user) return res.status(401).json({ error: 'Invalid username or password.' });
        
        // Exclude password from response for basic security
        const userWithoutPassword = { _id: user._id, name: user.name, username: user.username, role: user.role };
        res.json(userWithoutPassword);
    } catch (err) {
        res.status(500).json({ error: 'Server error during login.' });
    }
});

// USERS
app.get('/api/users/students', async (req, res) => {
    try {
        const students = await User.find({ role: 'student' }).select('-password');
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch students.' });
    }
});

// SUBJECTS
app.get('/api/subjects', async (req, res) => {
    try {
        const subjects = await Subject.find();
        res.json(subjects);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch subjects.' });
    }
});

app.post('/api/subjects', async (req, res) => {
    try {
        const { name, target } = req.body;
        const newSubject = new Subject({ name, target });
        await newSubject.save();
        res.status(201).json(newSubject);
    } catch (err) {
        res.status(500).json({ error: 'Failed to create subject.' });
    }
});

// ATTENDANCE RECORDS
app.post('/api/records', async (req, res) => {
    try {
        const { subjectId, date, records } = req.body;
        // records is expected to be an array of { studentId, status }
        
        // Remove existing records for this subject and date to overwrite
        await AttendanceRecord.deleteMany({ subjectId, date });
        
        const newRecords = records.map(r => ({
            date,
            subjectId,
            studentId: r.studentId,
            status: r.status
        }));
        
        await AttendanceRecord.insertMany(newRecords);
        res.status(201).json({ message: `Successfully saved ${newRecords.length} records.` });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save attendance records.' });
    }
});

app.get('/api/records', async (req, res) => {
    try {
        const { studentId, subjectId } = req.query;
        let query = {};
        if (studentId) query.studentId = studentId;
        if (subjectId) query.subjectId = subjectId;
        
        const records = await AttendanceRecord.find(query);
        res.json(records);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch records.' });
    }
});



app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
