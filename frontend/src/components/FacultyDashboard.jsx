/**
 * FacultyDashboard.jsx
 * 
 * Why this file exists:
 * This component encapsulates all the logic a Faculty member needs:
 * 1. Viewing Subjects
 * 2. Adding Subjects
 * 3. Loading Student Rosters and marking attendance
 */

import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:3000/api';

function FacultyDashboard() {
    // State variables for our View System (Subjects vs Mark Attendance)
    const [activeTab, setActiveTab] = useState('subjects');

    // State variables for Data
    const [subjects, setSubjects] = useState([]);
    const [students, setStudents] = useState([]);
    
    // Form States
    const [newSubName, setNewSubName] = useState('');
    const [newSubTarget, setNewSubTarget] = useState('75');
    
    // Attendance specific states
    const [selectedSubId, setSelectedSubId] = useState('');
    const [selectedDate, setSelectedDate] = useState(() => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    });
    const [attendanceList, setAttendanceList] = useState([]); // Array of { studentId, status }

    // History specific states
    const [historySubId, setHistorySubId] = useState('');
    const [historyRecords, setHistoryRecords] = useState([]);
    const [historyStudents, setHistoryStudents] = useState([]);

    // Fetch Subjects on Load
    useEffect(() => {
        fetchSubjects();
    }, []);

    const fetchSubjects = async () => {
        try {
            const res = await fetch(`${API_URL}/subjects`);
            const data = await res.json();
            setSubjects(data);
        } catch (error) {
            console.error("Failed to load subjects", error);
        }
    };

    // Form submission for adding a subject
    const handleAddSubject = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/subjects`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newSubName, target: parseInt(newSubTarget) })
            });
            if (res.ok) {
                setNewSubName('');
                fetchSubjects(); // Refresh the list
                alert("Subject Added!");
            }
        } catch (error) {
            alert("Error adding subject.");
        }
    };

    // Load Roster to mark attendance
    const handleLoadStudents = async () => {
        if (!selectedSubId || !selectedDate) {
            alert("Please select a subject and date.");
            return;
        }

        try {
            // Get all students
            const sRes = await fetch(`${API_URL}/users/students`);
            let allStudents = await sRes.json();
            if(!Array.isArray(allStudents)) allStudents = [];
            
            // Get already saved records for this subject
            const rRes = await fetch(`${API_URL}/records?subjectId=${selectedSubId}`);
            let allRecords = await rRes.json();
            if(!Array.isArray(allRecords)) allRecords = [];
            
            // Filter to just today's records
            const todaysRecords = allRecords.filter(r => r.date === selectedDate);
            
            setStudents(allStudents);
            
            // Pre-fill attendance list if records exist in DB
            const initialList = allStudents.map(student => {
                const existing = todaysRecords.find(r => r.studentId === student._id);
                return {
                    studentId: student._id,
                    status: existing ? existing.status : 'present' // Default to present
                };
            });
            setAttendanceList(initialList);
            
        } catch (error) {
            alert("Failed to fetch roster.");
        }
    };

    // Update the local react state when a radio button is clicked
    const handleStatusChange = (studentId, status) => {
        setAttendanceList(prev => prev.map(item => 
            item.studentId === studentId ? { ...item, status } : item
        ));
    };

    // Mark everyone present helper
    const markAllPresent = () => {
        setAttendanceList(prev => prev.map(item => ({ ...item, status: 'present' })));
    };

    // Save attendance back to Express server
    const handleSaveAttendance = async () => {
        const validRecords = attendanceList.filter(item => item.status !== null);
        if (validRecords.length === 0) {
            alert("No attendance marked to save.");
            return;
        }

        try {
            const res = await fetch(`${API_URL}/records`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    subjectId: selectedSubId,
                    date: selectedDate,
                    records: validRecords
                })
            });
            if (res.ok) {
                alert(`Successfully saved ${validRecords.length} records!`);
            }
        } catch (err) {
            alert("Error saving attendance.");
        }
    };

    // Load History for a specific subject
    const handleLoadHistory = async () => {
        if (!historySubId) return alert("Please select a subject.");
        try {
            const sRes = await fetch(`${API_URL}/users/students`);
            const allStudents = await sRes.json();
            
            const rRes = await fetch(`${API_URL}/records?subjectId=${historySubId}`);
            let records = await rRes.json();
            if (!Array.isArray(records)) records = [];
            
            setHistoryStudents(Array.isArray(allStudents) ? allStudents : []);
            setHistoryRecords(records);
        } catch(error) {
            alert("Failed to load history.");
        }
    };

    return (
        <div>
            {/* View Controller */}
            <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
                <button className={`btn ${activeTab === 'subjects' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('subjects')}>
                    Manage Subjects
                </button>
                <button className={`btn ${activeTab === 'attendance' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('attendance')}>
                    Mark Attendance
                </button>
                <button className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('history')}>
                    View Class History
                </button>
            </div>

            {/* View 1: Manage Subjects */}
            {activeTab === 'subjects' && (
                <div className="view active">
                    <div className="glass-panel" style={{ padding: '20px', marginBottom: '30px' }}>
                        <h3>Add New Subject</h3>
                        <form onSubmit={handleAddSubject} style={{ display: 'flex', gap: '15px', marginTop: '15px', alignItems: 'flex-end' }}>
                            <div className="form-group" style={{ margin: 0, flex: 2 }}>
                                <label>Subject Name</label>
                                <input type="text" value={newSubName} onChange={e => setNewSubName(e.target.value)} required />
                            </div>
                            <div className="form-group" style={{ margin: 0, flex: 1 }}>
                                <label>Target %</label>
                                <input type="number" value={newSubTarget} onChange={e => setNewSubTarget(e.target.value)} required />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ height: '44px' }}>Add</button>
                        </form>
                    </div>

                    <h3>All Subjects ({Array.isArray(subjects) ? subjects.length : 0})</h3>
                    <div className="grid" style={{ marginTop: '20px' }}>
                        {Array.isArray(subjects) && subjects.map(sub => (
                            <div key={sub._id} className="subject-card glass-panel">
                                <div className="subject-card-header">
                                    <h3>{sub.name}</h3>
                                    <span className="subject-target">Target: {sub.target}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* View 2: Mark Attendance */}
            {activeTab === 'attendance' && (
                <div className="view active">
                    <div className="glass-panel" style={{ padding: '20px', marginBottom: '30px' }}>
                        <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-end' }}>
                            <div className="form-group" style={{ margin: 0, flex: 2 }}>
                                <label>Select Subject</label>
                                <select value={selectedSubId} onChange={e => setSelectedSubId(e.target.value)}>
                                    <option value="">-- Choose Subject --</option>
                                    {Array.isArray(subjects) && subjects.map(sub => (
                                        <option key={sub._id} value={sub._id}>{sub.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group" style={{ margin: 0, flex: 1 }}>
                                <label>Date</label>
                                <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
                            </div>
                            <button className="btn btn-outline" style={{ height: '44px' }} onClick={handleLoadStudents}>
                                Load Roster
                            </button>
                        </div>
                    </div>

                    {students.length > 0 && (
                        <div className="glass-panel" style={{ padding: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                                <h3>Student Roster</h3>
                                <button className="btn btn-outline" onClick={markAllPresent}>Mark All Present</button>
                            </div>

                            {students.map(student => {
                                // Find exactly what the current state is for this student
                                const statusItem = attendanceList.find(i => i.studentId === student._id);
                                const isPresent = statusItem && statusItem.status === 'present';
                                const isAbsent = statusItem && statusItem.status === 'absent';

                                return (
                                    <div key={student._id} className="student-row">
                                        <div className="student-info">
                                            <div className="avatar" style={{width:'35px', height:'35px', fontSize:'14px'}}>
                                                <i className="fa-solid fa-user"></i>
                                            </div>
                                            <div>
                                                <h4>{student.name}</h4>
                                                <p>ID: {student.username}</p>
                                            </div>
                                        </div>
                                        <div className="attendance-toggle">
                                            {/* Present Toggle */}
                                            <input 
                                                type="radio" 
                                                id={`p_${student._id}`}
                                                name={`status_${student._id}`}
                                                value="present"
                                                checked={!!isPresent} 
                                                onChange={() => handleStatusChange(student._id, 'present')}
                                            />
                                            <label htmlFor={`p_${student._id}`}>Present</label>
                                            
                                            {/* Absent Toggle */}
                                            <input 
                                                type="radio" 
                                                id={`a_${student._id}`}
                                                name={`status_${student._id}`}
                                                value="absent"
                                                checked={!!isAbsent} 
                                                onChange={() => handleStatusChange(student._id, 'absent')}
                                            />
                                            <label htmlFor={`a_${student._id}`}>Absent</label>
                                        </div>
                                    </div>
                                );
                            })}

                            <div style={{ marginTop: '20px', textAlign: 'right' }}>
                                <button className="btn btn-primary" onClick={handleSaveAttendance}>
                                    Save Attendance Records
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* View 3: Class History */}
            {activeTab === 'history' && (
                <div className="view active">
                    <div className="glass-panel" style={{ padding: '20px', marginBottom: '30px', display: 'flex', gap: '15px', alignItems: 'flex-end' }}>
                        <div className="form-group" style={{ margin: 0, flex: 2 }}>
                            <label>Select Subject to View History</label>
                            <select value={historySubId} onChange={e => setHistorySubId(e.target.value)}>
                                <option value="">-- Choose Subject --</option>
                                {Array.isArray(subjects) && subjects.map(sub => (
                                    <option key={sub._id} value={sub._id}>{sub.name}</option>
                                ))}
                            </select>
                        </div>
                        <button className="btn btn-primary" style={{ height: '44px' }} onClick={handleLoadHistory}>
                            Load Ledger
                        </button>
                    </div>

                    {historyRecords.length > 0 ? (
                        <div className="glass-panel" style={{ padding: '20px' }}>
                            <h3 style={{ marginBottom: '20px' }}>Attendance Ledger</h3>
                            {/* Group records by date */}
                            {Object.entries(
                                historyRecords.reduce((acc, curr) => {
                                    if (!acc[curr.date]) acc[curr.date] = [];
                                    acc[curr.date].push(curr);
                                    return acc;
                                }, {})
                            ).sort((a,b) => new Date(b[0]) - new Date(a[0])).map(([date, dailyRecords]) => (
                                <div key={date} style={{ marginBottom: '30px' }}>
                                    <h4 style={{ color: 'var(--secondary)', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px', marginBottom: '15px' }}>
                                        <i className="fa-regular fa-calendar"></i> {new Date(date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                    </h4>
                                    <div className="grid">
                                        {dailyRecords.map(record => {
                                            const student = historyStudents.find(s => s._id === record.studentId);
                                            const sName = student ? student.name : 'Unknown';
                                            return (
                                                <div key={record._id} style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.05)', padding: '10px 15px', borderRadius: '8px' }}>
                                                    <span>{sName}</span>
                                                    <span style={{ fontWeight: 'bold', color: record.status === 'present' ? '#2ecc71' : '#ff4757' }}>
                                                        {record.status === 'present' ? 'Present' : 'Absent'}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        historySubId && historyRecords.length === 0 && <p className="text-muted">No attendance history found for this subject.</p>
                    )}
                </div>
            )}
        </div>
    );
}

export default FacultyDashboard;
