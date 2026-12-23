import React, { useState } from 'react';
import axios from 'axios';

const StaffForm = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        middleName: '',
        lastName: '',
        email: '',
        password: '',
        role: 'student'
    });
    const [profileImage, setProfileImage] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setProfileImage(e.target.files[0]); // Qabo faylka sawirka ah
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Isticmaal FormData maadaama sawir binary ah la dirayo sxb
        const data = new FormData();
        data.append('firstName', formData.firstName);
        data.append('middleName', formData.middleName);
        data.append('lastName', formData.lastName);
        data.append('email', formData.email);
        data.append('password', formData.password);
        data.append('role', formData.role);
        
        if (profileImage) {
            data.append('profileImage', profileImage); // Wuxuu ku aaddan yahay multer-ka backend-ka
        }

        try {
            // Hubi in port-ka backend-kaaga uu yahay 5000 iyo dariiqa saxda ah
            const response = await axios.post('http://localhost:5000/api/staffusers/create', data, {
                headers: {
                    'Content-Type': 'multipart/form-data' 
                }
            });

            if (response.data.success) {
                alert(response.data.message);
                // Nadiifi form-ka marka uu guulaysto
                setFormData({ firstName: '', middleName: '', lastName: '', email: '', password: '', role: 'student' });
                setProfileImage(null);
                document.getElementById('fileInput').value = '';
            }
        } catch (error) {
            alert(error.response?.data?.message || 'Diiwaangelintu way fashilantay sxb!');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '500px', margin: '40px auto', padding: '30px', border: '1px solid #e0e0e0', borderRadius: '8px', boxShadow: '0px 4px 10px rgba(0,0,0,0.05)', fontFamily: 'Arial, sans-serif' }}>
            <h3 style={{ textAlign: 'center', marginBottom: '20px', color: '#333' }}>Diiwaangeli Staff / User Cusub</h3>
            
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '15px' }}>
                    <input type="text" name="firstName" value={formData.firstName} placeholder="Magaca Koowaad" onChange={handleChange} required style={inputStyle} />
                </div>
                <div style={{ marginBottom: '15px' }}>
                    <input type="text" name="middleName" value={formData.middleName} placeholder="Magaca Labaad" onChange={handleChange} style={inputStyle} />
                </div>
                <div style={{ marginBottom: '15px' }}>
                    <input type="text" name="lastName" value={formData.lastName} placeholder="Magaca Saddexaad" onChange={handleChange} required style={inputStyle} />
                </div>
                <div style={{ marginBottom: '15px' }}>
                    <input type="email" name="email" value={formData.email} placeholder="Email-ka" onChange={handleChange} required style={inputStyle} />
                </div>
                <div style={{ marginBottom: '15px' }}>
                    <input type="password" name="password" value={formData.password} placeholder="Password-ka" onChange={handleChange} required style={inputStyle} />
                </div>
                
                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Dooro Booska (Role):</label>
                    <select name="role" value={formData.role} onChange={handleChange} style={inputStyle}>
                        <option value="student">Student</option>
                        <option value="teacher">Teacher</option>
                        <option value="admin">Admin</option>
                        <option value="accountant">Accountant</option>
                        <option value="super_user">Super User</option>
                        <option value="director">Director</option>
                    </select>
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Sawirka Profile-ka:</label>
                    <input id="fileInput" type="file" accept="image/*" onChange={handleFileChange} style={{ width: '100%' }} />
                </div>

                <button type="submit" disabled={loading} style={{ width: '100%', padding: '12px', backgroundColor: loading ? '#ccc' : '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}>
                    {loading ? 'Haddaa la kaydinayaa...' : 'Kaydi Xogta'}
                </button>
            </form>
        </div>
    );
};

// Style-ka guud ee input-yada sxb
const inputStyle = {
    width: '100%',
    padding: '10px',
    boxSizing: 'border-box',
    borderRadius: '4px',
    border: '1px solid #ccc',
    fontSize: '15px'
};

export default StaffForm;