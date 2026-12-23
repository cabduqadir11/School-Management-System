import React, { useState, useEffect } from 'react';
import axios from 'axios';

const UserManagement = () => {
    const [staffUsers, setStaffUsers] = useState([]); 
    const [availableStudents, setAvailableStudents] = useState([]); 
    const [availableTeachers, setAvailableTeachers] = useState([]); 
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('All');
    
    // --- STATUS MESSAGES & ALERTS ---
    const [toast, setToast] = useState({ show: false, type: '', text: '' });

    const showToast = (text, type = 'success') => {
        setToast({ show: true, type, text });
        setTimeout(() => setToast({ show: false, type: '', text: '' }), 4000);
    };
    
    // --- MODALS CONTROL ---
    const [showPickerModal, setShowPickerModal] = useState(false); 
    const [pickerRole, setPickerRole] = useState(''); 
    const [showStaffModal, setShowStaffModal] = useState(false); 
    const [modalRole, setModalRole] = useState(''); 

    // --- CUSTOM DELETE CONFIRMATION MODAL STATE ---
    const [deleteModal, setDeleteModal] = useState({ show: false, userId: null });

    // --- FORM STATES FOR CREATING STAFF ---
    const [staffData, setStaffData] = useState({ firstName: '', middleName: '', lastName: '', email: '', password: '' });
    const [selectedFile, setSelectedFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    // --- CHECKBOX SELECTED IDs FOR BULK SELECTION ---
    const [selectedUserIds, setSelectedUserIds] = useState([]);

    // --- VIEW PROFILE MODAL ---
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [viewingUser, setViewingUser] = useState(null);

    // --- EDITING STATE ---
    const [isEditing, setIsEditing] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [editFormData, setEditFormData] = useState({ email: '', newPassword: '' });

    // 1. GET ALL STAFF USERS & FIX FILTERING
    const fetchStaffUsers = async () => {
        setLoading(true);
        try {
            const res = await axios.get('http://localhost:5000/api/users');
            const rawUsers = res.data.data || res.data || [];
            setStaffUsers(rawUsers);
            
            // 🛠️ SAXIDDA ARDAYDA IYO MACALIMIINTA: Waxaan ka dhignay lowerCase() si haddii "Student" ama "student" ay tahayba u qabato
            const students = rawUsers.filter(u => u.role && u.role.toLowerCase() === 'student');
            const teachers = rawUsers.filter(u => u.role && u.role.toLowerCase() === 'teacher');
            
            setAvailableStudents(students);
            setAvailableTeachers(teachers);
            
        } catch (error) {
            showToast('Waa la waayay liiska nidaamka StaffUser sxb!', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStaffUsers();
    }, []);

    // 🕒 2. SAXIDDA LAST ACTIVE (Fallback Fields)
    const formatLastActive = (user) => {
        // Haddii backend-ka uu isticmaalo lastActive, lastSeen, ama updatedAt mid kasta ha ahaadee waa qabanayaa sxb
        const lastSeen = user.lastActive || user.lastSeen || user.updatedAt;
        
        if (!lastSeen) return '🔴 Never';
        const now = new Date();
        const diff = now - new Date(lastSeen);
        
        if (diff < 0) return '🟢 Just now'; 
        
        const mins = Math.floor(diff / 60000);
        const hours = Math.floor(mins / 60);
        const days = Math.floor(hours / 24);

        if (mins < 1) return '🟢 Just now';
        if (mins < 60) return `🟢 ${mins} mins ago`;
        if (hours < 24) return `🕒 ${hours} hours ago`;
        return `📅 ${days} days ago`;
    };

    // 📸 3. SAXIDDA SAWIRKA URL-KIISA GUDUHA FRONTEND-KA
    const renderUserPhoto = (user) => {
        if (!user || !user.photo) {
            return `https://ui-avatars.com/api/?name=${user?.firstName || 'U'}&background=random&color=fff&bold=true`;
        }
        
        // Haddii uu yahay full URL (http://...) toos u daa, haddii kale ku dhowr waddada saxda ah ee server-ka
        if (user.photo.startsWith('http')) {
            return user.photo;
        }
        
        // Haddii uu ku bilaawdo '/' iyo haddii kalaba waa la hubinayaa
        const cleanPath = user.photo.startsWith('/') ? user.photo : `/${user.photo}`;
        return `http://localhost:5000${cleanPath}`;
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    // 2. PATCH: TOGGLE STATUS
    const handleToggleStatus = async (id, currentStatus) => {
        const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
        try {
            const res = await axios.patch(`http://localhost:5000/api/users/${id}/status`, { status: nextStatus });
            if (res.data.success || res.status === 200) {
                showToast('Status-ka StaffUser si toos ah ayaa loo beddelay! 🔄');
                fetchStaffUsers();
            }
        } catch (error) {
            showToast('Waa ku guuldareystay beddelidda status-ka.', 'error');
        }
    };

    // 3. DELETE: CUSTOM CONFIRMED
    const triggerDeleteClick = (id) => {
        setDeleteModal({ show: true, userId: id });
    };

    const executeDeleteUser = async () => {
        try {
            const res = await axios.delete(`http://localhost:5000/api/users/${deleteModal.userId}`);
            if (res.data.success || res.status === 200) {
                showToast('Koontada si guul leh ayaa nidaamka looga saaray! 🗑️');
                setDeleteModal({ show: false, userId: null });
                fetchStaffUsers();
            }
        } catch (error) {
            showToast('Cilad baa dhacday marka la tirtirayay StaffUser.', 'error');
            setDeleteModal({ show: false, userId: null });
        }
    };

    const handleCheckboxToggle = (userId) => {
        if (selectedUserIds.includes(userId)) {
            setSelectedUserIds(selectedUserIds.filter(id => id !== userId));
        } else {
            setSelectedUserIds([...selectedUserIds, userId]);
        }
    };

    // 4. POST: BULK ACTIVATE
    const handleAddSelectedUsers = async () => {
        if (selectedUserIds.length === 0) {
            showToast('Fadlan calaamadi ugu yaraan hal qof sxb! 🎯', 'error');
            return;
        }
        try {
            const res = await axios.post('http://localhost:5000/api/users/bulk-activate', { 
                userIds: selectedUserIds,
                role: pickerRole 
            });
            if (res.data.success) {
                showToast(`Dhammaan wixii aad dooratay si guul leh ayaa loo wada hawlgaliyay! 🎉`);
                setShowPickerModal(false);
                setSelectedUserIds([]);
                fetchStaffUsers();
            }
        } catch (error) {
            showToast('Cilad baa dhacday marka dadka la wada hawlgalinayay.', 'error');
        }
    };

    // 5. POST: CREATE NEW STAFF USER
    const handleStaffSubmit = async (e) => {
        e.preventDefault();
        try {
            const postData = new FormData();
            Object.keys(staffData).forEach(key => postData.append(key, staffData[key]));
            postData.append('role', modalRole);
            
            if (selectedFile) postData.append('photo', selectedFile);

            const res = await axios.post('http://localhost:5000/api/users/create', postData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.status === 200 || res.status === 201) {
                showToast(`Koontada rasmiga ah ee ${modalRole} si guul leh ayaa loo kaydiyay! 👑`);
                setShowStaffModal(false);
                setSelectedFile(null);
                setImagePreview(null);
                setStaffData({ firstName: '', middleName: '', lastName: '', email: '', password: '' });
                fetchStaffUsers();
            }
        } catch (error) {
            showToast('Waa ku guuldareystay diiwaangelinta koontada.', 'error');
        }
    };

    const handleEditClick = (user) => {
        setIsEditing(true);
        setEditingUser(user);
        setEditFormData({ email: user.email || '', newPassword: '' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // 6. PUT: UPDATE LOGIN INFO
    const handleUpdateUser = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.put(`http://localhost:5000/api/users/${editingUser.id}`, {
                email: editFormData.email,
                password: editFormData.newPassword
            });
            if (res.data.success || res.status === 200) {
                showToast('Gmail-kii iyo Password-kii si guul leh ayaa loo cusbooneysiiyay! 🔄');
                setIsEditing(false);
                fetchStaffUsers(); 
            }
        } catch (error) {
            showToast('Cilad baa dhacday marka la cusboonaysiinayay xogta!', 'error');
        }
    };

    const filteredUsers = staffUsers.filter(user => {
        const fullName = `${user.firstName || ''} ${user.middleName || ''} ${user.lastName || ''}`.toLowerCase();
        const matchesSearch = fullName.includes(searchQuery.toLowerCase()) || (user.email && user.email.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesRole = roleFilter === 'All' ? true : user.role?.toLowerCase() === roleFilter.toLowerCase();
        return matchesSearch && matchesRole;
    });

    const handleExportCSV = () => {
        if (filteredUsers.length === 0) return;
        const headers = ['Full Name', 'Email', 'Role', 'Status', 'Last Active', 'Joined Date\n'];
        const rows = filteredUsers.map(u => [
            `"${u.firstName || ''} ${u.lastName || ''}"`,
            `"${u.email || ''}"`,
            `"${u.role || ''}"`,
            `"${u.status || 'Active'}"`,
            `"${u.lastActive ? new Date(u.lastActive).toLocaleString() : 'N/A'}"`,
            `"${u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}"`
        ].join(','));
        
        const csvContent = "data:text/csv;charset=utf-8," + headers.join(',') + rows.join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "Staff_User_Report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const pickerList = pickerRole === 'student' ? availableStudents : availableTeachers;

    const getRoleBadgeStyle = (role) => {
        switch(role?.toLowerCase()) {
            case 'admin': return { backgroundColor: '#fef3c7', color: '#92400e' };
            case 'teacher': return { backgroundColor: '#dbeafe', color: '#1e40af' };
            case 'accountant': return { backgroundColor: '#fae8ff', color: '#86198f' };
            case 'super_user': return { backgroundColor: '#e0f2fe', color: '#0369a1' }; 
            case 'director': return { backgroundColor: '#dcfce7', color: '#15803d' }; 
            default: return { backgroundColor: '#f1f5f9', color: '#334155' };
        }
    };

    const styles = {
        btnSecondary: { padding: '10px 18px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', color: '#334155', fontSize: '14px' },
        btnPrimary: { padding: '10px 18px', border: 'none', backgroundColor: '#2563eb', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', color: '#ffffff', fontSize: '14px' },
        btnPrimarySelect: { padding: '10px 18px', border: 'none', backgroundColor: '#2563eb', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', color: '#ffffff', fontSize: '14px', outline: 'none' },
        cardContainer: { backgroundColor: '#ffffff', padding: '25px', borderRadius: '12px', boxShadow: '0 1px 3px 0 rgba(0,0,0,0.1)', marginBottom: '30px', border: '1px solid #e2e8f0' },
        label: { display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600', color: '#475569' },
        inputForm: { width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
        inputSearch: { flex: 1, padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', backgroundColor: '#ffffff', outline: 'none' },
        selectDropdown: { padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', backgroundColor: '#ffffff', outline: 'none', minWidth: '220px' },
        tableCard: { backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: '0 1px 3px 0 rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', overflow: 'hidden' },
        th: { padding: '16px 20px', fontSize: '13px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' },
        td: { padding: '16px 20px', borderBottom: '1px solid #f1f5f9', fontSize: '14px', verticalAlign: 'middle' },
        trHover: { transition: 'background-color 0.2s' },
        badgeRole: { padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '600', display: 'inline-block', textTransform: 'capitalize' },
        badgeStatus: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '5px' },
        actionBtn: { padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', cursor: 'pointer', fontSize: '13px', fontWeight: '500', color: '#334155' },
        modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 },
        modalContent: { backgroundColor: '#ffffff', width: '500px', padding: '30px', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', position: 'relative', boxSizing: 'border-box' },
        closeX: { border: 'none', backgroundColor: 'transparent', fontSize: '24px', cursor: 'pointer', color: '#64748b' }
    };

    return (
        <div style={{ padding: '30px 40px', maxWidth: '1440px', margin: '0 auto', fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh', position: 'relative' }}>
            
            {/* TOAST NOTIFICATION */}
            {toast.show && (
                <div style={{ position: 'fixed', top: '25px', right: '25px', zIndex: 2000, padding: '14px 24px', borderRadius: '12px', backgroundColor: toast.type === 'success' ? '#059669' : '#dc2626', color: '#ffffff', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)', fontWeight: '600', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span>{toast.type === 'success' ? '🚀' : '⚠️'}</span>
                    {toast.text}
                </div>
            )}

            {/* HEADER */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px' }}>
                <div>
                    <h1 style={{ margin: 0, color: '#0f172a', fontWeight: '700', fontSize: '28px', letterSpacing: '-0.5px' }}>StaffUser Management Dashboard</h1>
                    <p style={{ margin: '5px 0 0 0', color: '#64748b', fontSize: '14px' }}>Maamul xogta iyo doorarka dynamic-ga ah.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={handleExportCSV} style={styles.btnSecondary}>📤 Export Report</button>
                    
                    <select 
                        onChange={(e) => {
                            const val = e.target.value;
                            if (val === 'student' || val === 'teacher') {
                                setPickerRole(val);
                                setSelectedUserIds([]);
                                setShowPickerModal(true); 
                            } else if (val) {
                                setModalRole(val);
                                setShowStaffModal(true); 
                            }
                            e.target.value = '';
                        }}
                        style={styles.btnPrimarySelect}
                    >
                        <option value="">＋ Add New / Diwaangeli</option>
                        <option value="student">👤 Add Student (Dooro Checkbox 🗹)</option>
                        <option value="teacher">👨‍🏫 Add Teacher (Dooro Checkbox 🗹)</option>
                        <option value="super_user">🛠️ Create Super User (Attendance)</option>
                        <option value="director">🎯 Create Director (Exam Form)</option>
                        <option value="admin">👑 Create New Admin Form</option>
                        <option value="accountant">💰 Create New Accountant Form</option>
                    </select>
                </div>
            </div>

            {/* EDIT STAFF USER FORM */}
            {isEditing && (
                <div style={styles.cardContainer}>
                    <h3 style={{ margin: '0 0 20px 0', color: '#0f172a', fontSize: '18px' }}>🔄 Beddel Gmail ama Password-ka: <span style={{ color: '#2563eb' }}>{editingUser?.firstName} {editingUser?.lastName}</span></h3>
                    <form onSubmit={handleUpdateUser}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '25px' }}>
                            <div>
                                <label style={styles.label}>Email Address</label>
                                <input type="email" value={editFormData.email} onChange={(e) => setEditFormData({...editFormData, email: e.target.value})} style={styles.inputForm} required />
                            </div>
                            <div>
                                <label style={styles.label}>Password-ka Cusub</label>
                                <input type="password" placeholder="Geli password cusub..." value={editFormData.newPassword} onChange={(e) => setEditFormData({...editFormData, newPassword: e.target.value})} style={styles.inputForm} required />
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                            <button type="button" onClick={() => setIsEditing(false)} style={styles.btnSecondary}>Cancel</button>
                            <button type="submit" style={styles.btnPrimary}>Update Login Info</button>
                        </div>
                    </form>
                </div>
            )}

            {/* CONTROLS BAR */}
            <div style={{ display: 'flex', gap: '15px', marginBottom: '25px' }}>
                <input type="text" placeholder="Ku raadi magac ama email kasta..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={styles.inputSearch} />
                <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={styles.selectDropdown}>
                    <option value="All">All Department Roles</option>
                    <option value="student">Students (Ardayda)</option>
                    <option value="teacher">Teachers (Macalimiinta)</option>
                    <option value="super_user">Super Users (Attendance)</option>
                    <option value="director">Directors (Agaasime Exam)</option>
                    <option value="admin">Admins (Maamulka)</option>
                    <option value="accountant">Accountants (Maaliyadda)</option>
                </select>
            </div>

            {/* MAIN DASHBOARD TABLE */}
            <div style={styles.tableCard}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>
                            <th style={{ ...styles.th, borderTopLeftRadius: '12px' }}>Full Name & Profile</th>
                            <th style={styles.th}>Email Address</th>
                            <th style={styles.th}>Role / Doorka</th>
                            <th style={styles.th}>Last Active</th>
                            <th style={styles.th}>Joined Date</th>
                            <th style={styles.th}>Account Status</th>
                            <th style={{ ...styles.th, textAlign: 'center', borderTopRightRadius: '12px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>Waqti yar sug, xogta baa la soo kicinayaa sxb...</td></tr>
                        ) : filteredUsers.map((user, idx) => {
                            const badgeStyle = getRoleBadgeStyle(user.role);
                            return (
                                <tr key={user.id || idx} style={styles.trHover}>
                                    <td style={styles.td}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            {/* 📸 Wuxuu isticmaalayaa function-ka cusub ee la saxay */}
                                            <img src={renderUserPhoto(user)} alt="Avatar" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #e2e8f0' }} />
                                            <span style={{ fontWeight: '600', color: '#1e293b' }}>{`${user.firstName || ''} ${user.lastName || ''}`}</span>
                                        </div>
                                    </td>
                                    <td style={{ ...styles.td, color: '#475569' }}>{user.email}</td>
                                    <td style={styles.td}>
                                        <span style={{ ...styles.badgeRole, ...badgeStyle }}>
                                            {user.role === 'super_user' ? 'Attendance Manager' : user.role === 'director' ? 'Agaasime Exam' : user.role}
                                        </span>
                                    </td>
                                    {/* 🕒 Wuxuu isticmaalayaa formatLastActive-ka cusub */}
                                    <td style={{ ...styles.td, fontWeight: '500' }}>{formatLastActive(user)}</td>
                                    <td style={{ ...styles.td, color: '#475569', fontWeight: '500' }}>
                                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                    </td>
                                    <td style={styles.td}>
                                        <button onClick={() => handleToggleStatus(user.id, user.status || 'Active')} style={{ ...styles.badgeStatus, backgroundColor: user.status === 'Active' ? '#dcfce7' : '#fee2e2', color: user.status === 'Active' ? '#166534' : '#991b1b', border: 'none', cursor: 'pointer' }}>
                                            ● {user.status || 'Active'}
                                        </button>
                                    </td>
                                    <td style={{ ...styles.td, textAlign: 'center' }}>
                                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                            <button onClick={() => { setViewingUser(user); setShowProfileModal(true); }} style={styles.actionBtn}>👁️ View</button>
                                            <button onClick={() => handleEditClick(user)} style={{ ...styles.actionBtn, color: '#2563eb' }}>✏️ Edit</button>
                                            <button onClick={() => triggerDeleteClick(user.id)} style={{ ...styles.actionBtn, color: '#ef4444', backgroundColor: '#fef2f2' }}>🗑️ Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* --- POPUP 1: CHECKBOX BULK PICKER --- */}
            {showPickerModal && (
                <div style={styles.modalOverlay}>
                    <div style={{ ...styles.modalContent, width: '750px' }}> 
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ margin: 0, color: '#0f172a', fontWeight: '700', textTransform: 'capitalize' }}>
                                🎯 Dooro {pickerRole === 'student' ? 'Ardayda' : 'Macalimiinta'} aad rabto inaad firfircoonayso
                            </h3>
                            <button onClick={() => setShowPickerModal(false)} style={styles.closeX}>&times;</button>
                        </div>

                        <div style={{ maxHeight: '350px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '12px', marginBottom: '20px' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead style={{ backgroundColor: '#f1f5f9', position: 'sticky', top: 0, zIndex: 10 }}>
                                    <tr>
                                        <th style={{ padding: '12px', width: '50px', textAlign: 'center' }}>Select</th>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>Profile Wejiga</th>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>Full Name</th>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>Email Address</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pickerList.length === 0 ? (
                                        <tr><td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>Wax kayd ah oo nidaamka ku jiro oo doorkaan ah lama hayo sxb.</td></tr>
                                    ) : pickerList.map(user => {
                                        return (
                                            <tr key={user.id} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: selectedUserIds.includes(user.id) ? '#f0fdf4' : 'transparent' }}>
                                                <td style={{ padding: '12px', textAlign: 'center' }}>
                                                    <input 
                                                        type="checkbox" 
                                                        checked={selectedUserIds.includes(user.id)}
                                                        onChange={() => handleCheckboxToggle(user.id)}
                                                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                                    />
                                                </td>
                                                <td style={{ padding: '12px' }}>
                                                    <img src={renderUserPhoto(user)} alt="User Avatar" style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #cbd5e1' }} />
                                                </td>
                                                <td style={{ padding: '12px', fontWeight: '600', color: '#1e293b' }}>{user.firstName} {user.lastName}</td>
                                                <td style={{ padding: '12px', color: '#64748b' }}>{user.email}</td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                            <button onClick={() => setShowPickerModal(false)} style={styles.btnSecondary}>Xidh</button>
                            <button onClick={handleAddSelectedUsers} style={{ ...styles.btnPrimary, backgroundColor: '#059669' }}>
                                ✅ Add Selected ({selectedUserIds.length})
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- POPUP 2: CREATE SAFE STAFF USER FORM --- */}
            {showStaffModal && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modalContent}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ margin: 0, textTransform: 'capitalize', fontSize: '20px', color: '#0f172a', fontWeight: '700' }}>
                                Abuur Koonto <span style={{ color: '#2563eb' }}>{modalRole === 'super_user' ? 'Attendance Manager' : modalRole === 'director' ? 'Agaasime Exam' : modalRole}</span> Cusub
                            </h3>
                            <button onClick={() => { setShowStaffModal(false); setImagePreview(null); setSelectedFile(null); }} style={styles.closeX}>&times;</button>
                        </div>
                        <form onSubmit={handleStaffSubmit}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '15px', border: '2px dashed #cbd5e1', borderRadius: '12px', backgroundColor: '#f8fafc', marginBottom: '15px' }}>
                                {imagePreview ? (
                                    <img src={imagePreview} alt="Preview" style={{ width: '75px', height: '75px', borderRadius: '50%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ fontSize: '24px' }}>📷</div>
                                )}
                                <label style={{ cursor: 'pointer', color: '#2563eb', fontSize: '13px', marginTop: '5px', fontWeight: '600' }}>
                                    Upload image
                                    <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
                                </label>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                                <div><label style={styles.label}>First Name</label><input type="text" style={styles.inputForm} required value={staffData.firstName} onChange={(e) => setStaffData({...staffData, firstName: e.target.value})} /></div>
                                <div><label style={styles.label}>Last Name</label><input type="text" style={styles.inputForm} required value={staffData.lastName} onChange={(e) => setStaffData({...staffData, lastName: e.target.value})} /></div>
                            </div>
                            <div style={{ marginBottom: '12px' }}>
                                <label style={styles.label}>Email Address</label>
                                <input type="email" style={styles.inputForm} required placeholder="user@school.com" value={staffData.email} onChange={(e) => setStaffData({...staffData, email: e.target.value})} />
                            </div>
                            <div style={{ marginBottom: '20px' }}>
                                <label style={styles.label}>Login Password</label>
                                <input type="password" placeholder="Password adag u samee..." style={styles.inputForm} required value={staffData.password} onChange={(e) => setStaffData({...staffData, password: e.target.value})} />
                            </div>
                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={() => setShowStaffModal(false)} style={styles.btnSecondary}>Cancel</button>
                                <button type="submit" style={styles.btnPrimary}>Save Safe StaffUser</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- MODAL 3: PROFILE CARD --- */}
            {showProfileModal && viewingUser && (
                <div style={styles.modalOverlay}>
                    <div style={{ ...styles.modalContent, width: '420px', textAlign: 'center' }}>
                        <img src={renderUserPhoto(viewingUser)} alt="Avatar" style={{ width: '95px', height: '95px', borderRadius: '50%', marginBottom: '12px', objectFit: 'cover' }} />
                        <h3 style={{ margin: '0 0 5px 0', fontSize: '20px' }}>{viewingUser.firstName} {viewingUser.lastName}</h3>
                        <span style={{ ...styles.badgeRole, ...getRoleBadgeStyle(viewingUser.role) }}>{viewingUser.role}</span>
                        <div style={{ marginTop: '25px', textAlign: 'left', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '10px', backgroundColor: '#f8fafc', padding: '15px', borderRadius: '10px' }}>
                            <div><b>📧 Email:</b> {viewingUser.email}</div>
                            <div><b>🟢 Status:</b> {viewingUser.status || 'Active'}</div>
                            <div><b>📅 Joined Date:</b> {viewingUser.createdAt ? new Date(viewingUser.createdAt).toLocaleDateString() : 'N/A'}</div>
                        </div>
                        <button onClick={() => setShowProfileModal(false)} style={{ ...styles.btnSecondary, marginTop: '25px', width: '100%' }}>Close Profile</button>
                    </div>
                </div>
            )}

            {/* --- POPUP 4: CUSTOM MODAL CONFIRMATION FOR DELETE --- */}
            {deleteModal.show && (
                <div style={styles.modalOverlay}>
                    <div style={{ ...styles.modalContent, width: '400px', textAlign: 'center', padding: '25px' }}>
                        <div style={{ fontSize: '45px', marginBottom: '10px' }}>⚠️</div>
                        <h3 style={{ margin: '0 0 10px 0', color: '#0f172a', fontWeight: '700' }}>Ma hubaal baa sxb?</h3>
                        <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 25px 0', lineHeight: '1.5' }}>
                            Miyaad xaqiijinaysaa inaad gabi ahaanba tirtirto koontadan StaffUser?
                        </p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button onClick={() => setDeleteModal({ show: false, userId: null })} style={styles.btnSecondary}>Haddaynu joogno</button>
                            <button onClick={executeDeleteUser} style={{ ...styles.btnPrimary, backgroundColor: '#dc2626' }}>Haa, Tirtir 🗑️</button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default UserManagement;