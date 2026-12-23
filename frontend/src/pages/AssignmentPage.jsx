import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AssignmentPage = () => {
    const [classSubjects, setClassSubjects] = useState([]); 
    const [assignments, setAssignments] = useState([]); 

    const [isEditing, setIsEditing] = useState(false);
    const [currentAssignmentId, setCurrentAssignmentId] = useState(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        classSubjectId: '', 
        dueDate: '',
        maxPoints: '' 
    });

    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);

    const fetchData = async () => {
        try {
            const [resClassSubjects, resAssignments] = await Promise.all([
                axios.get('http://localhost:5000/api/class-subjects'), 
                axios.get('http://localhost:5000/api/assignments') 
            ]);
            
            const rawClassSubjects = resClassSubjects.data.data || resClassSubjects.data || [];
            const rawAssignments = resAssignments.data.data || resAssignments.data || [];

            setClassSubjects(rawClassSubjects);
            setAssignments(rawAssignments);
        } catch (error) {
            console.error("Xogtii waa la waayay sxb:", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const getClassSubjectName = (csId) => {
        const found = classSubjects.find(cs => String(cs.classSubjectId) === String(csId));
        if (found) {
            const cName = found.Class?.className || found.className || `Class`;
            const sName = found.Subject?.subjectName || found.subjectName || ``;
            return `${cName} ${sName ? `- ${sName}` : ''}`;
        }
        return `Class ID: ${csId}`;
    };

    // 🛠️ HELPER: Kani wuxuu soo saarayaa magaca macallinka oo saddexan sxb (Full Name)
    const getTeacherFullName = (csId, item) => {
        // Marka hore ka eeg xogta tooska ah ee assignment-ka haddii ay wadato Teacher object
        const tDirect = item.ClassSubject?.Teacher || item.Teacher;
        if (tDirect) {
            const f = tDirect.firstName || tDirect.name || '';
            const m = tDirect.middleName || '';
            const l = tDirect.lastName || '';
            const fullName = `${f} ${m} ${l}`.trim().replace(/\s+/g, ' ');
            if (fullName) return fullName;
        }

        // Haddii laga waayo, ka raadi liiska guud ee classSubjects
        const found = classSubjects.find(cs => String(cs.classSubjectId) === String(csId));
        if (found?.Teacher) {
            const f = found.Teacher.firstName || found.Teacher.name || '';
            const m = found.Teacher.middleName || '';
            const l = found.Teacher.lastName || '';
            const fullName = `${f} ${m} ${l}`.trim().replace(/\s+/g, ' ');
            if (fullName) return fullName;
        }
        return 'Macallin Aan La Garan';
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        const submitData = {
            ...formData,
            maxPoints: formData.maxPoints === '' ? 0 : Number(formData.maxPoints)
        };

        try {
            if (isEditing) {
                const res = await axios.put(`http://localhost:5000/api/assignments/${currentAssignmentId}`, submitData);
                if (res.data.success) {
                    setMessage({ type: 'success', text: 'Assignment-gii si guul leh ayaa loo cusbooneysiiyay sxb! 🔄' });
                    setIsEditing(false);
                    setCurrentAssignmentId(null);
                    fetchData(); 
                }
            } else {
                const res = await axios.post('http://localhost:5000/api/assignments/create', submitData);
                if (res.data.success) {
                    setMessage({ type: 'success', text: 'Shaqo-gurigii si guul leh ayaa loo soo dhigay sxb! 🎉' });
                    fetchData();
                }
            }
            setFormData({ title: '', description: '', classSubjectId: '', dueDate: '', maxPoints: '' });
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Cilad baa dhacday sxb!' });
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (item) => {
        setIsEditing(true);
        setCurrentAssignmentId(item.assignmentId);
        setFormData({
            title: item.title,
            description: item.description || '',
            classSubjectId: item.classSubjectId,
            dueDate: item.dueDate ? item.dueDate.substring(0, 10) : '', 
            maxPoints: item.maxPoints !== undefined && item.maxPoints !== null ? item.maxPoints.toString() : ''
        });
        window.scrollTo({ top: 0, behavior: 'smooth' }); 
    };

    const handleDelete = async (id) => {
        try {
            const res = await axios.delete(`http://localhost:5000/api/assignments/${id}`);
            if (res.data.success) {
                setMessage({ type: 'success', text: 'Assignment-gii si nadiif ah ayaa loo tirtiray! 🗑️' });
                setAssignments(prev => prev.filter(item => item.assignmentId !== id));
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Waa ku guuldareystay tirtirista assignment-ka!' });
        }
    };

    return (
        <div style={{ padding: '30px 20px', maxWidth: '1350px', margin: '0 auto', fontFamily: 'sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
            
            <h2 style={{ textAlign: 'center', marginBottom: '30px', color: '#0f172a', fontWeight: '800' }}>
                {isEditing ? '🔄 Wax ka beddelka Assignment' : '📝 Soo Gudbinta Assignments (Shaqo-Guri)'}
            </h2>
            
            {message.text && (
                <div style={{ padding: '14px 20px', marginBottom: '25px', borderRadius: '8px', backgroundColor: message.type === 'success' ? '#f0fdf4' : '#fef2f2', color: message.type === 'success' ? '#166534' : '#991b1b', border: `1px solid ${message.type === 'success' ? '#bbf7d0' : '#fecaca'}`, fontWeight: '600' }}>
                    {message.text}
                </div>
            )}

            {/* NOTEOO MUHIIM AH: Xeerarka Guud */}
            {/* <div style={{ backgroundColor: '#fffbeb', border: '1px solid #fef3c7', padding: '15px 20px', borderRadius: '12px', marginBottom: '25px', color: '#b45309' }}>
                <strong style={{ display: 'block', marginBottom: '5px' }}>⚠️ Xeerka Akadeemiyada (Rules & Regulations):</strong>
                <p style={{ margin: 0, fontSize: '13.5px', lineHeight: '1.5' }}>
                    Fadlan hubi in shaqo kasta oo la soo dhigayo ay waafaqsan tahay shuruucda dugsiga. Ardayda waxaa ka reebban koobiga tooska ah (**Plagiarism**). Mashaariicda waaweyn (sida mashaariicda cilmi-baadhista ee Word) waa inay raacaan hab-raaca qaabaynta rasmiga ah.
                </p>
            </div> */}

            {/* FORM CARD */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', backgroundColor: '#ffffff', padding: '35px', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '45px' }}>
                
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '20px' }}>
                    <div>
                        <label style={styles.label}>Cinwaanka (Title):</label>
                        <input type="text" name="title" value={formData.title} onChange={handleChange} style={styles.input} required placeholder="Tusaale: Word Research Project" />
                    </div>

                    <div>
                        <label style={styles.label}>Maalinta la rabo (Due Date):</label>
                        <input type="date" name="dueDate" value={formData.dueDate} onChange={handleChange} style={styles.input} required />
                    </div>

                    <div>
                        <label style={styles.label}>Dhibcaha (Max Points):</label>
                        <input type="number" name="maxPoints" value={formData.maxPoints} onChange={handleChange} style={styles.input} placeholder="Tusaale: 10, 20, 50..." />
                    </div>
                </div>

                <div>
                    <label style={styles.label}>Dooro Casharka (Class - Subject):</label>
                    <select name="classSubjectId" value={formData.classSubjectId} onChange={handleChange} style={styles.input} required>
                        <option value="">-- Dooro Cashar --</option>
                        {classSubjects.map((cs, idx) => {
                            const currentClass = cs.Class?.className || cs.className || `Class ${cs.classId || idx + 1}`;
                            const currentSubject = cs.Subject?.subjectName || cs.subjectName || `Subject ${cs.subjectId || ''}`;
                            
                            return (
                                <option key={cs.classSubjectId || `cs-${idx}`} value={cs.classSubjectId}>
                                    {currentClass} — {currentSubject}
                                </option>
                            );
                        })}
                    </select>
                </div>

                <div>
                    <label style={styles.label}>Faahfaahinta Shaqada iyo Xeerarka (Description & Rules):</label>
                    <textarea name="description" value={formData.description} onChange={handleChange} style={{ ...styles.input, height: '100px', resize: 'vertical' }} placeholder="Halkan ku qor faahfaahinta shaqada iyo sharciyada adag ee ardayda laga rabo..." />
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    {isEditing && (
                        <button type="button" onClick={() => { setIsEditing(false); setFormData({ title: '', description: '', classSubjectId: '', dueDate: '', maxPoints: '' }); }} style={{ ...styles.button, backgroundColor: '#fff', color: '#475569', border: '1px solid #cbd5e1', width: '120px' }}>
                            Cancel
                        </button>
                    )}
                    <button type="submit" disabled={loading} style={{ ...styles.button, backgroundColor: isEditing ? '#10b981' : '#28a745', width: '200px' }}>
                        {loading ? 'Gudbinayaa...' : isEditing ? 'Save Changes 🔄' : 'Post Assignment 🚀'}
                    </button>
                </div>
            </form>

            {/* TABLE CARD */}
            <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <h3 style={{ marginBottom: '20px', color: '#0f172a' }}>Liiska Assignment-yada la Soo Dhigay</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                                <th style={styles.th}>Cinwaanka</th>
                                <th style={styles.th}>Fasalka iyo Maaddada</th>
                                <th style={styles.th}>Macallinka Dhigay (Saddexan) 👤</th>
                                <th style={styles.th}>Faahfaahinta & Shuruudaha 📄</th> {/* 🔥 Tiirkii sanduuqa sharraxaadda camal sxb */}
                                <th style={styles.th}>Due Date</th>
                                <th style={styles.th}>Dhibcaha</th>
                                <th style={{ ...styles.th, textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assignments.length > 0 ? (
                                assignments.map((item, index) => {
                                    const classSubjectText = getClassSubjectName(item.classSubjectId);
                                    const fullTeacherName = getTeacherFullName(item.classSubjectId, item); // 🔥 Magaca oo saddexan
                                    const displayMarks = item.maxPoints !== undefined && item.maxPoints !== null ? item.maxPoints : 0;

                                    return (
                                        <tr key={item.assignmentId || index} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                            <td style={{ ...styles.td, fontWeight: '600', color: '#1e293b' }}>{item.title}</td>
                                            <td style={styles.td}>
                                                <span style={styles.badgeClass}>{classSubjectText}</span>
                                            </td>
                                            {/* 👤 Halkaan waxaa ka muuqanaya Magaca oo saddexan hadda */}
                                            <td style={{ ...styles.td, color: '#334155', fontWeight: '600', fontSize: '13.5px' }}>
                                                👨‍🏫 {fullTeacherName}
                                            </td>
                                            {/* 🔥 Sanduuqa Yar ee Faahfaahinta (Sida Comment-ka camal) sxb */}
                                            <td style={{ ...styles.td, maxWidth: '280px' }}>
                                                <div style={styles.commentBox}>
                                                    {item.description ? item.description : <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Faahfaahin laguma darin sxb.</span>}
                                                </div>
                                            </td>
                                            <td style={styles.td}>{item.dueDate ? item.dueDate.substring(0, 10) : ''}</td>
                                            <td style={styles.td}>
                                                <span style={styles.badgeMarks}>{displayMarks} Dhibco</span>
                                            </td>
                                            <td style={{ ...styles.td, textAlign: 'center' }}>
                                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                                                    
                                                    {!isEditing && (
                                                        <button onClick={() => handleEdit(item)} style={styles.btnEdit}>Edit ✏️</button>
                                                    )}

                                                    {deleteConfirmId === item.assignmentId ? (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', backgroundColor: '#fef2f2', padding: '4px 8px', borderRadius: '6px', border: '1px solid #fee2e2' }}>
                                                            <span style={{ fontSize: '11px', color: '#991b1b', fontWeight: '700' }}>Hubaal?</span>
                                                            <button onClick={() => { handleDelete(item.assignmentId); setDeleteConfirmId(null); }} style={{ ...styles.btnInlineAction, backgroundColor: '#ef4444', color: 'white' }}>Yes</button>
                                                            <button onClick={() => setDeleteConfirmId(null)} style={{ ...styles.btnInlineAction, backgroundColor: '#94a3b8', color: 'white' }}>No</button>
                                                        </div>
                                                    ) : (
                                                        <button onClick={() => setDeleteConfirmId(item.assignmentId)} style={styles.btnDelete}>Delete 🗑️</button>
                                                    )}

                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '35px', color: '#94a3b8' }}>Wali wax assignment ah lama soo dhigin sxb.</td>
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
    input: { width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '15px', boxSizing: 'border-box', color: '#1f2937' },
    button: { padding: '12px', color: 'white', border: 'none', borderRadius: '8px', fontSize: '15px', cursor: 'pointer', fontWeight: '600' },
    th: { padding: '14px 16px', color: '#475569', fontSize: '13px', fontWeight: '600', backgroundColor: '#f8fafc' },
    td: { padding: '14px 16px', color: '#475569', fontSize: '14px', verticalAlign: 'middle' },
    badgeClass: { backgroundColor: '#e0f2fe', color: '#0369a1', padding: '6px 10px', borderRadius: '6px', fontSize: '13px', fontWeight: '600', display: 'inline-block' },
    badgeMarks: { backgroundColor: '#f0fdf4', color: '#166534', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' },
    commentBox: { backgroundColor: '#f1f5f9', borderLeft: '4px solid #64748b', padding: '8px 12px', borderRadius: '4px', fontSize: '12.5px', color: '#334155', maxHeight: '75px', overflowY: 'auto', lineHeight: '1.4' }, // 🔥 Habaynta sanduuqa yar ee comment-ka camal sxb
    btnEdit: { padding: '6px 12px', backgroundColor: '#fef08a', color: '#854d0e', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' },
    btnDelete: { padding: '6px 12px', backgroundColor: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' },
    btnInlineAction: { padding: '3px 8px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '700', fontSize: '11px' }
};

export default AssignmentPage;