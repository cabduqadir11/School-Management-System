import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AssignSubjectPage = () => {
    const [classes, setClasses] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [assignedSubjects, setAssignedSubjects] = useState([]);
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);

    const [isEditing, setIsEditing] = useState(false);
    const [currentAssignId, setCurrentAssignId] = useState(null);

    // Xaaladda lagula socdo khaanadda hadda furan (for focus styling)
    const [focusedInput, setFocusedInput] = useState('');

    const [formData, setFormData] = useState({
        classId: '',
        subjectId: '',
        teacherId: '',
        shift: '',        
        section: '',      
        roomNumber: '',   
        academicYear: ''  
    });

    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);

    // Soo aqrinta xogta koowaad marka foomka la furo
    const fetchInitialData = async () => {
        try {
            const [resClasses, resTeachers, resSubjects] = await Promise.all([
                axios.get('http://localhost:5000/api/classes'),
                axios.get('http://localhost:5000/api/teachers'),
                axios.get('http://localhost:5000/api/subjects')
            ]);
            
            setClasses(resClasses.data.data || resClasses.data || []);
            setTeachers(resTeachers.data.data || resTeachers.data || []);
            setSubjects(resSubjects.data.data || resSubjects.data || []);

            // Liiska miiska hoose
            try {
                const resAssigned = await axios.get('http://localhost:5000/api/class-subjects');
                setAssignedSubjects(resAssigned.data.data || resAssigned.data || []);
            } catch (err) {
                setAssignedSubjects([]);
            }

        } catch (error) {
            setMessage({ type: 'error', text: 'Waa ku guuldareystay in la soo rido xogtii foomka!' });
        }
    };

    useEffect(() => {
        fetchInitialData();
    }, []);

    const handleClassChange = (e) => {
        const selectedClassId = e.target.value;
        const selectedClass = classes.find(cls => String(cls.id || cls.classId) === String(selectedClassId));
        
        setFormData({
            ...formData,
            classId: selectedClassId,
            section: selectedClass ? (selectedClass.section || '') : '',
            shift: selectedClass ? (selectedClass.shift || '') : ''
        });
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.classId || !formData.subjectId || !formData.teacherId || !formData.shift || !formData.section || !formData.roomNumber || !formData.academicYear) {
            setMessage({ type: 'error', text: 'Fadlan buuxi dhamaan khaanadaha nidaamka sxb!' });
            return;
        }

        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            if (isEditing) {
                // UPDATE
                const response = await axios.put(`http://localhost:5000/api/class-subjects/${currentAssignId}`, formData);
                if (response.status === 200 || response.data.success) {
                    setMessage({ type: 'success', text: 'Xogta si guul leh ayaa loo update gareeyay sxb! 🔄' });
                    setIsEditing(false);
                    setCurrentAssignId(null);
                    fetchInitialData();
                }
            } else {
                // DIIWAANGELIN CUSUB
                const response = await axios.post('http://localhost:5000/api/class-subjects/assign', formData);
                if (response.status === 200 || response.status === 201 || response.data.success) {
                    setMessage({ type: 'success', text: 'Maadada si guul leh ayaa loogu xilsaaray macalinka! 🎉' });
                    fetchInitialData();
                }
            }
            setFormData({ classId: '', subjectId: '', teacherId: '', shift: '', section: '', roomNumber: '', academicYear: '' });
        } catch (error) {
            const errMsg = error.response?.data?.message || 'Cilad baa dhacday!';
            setMessage({ type: 'error', text: errMsg });
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (item) => {
        setIsEditing(true);
        setCurrentAssignId(item.classSubjectId);
        
        const tId = item.teacherId || (item.Teacher && (item.Teacher.id || item.Teacher.teacherId)) || '';

        setFormData({
            classId: item.classId || (item.Class && (item.Class.id || item.Class.classId)) || '',
            subjectId: item.subjectId || (item.Subject && (item.Subject.id || item.Subject.subjectId)) || '',
            teacherId: tId,
            shift: item.shift || '',
            section: item.section || '',
            roomNumber: item.roomNumber || '',
            academicYear: item.academicYear || ''
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        try {
            const response = await axios.delete(`http://localhost:5000/api/class-subjects/${id}`);
            if (response.status === 200 || response.data.success) {
                setMessage({ type: 'success', text: 'Xogta si nadiif ah ayaa loo tirtiray sxb! 🗑️' });
                setAssignedSubjects(prev => prev.filter(item => item.classSubjectId !== id));
                if(currentAssignId === id) {
                    handleCancelEdit();
                }
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Waa ku guuldareystay tirtirista xogta!' });
        }
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setCurrentAssignId(null);
        setFormData({ classId: '', subjectId: '', teacherId: '', shift: '', section: '', roomNumber: '', academicYear: '' });
    };

    const getInputStyle = (name) => {
        if (focusedInput === name) {
            return { ...styles.input, borderColor: '#2563eb', boxShadow: '0 0 0 4px rgba(37, 99, 235, 0.1)' };
        }
        return styles.input;
    };

    return (
        <div style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'system-ui, -apple-system, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
            
            <h2 style={{ textAlign: 'center', marginBottom: '35px', color: '#0f172a', fontWeight: '800', fontSize: '28px', letterSpacing: '-0.5px' }}>
                {isEditing ? '🔄 Wax ka beddelka Xilsaarista' : '📚 U-xilsaarista Maadooyinka (Assign Subjects)'}
            </h2>

            {message.text && (
                <div style={{ padding: '16px 20px', marginBottom: '30px', borderRadius: '12px', backgroundColor: message.type === 'success' ? '#f0fdf4' : '#fef2f2', color: message.type === 'success' ? '#166534' : '#991b1b', border: `1px solid ${message.type === 'success' ? '#bbf7d0' : '#fecaca'}`, fontWeight: '600', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {message.type === 'success' ? '✓' : '⚠'} {message.text}
                </div>
            )}

            {/* FORM CARD */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '25px', backgroundColor: '#ffffff', padding: '40px', borderRadius: '16px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.05)', marginBottom: '50px' }}>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                    <div>
                        <label style={styles.label}>Dooro Class-ka:</label>
                        <select 
                            name="classId" 
                            value={formData.classId} 
                            onChange={handleClassChange} 
                            onFocus={() => setFocusedInput('classId')}
                            onBlur={() => setFocusedInput('')}
                            style={getInputStyle('classId')}
                        >
                            <option value="">-- Dooro Class --</option>
                            {classes.map((cls, idx) => (
                                <option key={cls.id || cls.classId || `class-${idx}`} value={cls.id || cls.classId}>
                                    {cls.className || cls.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label style={styles.label}>Dooro Maadada:</label>
                        <select 
                            name="subjectId" 
                            value={formData.subjectId} 
                            onChange={handleChange} 
                            onFocus={() => setFocusedInput('subjectId')}
                            onBlur={() => setFocusedInput('')}
                            style={getInputStyle('subjectId')}
                        >
                            <option value="">-- Dooro Maada --</option>
                            {subjects.map((sub, idx) => (
                                <option key={sub.id || sub.subjectId || `sub-${idx}`} value={sub.id || sub.subjectId}>
                                    {sub.subjectName || sub.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label style={styles.label}>Dooro Macalinka:</label>
                        <select 
                            name="teacherId" 
                            value={formData.teacherId} 
                            onChange={handleChange}
                            onFocus={() => setFocusedInput('teacherId')}
                            onBlur={() => setFocusedInput('')}
                            style={getInputStyle('teacherId')}
                        >
                            <option value="">-- Dooro Macallin --</option>
                            {teachers.map((teacher, idx) => (
                                <option key={teacher.teacherID || `tech-${idx}`} value={teacher.teacherID}>
                                    {`${teacher.firstName || ''} ${teacher.lastName || ''}`}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* SHIFT IYO SECTION */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '20px' }}>
                    <div>
                        <label style={styles.label}>Shift-ga:</label>
                        <input type="text" name="shift" value={formData.shift} readOnly style={{ ...styles.input, backgroundColor: '#f1f5f9', color: '#64748b', cursor: 'not-allowed', border: '1px solid #e2e8f0' }} />
                    </div>
                    <div>
                        <label style={styles.label}>Section-ka:</label>
                        <input type="text" name="section" value={formData.section} readOnly style={{ ...styles.input, backgroundColor: '#f1f5f9', color: '#64748b', cursor: 'not-allowed', border: '1px solid #e2e8f0' }} />
                    </div>
                    <div>
                        <label style={styles.label}>Room Number:</label>
                        <input 
                            type="text" 
                            name="roomNumber" 
                            placeholder="Ex: Room 4" 
                            value={formData.roomNumber} 
                            onChange={handleChange} 
                            onFocus={() => setFocusedInput('roomNumber')}
                            onBlur={() => setFocusedInput('')}
                            style={getInputStyle('roomNumber')} 
                        />
                    </div>
                    <div>
                        <label style={styles.label}>Sanad Dugsiyeedka:</label>
                        <input 
                            type="text" 
                            name="academicYear" 
                            placeholder="Ex: 2025-2026" 
                            value={formData.academicYear} 
                            onChange={handleChange} 
                            onFocus={() => setFocusedInput('academicYear')}
                            onBlur={() => setFocusedInput('')}
                            style={getInputStyle('academicYear')} 
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '14px', justifyContent: 'flex-end', marginTop: '10px' }}>
                    {isEditing && (
                        <button type="button" onClick={handleCancelEdit} style={{ ...styles.button, backgroundColor: '#ffffff', color: '#475569', border: '1px solid #cbd5e1', width: '130px' }}>
                            Cancel
                        </button>
                    )}
                    <button 
                        type="submit" 
                        disabled={loading} 
                        style={{ ...styles.button, backgroundColor: isEditing ? '#10b981' : '#2563eb', width: '220px' }}
                        onMouseOver={(e) => e.target.style.opacity = '0.9'}
                        onMouseOut={(e) => e.target.style.opacity = '1'}
                    >
                        {loading ? 'Haddada...' : isEditing ? 'Save Changes 🔄' : 'Assign Subject 🚀'}
                    </button>
                </div>
            </form>

            {/* TABLE CARD */}
            <div style={{ backgroundColor: '#ffffff', padding: '35px', borderRadius: '16px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)' }}>
                <h3 style={{ marginBottom: '24px', color: '#0f172a', fontWeight: '700', fontSize: '20px' }}>Liiska Maadooyinka la Xilsaaray</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #edf2f7' }}>
                                <th style={styles.th}>Class</th>
                                <th style={styles.th}>Subject</th>
                                <th style={styles.th}>Teacher</th>
                                <th style={styles.th}>Shift</th>
                                <th style={styles.th}>Section</th>
                                <th style={styles.th}>Room</th>
                                <th style={styles.th}>Sanad Dugsiyeedka</th> {/* 🔥 Waa kan tiirkii kor loogu daray sxb */}
                                <th style={{ ...styles.th, textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assignedSubjects.length > 0 ? (
                                assignedSubjects.map((item, index) => {
                                    const classObj = classes.find(c => String(c.id || c.classId) === String(item.classId));
                                    const subjectObj = subjects.find(s => String(s.id || s.subjectId) === String(item.subjectId));

                                    return (
                                        <tr key={item.classSubjectId || index} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={styles.td}>{classObj ? (classObj.className || classObj.name) : item.classId}</td>
                                            <td style={styles.td}>{subjectObj ? (subjectObj.subjectName || subjectObj.name) : item.subjectId}</td>
                                            <td style={styles.td}>
                                                {item.Teacher ? `${item.Teacher.firstName || ''} ${item.Teacher.lastName || ''}` : item.teacherId}
                                            </td>
                                            <td style={styles.td}><span style={styles.badge}>{item.shift || 'N/A'}</span></td>
                                            <td style={styles.td}><span style={{ ...styles.badge, backgroundColor: '#e0f2fe', color: '#0369a1' }}>{item.section || 'N/A'}</span></td>
                                            <td style={styles.td}>{item.roomNumber}</td>
                                            <td style={styles.td}><span style={{ ...styles.badge, backgroundColor: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' }}>{item.academicYear || 'N/A'}</span></td> {/* 🔥 Waa kan tiirkii xogta sxb */}
                                            <td style={{ ...styles.td, textAlign: 'center' }}>
                                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                                                    
                                                    {!isEditing && (
                                                        <button onClick={() => handleEdit(item)} style={styles.btnEdit}>Edit ✏️</button>
                                                    )}

                                                    {deleteConfirmId === item.classSubjectId ? (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#fef2f2', padding: '4px 10px', borderRadius: '8px', border: '1px solid #fee2e2' }}>
                                                            <span style={{ fontSize: '12px', color: '#991b1b', fontWeight: '700' }}>Hubtaa?</span>
                                                            <button 
                                                                onClick={() => {
                                                                    handleDelete(item.classSubjectId);
                                                                    setDeleteConfirmId(null);
                                                                }} 
                                                                style={{ ...styles.btnInlineAction, backgroundColor: '#ef4444', color: 'white' }}>
                                                                Hoo
                                                            </button>
                                                            <button 
                                                                onClick={() => setDeleteConfirmId(null)} 
                                                                style={{ ...styles.btnInlineAction, backgroundColor: '#64748b', color: 'white' }}>
                                                                Mayao
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <button onClick={() => setDeleteConfirmId(item.classSubjectId)} style={styles.btnDelete}>Delete 🗑️</button>
                                                    )}

                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="8" style={{ textAlign: 'center', padding: '45px', color: '#94a3b8', fontSize: '15px' }}>Wali xog halkan kuma jirto sxb.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const styles = {
    label: { fontWeight: '600', display: 'block', marginBottom: '8px', color: '#344054', fontSize: '14px' },
    input: { width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #d0d5dd', fontSize: '15px', boxSizing: 'border-box', color: '#1f2937', transition: 'all 0.2s', outline: 'none', backgroundColor: '#ffffff' },
    button: { padding: '12px 20px', color: 'white', border: 'none', borderRadius: '10px', fontSize: '15px', cursor: 'pointer', fontWeight: '600', transition: 'all 0.2s' },
    th: { padding: '16px', color: '#475569', fontSize: '13px', fontWeight: '700', backgroundColor: '#f8fafc', textTransform: 'uppercase', letterSpacing: '0.5px' },
    td: { padding: '16px', color: '#334155', fontSize: '14px', fontWeight: '500' },
    badge: { backgroundColor: '#f1f5f9', padding: '6px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '600', color: '#475569' },
    btnEdit: { padding: '6px 14px', backgroundColor: '#fef08a', color: '#854d0e', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', transition: 'all 0.2s' },
    btnDelete: { padding: '6px 14px', backgroundColor: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', transition: 'all 0.2s' },
    btnInlineAction: { padding: '4px 10px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '700', fontSize: '12px' }
};

export default AssignSubjectPage;