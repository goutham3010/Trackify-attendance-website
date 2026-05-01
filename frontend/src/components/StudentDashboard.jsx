/**
 * StudentDashboard.jsx
 * 
 * Why this file exists:
 * This component fetches exactly one student's attendance records from the Express backend
 * and calculates their attendance percentages. It also renders a static mock Timetable
 * based on the registered subjects in the database.
 */

import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function StudentDashboard() {
    const { currentUser } = useContext(AuthContext);

    const [activeTab, setActiveTab] = useState('dashboard');
    const [subjects, setSubjects] = useState([]);
    const [records, setRecords] = useState([]);
    const [academicResults, setAcademicResults] = useState([]);

    // Fetch data when component mounts
    useEffect(() => {
        const fetchStudentData = async () => {
            try {
                const headers = {
                    'Authorization': `Bearer ${currentUser.token}`,
                    'Content-Type': 'application/json'
                };

                // 1. Fetch all subjects
                const subRes = await fetch(`${API_URL}/subjects`, { headers });
                const subData = await subRes.json();
                setSubjects(subData);

                // 2. Fetch specific records for just the logged in student
                const recRes = await fetch(`${API_URL}/records?studentId=${currentUser._id}`, { headers });
                const recData = await recRes.json();
                if (Array.isArray(recData)) {
                    setRecords(recData);
                } else {
                    console.error("Backend returned non-array records", recData);
                    setRecords([]);
                }

                // 3. Fetch academic results
                const resRes = await fetch(`${API_URL}/results?studentId=${currentUser._id}`, { headers });
                const resData = await resRes.json();
                if (Array.isArray(resData)) {
                    setAcademicResults(resData);
                }
            } catch (error) {
                console.error("Failed to fetch student data:", error);
            }
        };
        fetchStudentData();
    }, [currentUser._id]);

    // Calculate Global Statistics
    const validRecords = Array.isArray(records) ? records : [];
    const totalAttended = validRecords.filter(r => r.status === 'present').length;
    const totalMissed = validRecords.filter(r => r.status === 'absent').length;
    const totalClasses = totalAttended + totalMissed;
    const globalPercentage = totalClasses === 0 ? 100 : Math.round((totalAttended / totalClasses) * 100);

    // Chart Data Preparation
    const chartData = Array.isArray(subjects) ? subjects.map(sub => {
        const subRecords = validRecords.filter(r => r.subjectId === sub._id);
        const attended = subRecords.filter(r => r.status === 'present').length;
        const missed = subRecords.filter(r => r.status === 'absent').length;
        const subTotal = attended + missed;
        const subPercentage = subTotal === 0 ? 100 : Math.round((attended / subTotal) * 100);
        return {
            subject: sub.name,
            attendance: subPercentage,
            target: sub.target || 75
        };
    }) : [];

    // Determine circular progress color
    let pColor = '#8a2be2';
    if (globalPercentage >= 75) pColor = '#2ecc71';
    else if (globalPercentage < 75 && globalPercentage >= 50) pColor = '#ffa502';
    else if (totalClasses > 0 && globalPercentage < 50) pColor = '#ff4757';

    // Timetable deterministic array helper
    const getTimetableDays = () => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeSlots = ['09:00 AM - 10:00 AM', '10:00 AM - 11:00 AM', '11:15 AM - 12:15 PM', '12:15 PM - 1:00 PM', '1:00 PM - 2:00 PM', '2:00 PM - 3:00 PM', '3:10 PM - 4:10 PM'];

    // Calculate SGPA and CGPA
    let totalCreditsEarned = 0;
    let totalGradePoints = 0;
    
    const resultsWithSGPA = academicResults.map(semResult => {
        let semCredits = 0;
        let semGradePoints = 0;
        semResult.subjects.forEach(sub => {
            const credits = sub.credits || 3;
            semCredits += credits;
            semGradePoints += (credits * sub.gradePoint);
        });
        const sgpa = semCredits > 0 ? (semGradePoints / semCredits).toFixed(2) : 0;
        
        totalCreditsEarned += semCredits;
        totalGradePoints += semGradePoints;
        
        return { ...semResult, sgpa, semCredits };
    });

    const overallCGPA = totalCreditsEarned > 0 ? (totalGradePoints / totalCreditsEarned).toFixed(2) : 0;

    return (
        <div>

            {/* View Controller */}
            <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
                <button className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('dashboard')}>
                    My Dashboard
                </button>
                <button className={`btn ${activeTab === 'timetable' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('timetable')}>
                    Weekly Timetable
                </button>
                <button className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('history')}>
                    Attendance History
                </button>
                <button className={`btn ${activeTab === 'results' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('results')}>
                    Academic Results
                </button>
            </div>

            {/* View 1: Main Dashboard UI */}
            {activeTab === 'dashboard' && (
                <div className="view active">
                    {/* Overall Summary Card */}
                    <div className="glass-panel" style={{ padding: '30px', marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '40px' }}>
                        {/* Circular Progress Ring */}
                        <div style={{
                            width: '120px', height: '120px', borderRadius: '50%',
                            background: `conic-gradient(${pColor} ${globalPercentage}%, rgba(255,255,255,0.1) ${globalPercentage}%)`,
                            display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '10px'
                        }}>
                            <div style={{
                                width: '100%', height: '100%', borderRadius: '50%',
                                background: '#2d3436', display: 'flex', justifyContent: 'center', alignItems: 'center',
                                fontSize: '24px', fontWeight: 'bold'
                            }}>
                                {globalPercentage}%
                            </div>
                        </div>

                        <div>
                            <h2 style={{ marginBottom: '10px' }}>Overall Standing</h2>
                            <div style={{ display: 'flex', gap: '20px' }}>
                                <div>
                                    <p className="text-muted">Total No. of Classes Attended</p>
                                    <h3 style={{ fontSize: '24px' }}>{totalAttended}</h3>
                                </div>
                                <div>
                                    <p className="text-muted">Total Missed</p>
                                    <h3 style={{ fontSize: '24px' }}>{totalMissed}</h3>
                                </div>
                                <div>
                                    <p className="text-muted">Total Classes Conducted</p>
                                    <h3 style={{ fontSize: '24px' }}>{totalClasses}</h3>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Floating Graph View */}
                    <div className="glass-panel" style={{ padding: '30px', marginBottom: '30px' }}>
                        <h3 style={{ marginBottom: '20px' }}>Attendance Analytics</h3>
                        <div style={{ width: '100%', height: '300px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                                    <XAxis dataKey="subject" stroke="rgba(255,255,255,0.5)" tick={{fill: 'rgba(255,255,255,0.7)', fontSize: 12}} />
                                    <YAxis stroke="rgba(255,255,255,0.5)" tick={{fill: 'rgba(255,255,255,0.7)', fontSize: 12}} domain={[0, 100]} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', color: '#fff' }}
                                        itemStyle={{ color: '#00d2d3' }}
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="attendance" 
                                        stroke="#00d2d3" 
                                        strokeWidth={3} 
                                        dot={{ r: 6, fill: '#00d2d3', stroke: '#fff', strokeWidth: 2 }} 
                                        activeDot={{ r: 8, fill: '#ff9f43', stroke: '#fff', strokeWidth: 2 }} 
                                        name="Attendance %"
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="target" 
                                        stroke="#ff4757" 
                                        strokeWidth={2} 
                                        strokeDasharray="5 5" 
                                        dot={false} 
                                        name="Target %"
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <h3 style={{ marginBottom: '20px' }}>Subject Breakdowns</h3>
                    <div className="grid">
                        {(!Array.isArray(subjects) || subjects.length === 0) && <p className="text-muted">No subjects registered in system.</p>}

                        {/* Map over all subjects database returned and calculate individual stats */}
                        {Array.isArray(subjects) && subjects.map(sub => {
                            const subRecords = validRecords.filter(r => r.subjectId === sub._id);
                            const attended = subRecords.filter(r => r.status === 'present').length;
                            const missed = subRecords.filter(r => r.status === 'absent').length;
                            const subTotal = attended + missed;
                            const subPercentage = subTotal === 0 ? 100 : Math.round((attended / subTotal) * 100);
                            const isPassing = subPercentage >= sub.target;

                            return (
                                <div key={sub._id} className="subject-card glass-panel">
                                    <div className="subject-card-header">
                                        <h3>{sub.name}</h3>
                                        <span className="subject-target">Required: {sub.target}%</span>
                                    </div>
                                    <div className="mt-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span className="text-muted">Attended: {attended} | Missed: {missed} | Total: {subTotal}</span>
                                        <span style={{ fontSize: '20px', fontWeight: 'bold' }} className={isPassing ? 'text-success' : 'text-danger'}>
                                            {subPercentage}%
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* View 2: Detailed History Log */}
            {activeTab === 'history' && (
                <div className="view active">
                    <h3 style={{ marginBottom: '20px' }}>Previous Days Attendance</h3>
                    {validRecords.length === 0 ? (
                        <p className="text-muted glass-panel" style={{ padding: '20px' }}>No past attendance records found.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {(() => {
                                const grouped = validRecords.reduce((acc, record) => {
                                    const dateObj = new Date(record.date);
                                    const dateKey = !isNaN(dateObj.getTime()) ? dateObj.toISOString().split('T')[0] : 'Unknown Date';
                                    if (!acc[dateKey]) acc[dateKey] = { dateObj, records: [] };
                                    acc[dateKey].records.push(record);
                                    return acc;
                                }, {});

                                const sortedKeys = Object.keys(grouped).sort((a,b) => new Date(b) - new Date(a));

                                return sortedKeys.map(dateKey => {
                                    const group = grouped[dateKey];
                                    const dateStr = !isNaN(group.dateObj.getTime()) 
                                        ? group.dateObj.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
                                        : 'Unknown Date';
                                    
                                    return (
                                        <div key={dateKey} className="glass-panel" style={{ padding: '20px' }}>
                                            <h4 style={{ fontSize: '18px', marginBottom: '15px', color: 'var(--secondary)' }}>
                                                <i className="fa-regular fa-calendar" style={{ marginRight: '8px' }}></i>
                                                {dateStr}
                                            </h4>
                                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                                <thead>
                                                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                                        <th style={{ padding: '10px' }}>Subject</th>
                                                        <th style={{ padding: '10px' }}>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {group.records.map(record => {
                                                        const subject = subjects.find(s => s._id === record.subjectId);
                                                        const subName = subject ? subject.name : 'Unknown Subject';
                                                        const isPresent = record.status === 'present';
                                                        
                                                        return (
                                                            <tr key={record._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                                <td style={{ padding: '10px' }}>{subName}</td>
                                                                <td style={{ padding: '10px' }}>
                                                                    {isPresent ? (
                                                                        <span style={{ background: 'rgba(46, 204, 113, 0.2)', color: '#2ecc71', padding: '4px 10px', borderRadius: '15px', fontWeight: 'bold', fontSize: '12px' }}>
                                                                            Present
                                                                        </span>
                                                                    ) : (
                                                                        <span style={{ background: 'rgba(255, 71, 87, 0.2)', color: '#ff4757', padding: '4px 10px', borderRadius: '15px', fontWeight: 'bold', fontSize: '12px' }}>
                                                                            Absent
                                                                        </span>
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    );
                                });
                            })()}
                        </div>
                    )}
                </div>
            )}

            {/* View 3: Weekly Timetable */}
            {activeTab === 'timetable' && (
                <div className="view active">
                    {!Array.isArray(subjects) || subjects.length < 6 ? (
                        <p className="text-muted glass-panel" style={{ padding: '20px' }}>
                            You need at least 6 active subjects in the database to generate a full timetable. Current subjects: {Array.isArray(subjects) ? subjects.length : 0}
                        </p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                            {getTimetableDays().map((day, dIdx) => {
                                // Dynamically assign a subject to every single time slot
                                const dailySubjects = timeSlots.map((_, sIdx) => {
                                    // A simple formula to shuffle subjects across the week
                                    const subjectIndex = (dIdx * 2 + sIdx) % subjects.length;
                                    return subjects[subjectIndex];
                                });

                                return (
                                    <div key={day} className="glass-panel" style={{ padding: '20px' }}>
                                        <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px', marginBottom: '15px', color: 'var(--secondary)' }}>
                                            {day}
                                        </h3>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            {dailySubjects.map((sub, sIdx) => {
                                                return (
                                                    <div key={sub._id + sIdx} className="student-row" style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'stretch' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                            <h4 style={{ fontSize: '16px', margin: 0 }}>{sub.name}</h4>
                                                            <span style={{ fontSize: '12px', background: 'var(--primary)', padding: '4px 8px', borderRadius: '4px', color: 'white' }}>
                                                                <i className="fa-regular fa-clock"></i> {timeSlots[sIdx]}
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* View 4: Academic Results */}
            {activeTab === 'results' && (
                <div className="view active">
                    <div className="glass-panel" style={{ padding: '30px', marginBottom: '30px', textAlign: 'center' }}>
                        <h2 style={{ fontSize: '24px', color: 'var(--secondary)', marginBottom: '10px' }}>Cumulative Grade Point Average (CGPA)</h2>
                        <div style={{ fontSize: '48px', fontWeight: 'bold', color: 'var(--primary)' }}>
                            {overallCGPA}
                        </div>
                        <p className="text-muted" style={{ marginTop: '10px' }}>Total Credits Earned: {totalCreditsEarned}</p>
                    </div>

                    <h3 style={{ marginBottom: '20px' }}>Semester Breakdown</h3>
                    {resultsWithSGPA.length === 0 ? (
                        <p className="text-muted glass-panel" style={{ padding: '20px' }}>No academic results published yet.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {resultsWithSGPA.map((sem, idx) => (
                                <div key={idx} className="glass-panel" style={{ padding: '20px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>
                                        <h4 style={{ fontSize: '20px', color: 'var(--secondary)' }}>Semester {sem.semester}</h4>
                                        <div style={{ textAlign: 'right' }}>
                                            <span style={{ display: 'block', fontSize: '18px', fontWeight: 'bold' }}>SGPA: {sem.sgpa}</span>
                                            <span className="text-muted" style={{ fontSize: '12px' }}>Credits: {sem.semCredits}</span>
                                        </div>
                                    </div>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                <th style={{ padding: '8px' }}>Subject</th>
                                                <th style={{ padding: '8px', textAlign: 'center' }}>Credits</th>
                                                <th style={{ padding: '8px', textAlign: 'center' }}>Grade</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {sem.subjects.map((sub, sIdx) => (
                                                <tr key={sIdx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                                    <td style={{ padding: '8px' }}>{sub.name}</td>
                                                    <td style={{ padding: '8px', textAlign: 'center' }}>{sub.credits}</td>
                                                    <td style={{ padding: '8px', textAlign: 'center', fontWeight: 'bold', color: 'var(--primary)' }}>{sub.gradeLetter}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default StudentDashboard;
