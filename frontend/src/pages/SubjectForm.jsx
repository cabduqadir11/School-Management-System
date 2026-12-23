import React, { useState, useEffect } from 'react';
import axios from 'axios';

const SubjectForm = () => {
    const [name, setName] = useState('');
    const [code, setCode] = useState('');
    const [subjects, setSubjects] = useState([]);
    const [message, setMessage] = useState('');

    // Soo jiidashada maadooyinka jira
    const fetchSubjects = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/subjects');
            const data = Array.isArray(res.data) ? res.data : (res.data.subjects || []);
            setSubjects(data);
        } catch (error) {
            console.error("Maadooyinka waa la keeni waayey:", error);
        }
    };

    useEffect(() => {
        fetchSubjects();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        try {
            // ✅ Halkan ayaa laga saxay jidka (Route-ka) sxb! Waxaa loo baddelay /api/subjects si uu ugu tooso POST-ga backend-ka
            const res = await axios.post('http://localhost:5000/api/subjects', { 
                subjectName: name, 
                subjectCode: code 
            });
            
            // Haddii backend-ku uu soo celiyo success ama message caadi ah
            setMessage(res.data.message || "Maadada guul ayay ku dhammaatay! 🎉");
            setName('');
            setCode('');
            fetchSubjects(); // Dib u nasteexo liiska si ay maadada cusub u soo muuqato
        } catch (error) {
            console.error("Qalad baa dhacay marka maadada la kaydinayey:", error);
            setMessage(error.response?.data?.message || "Cilad ayaa dhacday sxb!");
        }
    };

    return (
        <div style={{ maxWidth: '700px', margin: '30px auto', padding: '25px', border: '1px solid #e2e8f0', borderRadius: '16px', backgroundColor: '#fff', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1e293b', marginBottom: '20px' }}>Diiwaangelinta Maadooyinka Cusub 📚</h2>
            <form onSubmit={handleSubmit} style={{ marginBottom: '35px' }}>
                <div style={{ marginBottom: '15px' }}>
                    <label style={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}>Magaca Maadada:</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%', padding: '10px', marginTop: '5px', border: '1px solid #cbd5e1', borderRadius: '8px', outline: 'none' }} required placeholder="Tusaale: Tarbiyada" />
                </div>
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}>Koodhka Maadada (Subject Code):</label>
                    <input type="text" value={code} onChange={(e) => setCode(e.target.value)} style={{ width: '100%', padding: '10px', marginTop: '5px', border: '1px solid #cbd5e1', borderRadius: '8px', outline: 'none' }} required placeholder="Tusaale: BIO101, ARB202" />
                </div>
                <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s' }}>Save Maadada</button>
            </form>

            {message && <p style={{ color: message.includes('guul') || message.includes('Guul') || message.includes('success') ? '#16a34a' : '#dc2626', fontWeight: '600', marginBottom: '20px' }}>{message}</p>}

            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>Liiska Maadooyinka Jira</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px', borderRadius: '12px', overflow: 'hidden' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f8fafc', textAlign: 'left', color: '#64748b', fontSize: '13px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '12px', borderBottom: '2px solid #e2e8f0' }}>ID</th>
                        <th style={{ padding: '12px', borderBottom: '2px solid #e2e8f0' }}>Magaca Maadada</th>
                        <th style={{ padding: '12px', borderBottom: '2px solid #e2e8f0' }}>Koodhka</th>
                    </tr>
                </thead>
                <tbody style={{ fontSize: '14px', color: '#334155' }}>
                    {subjects.map((sub, index) => (
                        <tr key={sub.id || index} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '12px', color: '#94a3b8' }}>{index + 1}</td>
                            <td style={{ padding: '12px', fontWeight: '600' }}>{sub.subjectName || sub.name}</td>
                            <td style={{ padding: '12px' }}><span style={{ backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold' }}>{sub.subjectCode || sub.code}</span></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default SubjectForm;