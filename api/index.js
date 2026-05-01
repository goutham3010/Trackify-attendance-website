require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const User = require('./models/User');
const Subject = require('./models/Subject');
const AttendanceRecord = require('./models/AttendanceRecord');
const Result = require('./models/Result');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authMiddleware = require('./middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key_here';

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
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('password', salt);

            const f1 = new User({ name: 'Dr. Jane Smith', username: 'faculty', password: hashedPassword, role: 'faculty' });
            const s1 = new User({ name: 'John Doe', username: 'student', password: hashedPassword, role: 'student' });
            const s2 = new User({ name: 'Alice Walker', username: 'alice', password: hashedPassword, role: 'student' });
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
        
        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({ name, username: username.toLowerCase(), password: hashedPassword, role });
        await newUser.save();
        res.status(201).json({ message: 'User registered successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Server error during registration.' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username: username.toLowerCase() });
        if (!user) return res.status(401).json({ error: 'Invalid username or password.' });
        
        // Compare password (with fallback for legacy plain-text passwords)
        let isMatch = false;
        if (user.password && user.password.startsWith('$2')) {
            isMatch = await bcrypt.compare(password, user.password);
        } else {
            // Legacy plain-text password check
            if (user.password === password) {
                isMatch = true;
                // Auto-migrate to hashed password for future logins
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(password, salt);
                await user.save();
            }
        }
        
        if (!isMatch) return res.status(401).json({ error: 'Invalid username or password.' });

        // Sign JWT
        const payload = { userId: user._id, role: user.role };
        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });

        // Exclude password from response for basic security
        const userWithoutPassword = { _id: user._id, name: user.name, username: user.username, role: user.role };
        res.json({ user: userWithoutPassword, token });
    } catch (err) {
        res.status(500).json({ error: 'Server error during login.' });
    }
});

// USERS
app.get('/api/users/students', authMiddleware, async (req, res) => {
    try {
        const students = await User.find({ role: 'student' }).select('-password');
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch students.' });
    }
});

// SUBJECTS
app.get('/api/subjects', authMiddleware, async (req, res) => {
    try {
        const subjects = await Subject.find();
        res.json(subjects);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch subjects.' });
    }
});

app.post('/api/subjects', authMiddleware, async (req, res) => {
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
app.post('/api/records', authMiddleware, async (req, res) => {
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

app.get('/api/records', authMiddleware, async (req, res) => {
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

// ACADEMIC RESULTS
app.post('/api/results', authMiddleware, async (req, res) => {
    try {
        const { studentId, semester, subjects } = req.body;
        
        let result = await Result.findOne({ studentId, semester });
        if (result) {
            result.subjects = subjects;
            await result.save();
        } else {
            result = new Result({ studentId, semester, subjects });
            await result.save();
        }
        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ error: 'Failed to save results.' });
    }
});

app.get('/api/results', authMiddleware, async (req, res) => {
    try {
        const { studentId } = req.query;
        if (!studentId) return res.status(400).json({ error: 'Student ID is required.' });
        
        const results = await Result.find({ studentId }).sort({ semester: 1 });
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch results.' });
    }
});

if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

module.exports = app;
