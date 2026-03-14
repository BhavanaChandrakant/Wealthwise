import { useState, useEffect } from "react";

const API_BASE = "http://localhost:8088/api/profiles";

export default function UserProfile({ user, onBack, onLogout, onProfileUpdate }) {

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: "", type: "" });
    const [activeTab, setActiveTab] = useState("view");

    const [nameForm, setNameForm] = useState({ name: "" });
    const [emailForm, setEmailForm] = useState({ newEmail: "" });
    const [phoneForm, setPhoneForm] = useState({ phone: "" });
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [createForm, setCreateForm] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
    });

    useEffect(() => {
        if (user && user.userId) {
            fetchProfileByUserId(user.userId);
        }
    }, [user]);

    const showMessage = (text, type) => {
        setMessage({ text, type });
        setTimeout(() => setMessage({ text: "", type: "" }), 4000);
    };

    const fetchProfileByUserId = async (userId) => {
        try {
            const res = await fetch(`${API_BASE}/user/${userId}`);
            if (res.ok) {
                const data = await res.json();
                setProfile(data);
            }
        } catch (err) {
            console.log("No profile yet");
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return "Unknown";
        const date = new Date(dateStr);
        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    const createProfile = async () => {
        const uid = user && user.userId ? Number(user.userId) : null;
        if (!uid) return showMessage("User not logged in properly. Please logout and login again.", "error");
        if (!createForm.name.trim()) return showMessage("Name is required", "error");
        if (!createForm.email.trim()) return showMessage("Email is required", "error");
        if (!createForm.password.trim()) return showMessage("Password is required", "error");

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: uid,
                    name: createForm.name.trim(),
                    email: createForm.email.trim(),
                    phone: createForm.phone,
                    password: createForm.password,
                }),
            });
            const text = await res.text();
            if (res.status === 201 || res.ok) {
                setProfile(JSON.parse(text));
                showMessage("Profile saved successfully!", "success");
                setActiveTab("view");
            } else {
                showMessage(text || "Failed to save profile", "error");
            }
        } catch (err) {
            showMessage("Cannot connect to server. Is Spring Boot running on port 8088?", "error");
        }
        setLoading(false);
    };

    const updateName = async () => {
    if (!profile) return showMessage("No profile loaded", "error");
    if (!nameForm.name.trim()) return showMessage("Name cannot be empty", "error");
    setLoading(true);
    try {
        const res = await fetch(`${API_BASE}/${profile.profileId}/name`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: nameForm.name.trim() }),
        });
        const text = await res.text();
        if (res.ok) {
            const updated = JSON.parse(text);
            setProfile(updated);
            onProfileUpdate(updated);  // ✅ THIS LINE SYNCS NAME TO DASHBOARD
            showMessage("Name saved successfully!", "success");
            setNameForm({ name: "" });
        } else {
            showMessage(text || "Failed to update name", "error");
        }
    } catch (err) {
        showMessage("Cannot connect to server", "error");
    }
    setLoading(false);
};

    const updateEmail = async () => {
        if (!profile) return showMessage("No profile loaded", "error");
        if (!emailForm.newEmail.trim()) return showMessage("Email cannot be empty", "error");
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/${profile.profileId}/email`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ newEmail: emailForm.newEmail.trim() }),
            });
            const text = await res.text();
            if (res.ok) {
                setProfile(JSON.parse(text));
                showMessage("Email saved successfully!", "success");
                setEmailForm({ newEmail: "" });
            } else {
                showMessage(text || "Failed to update email", "error");
            }
        } catch (err) {
            showMessage("Cannot connect to server", "error");
        }
        setLoading(false);
    };

    // ✅ NEW — update phone
    const updatePhone = async () => {
        if (!profile) return showMessage("No profile loaded", "error");
        if (!phoneForm.phone.trim()) return showMessage("Phone cannot be empty", "error");
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/${profile.profileId}/phone`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: phoneForm.phone.trim() }),
            });
            const text = await res.text();
            if (res.ok) {
                setProfile(JSON.parse(text));
                showMessage("Phone saved successfully!", "success");
                setPhoneForm({ phone: "" });
            } else {
                showMessage(text || "Failed to update phone", "error");
            }
        } catch (err) {
            showMessage("Cannot connect to server", "error");
        }
        setLoading(false);
    };

    const updatePassword = async () => {
        if (!profile) return showMessage("No profile loaded", "error");
        if (!passwordForm.currentPassword) return showMessage("Enter current password", "error");
        if (passwordForm.newPassword !== passwordForm.confirmPassword)
            return showMessage("Passwords do not match", "error");
        if (passwordForm.newPassword.length < 6)
            return showMessage("Min 6 characters required", "error");
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/${profile.profileId}/password`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(passwordForm),
            });
            const text = await res.text();
            if (res.ok) {
                showMessage(text || "Password saved!", "success");
                setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
            } else {
                showMessage(text || "Failed", "error");
            }
        } catch (err) {
            showMessage("Cannot connect to server", "error");
        }
        setLoading(false);
    };

    return (
        <div style={styles.page}>
            <nav style={styles.navbar}>
                <span style={styles.logo}>WealthWise</span>
                <div style={styles.navLinks}>
                    {["Home", "Features", "Investment Tools", "About", "Contact"].map((l) => (
                        <a key={l} href="#" style={styles.navLink}>{l}</a>
                    ))}
                </div>
                <div style={styles.navRight}>
                    <button style={styles.backBtn} onClick={onBack}>Back to Dashboard</button>
                    <button style={styles.logoutBtn} onClick={onLogout}>Logout</button>
                </div>
            </nav>

            <div style={styles.container}>
                <h1 style={styles.pageTitle}>My <span style={styles.green}>Profile</span></h1>
                <p style={styles.subtitle}>Manage your personal details securely</p>

                {message.text && (
                    <div style={{
                        ...styles.banner,
                        background: message.type === "success" ? "#1a3a2a" : "#3a1a1a",
                        borderColor: message.type === "success" ? "#22c55e" : "#ef4444",
                        color: message.type === "success" ? "#22c55e" : "#ef4444",
                    }}>
                        {message.text}
                    </div>
                )}

                {profile ? (
                    <div style={styles.profileCard}>
                        <div style={styles.avatar}>{profile.name?.charAt(0).toUpperCase()}</div>
                        <div style={styles.profileInfo}>
                            <div style={styles.profileName}>{profile.name}</div>
                            <div style={styles.profileEmail}>{profile.email}</div>
                            <div style={styles.profileMeta}>
                                {profile.phone || "No phone added"} &nbsp;|&nbsp;
                                Member since {formatDate(profile.createdDate)}
                            </div>
                        </div>
                        <div style={styles.badge}>Active</div>
                    </div>
                ) : (
                    <div style={styles.noProfile}>
                        <p style={{ color: "#888" }}>
                            {loading ? "Loading..." : "No profile found. Use the Edit Profile tab below."}
                        </p>
                    </div>
                )}

                {/* TABS — no emojis */}
                <div style={styles.tabBar}>
                    {[
                        { key: "view",     label: "View" },
                        { key: "create",   label: "Edit Profile" },
                        { key: "name",     label: "Name" },
                        { key: "email",    label: "Email" },
                        { key: "phone",    label: "Phone" },
                        { key: "password", label: "Password" },
                    ].map(({ key, label }) => (
                        <button
                            key={key}
                            style={{ ...styles.tab, ...(activeTab === key ? styles.activeTab : {}) }}
                            onClick={() => setActiveTab(key)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <div style={styles.card}>

                    {/* VIEW TAB */}
                    {activeTab === "view" && (
                        <div>
                            <h2 style={styles.cardTitle}>Profile Details</h2>
                            {profile ? (
                                <div style={styles.detailGrid}>
                                    {[
                                        { label: "Full Name",    value: profile.name },
                                        { label: "Email",        value: profile.email },
                                        { label: "Phone",        value: profile.phone || "Not set" },
                                        { label: "Member Since", value: formatDate(profile.createdDate) },
                                    ].map(({ label, value }) => (
                                        <div key={label} style={styles.detailRow}>
                                            <span style={styles.detailLabel}>{label}</span>
                                            <span style={styles.detailValue}>{value}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p style={styles.emptyText}>No profile found. Use Edit Profile tab to get started.</p>
                            )}
                        </div>
                    )}

                    {/* EDIT PROFILE TAB — replaces Create */}
                    {activeTab === "create" && (
                        <div>
                            <h2 style={styles.cardTitle}>Edit Profile</h2>
                            <p style={{ color: "#888", fontSize: "13px", marginBottom: "20px" }}>
                                Account: <b style={styles.green}>{user?.email}</b>
                            </p>
                            {[
                                { key: "name",     label: "Full Name", type: "text",     placeholder: "John Doe" },
                                { key: "email",    label: "Email",     type: "email",    placeholder: "john@example.com" },
                                { key: "phone",    label: "Phone",     type: "text",     placeholder: "9876543210" },
                                { key: "password", label: "Password",  type: "password", placeholder: "Min 6 characters" },
                            ].map(({ key, label, type, placeholder }) => (
                                <div key={key} style={styles.formGroup}>
                                    <label style={styles.label}>{label}</label>
                                    <input
                                        style={styles.input}
                                        type={type}
                                        placeholder={placeholder}
                                        value={createForm[key]}
                                        onChange={(e) => setCreateForm({ ...createForm, [key]: e.target.value })}
                                    />
                                </div>
                            ))}
                            {/* ✅ Save button instead of Create */}
                            <button style={styles.greenBtn} onClick={createProfile} disabled={loading}>
                                {loading ? "Saving..." : "Save Profile"}
                            </button>
                        </div>
                    )}

                    {/* UPDATE NAME TAB */}
                    {activeTab === "name" && (
                        <div>
                            <h2 style={styles.cardTitle}>Edit Name</h2>
                            {profile && <p style={styles.currentVal}>Current: <b style={styles.green}>{profile.name}</b></p>}
                            <div style={styles.formGroup}>
                                <label style={styles.label}>New Name</label>
                                <input
                                    style={styles.input}
                                    placeholder="Enter new name"
                                    value={nameForm.name}
                                    onChange={(e) => setNameForm({ name: e.target.value })}
                                />
                            </div>
                            <button style={styles.greenBtn} onClick={updateName} disabled={loading}>
                                {loading ? "Saving..." : "Save"}
                            </button>
                        </div>
                    )}

                    {/* UPDATE EMAIL TAB */}
                    {activeTab === "email" && (
                        <div>
                            <h2 style={styles.cardTitle}>Edit Email</h2>
                            {profile && <p style={styles.currentVal}>Current: <b style={styles.green}>{profile.email}</b></p>}
                            <div style={styles.formGroup}>
                                <label style={styles.label}>New Email</label>
                                <input
                                    style={styles.input}
                                    type="email"
                                    placeholder="Enter new email"
                                    value={emailForm.newEmail}
                                    onChange={(e) => setEmailForm({ newEmail: e.target.value })}
                                />
                            </div>
                            <button style={styles.greenBtn} onClick={updateEmail} disabled={loading}>
                                {loading ? "Saving..." : "Save"}
                            </button>
                        </div>
                    )}

                    {/* UPDATE PHONE TAB — NEW */}
                    {activeTab === "phone" && (
                        <div>
                            <h2 style={styles.cardTitle}>Edit Phone</h2>
                            {profile && <p style={styles.currentVal}>Current: <b style={styles.green}>{profile.phone || "Not set"}</b></p>}
                            <div style={styles.formGroup}>
                                <label style={styles.label}>New Phone Number</label>
                                <input
                                    style={styles.input}
                                    type="text"
                                    placeholder="Enter new phone number"
                                    value={phoneForm.phone}
                                    onChange={(e) => setPhoneForm({ phone: e.target.value })}
                                />
                            </div>
                            <button style={styles.greenBtn} onClick={updatePhone} disabled={loading}>
                                {loading ? "Saving..." : "Save"}
                            </button>
                        </div>
                    )}

                    {/* UPDATE PASSWORD TAB */}
                    {activeTab === "password" && (
                        <div>
                            <h2 style={styles.cardTitle}>Edit Password</h2>
                            {[
                                { key: "currentPassword", label: "Current Password", placeholder: "Enter current password" },
                                { key: "newPassword",     label: "New Password",     placeholder: "Min 6 characters" },
                                { key: "confirmPassword", label: "Confirm Password", placeholder: "Repeat new password" },
                            ].map(({ key, label, placeholder }) => (
                                <div key={key} style={styles.formGroup}>
                                    <label style={styles.label}>{label}</label>
                                    <input
                                        style={styles.input}
                                        type="password"
                                        placeholder={placeholder}
                                        value={passwordForm[key]}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, [key]: e.target.value })}
                                    />
                                </div>
                            ))}
                            <button style={styles.greenBtn} onClick={updatePassword} disabled={loading}>
                                {loading ? "Saving..." : "Save"}
                            </button>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}

const styles = {
    page:        { minHeight: "100vh", background: "#0a0f0a", color: "#fff", fontFamily: "'Segoe UI', sans-serif" },
    navbar:      { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 60px", borderBottom: "1px solid #1a2a1a", background: "#0a0f0a" },
    logo:        { fontSize: "22px", fontWeight: "700", color: "#fff" },
    navLinks:    { display: "flex", gap: "28px" },
    navLink:     { color: "#aaa", textDecoration: "none", fontSize: "14px" },
    navRight:    { display: "flex", gap: "10px" },
    backBtn:     { background: "transparent", border: "1.5px solid #1e3a1e", color: "#aaa", padding: "8px 16px", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "600" },
    logoutBtn:   { background: "transparent", border: "1.5px solid #ef4444", color: "#ef4444", padding: "8px 16px", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "600" },
    container:   { maxWidth: "820px", margin: "0 auto", padding: "50px 20px" },
    pageTitle:   { fontSize: "40px", fontWeight: "800", marginBottom: "8px", letterSpacing: "-1px" },
    green:       { color: "#22c55e" },
    subtitle:    { color: "#888", marginBottom: "30px", fontSize: "15px" },
    banner:      { padding: "12px 18px", borderRadius: "8px", border: "1px solid", marginBottom: "20px", fontSize: "14px", fontWeight: "500" },
    profileCard: { display: "flex", alignItems: "center", gap: "20px", background: "#111a11", border: "1.5px solid #1e3a1e", borderRadius: "14px", padding: "22px 26px", marginBottom: "26px", position: "relative" },
    avatar:      { width: "64px", height: "64px", borderRadius: "50%", background: "#22c55e", color: "#000", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", fontWeight: "800", flexShrink: 0 },
    profileInfo: { flex: 1 },
    profileName: { fontSize: "20px", fontWeight: "700", marginBottom: "4px" },
    profileEmail:{ color: "#22c55e", fontSize: "14px", marginBottom: "6px" },
    profileMeta: { color: "#888", fontSize: "13px" },
    badge:       { background: "#1a3a1a", color: "#22c55e", border: "1px solid #22c55e", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "700", position: "absolute", top: "20px", right: "20px" },
    noProfile:   { background: "#111a11", border: "1.5px dashed #1e3a1e", borderRadius: "14px", padding: "30px", marginBottom: "26px", textAlign: "center" },
    tabBar:      { display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" },
    tab:         { background: "#111a11", border: "1.5px solid #1e3a1e", color: "#888", padding: "10px 18px", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: "600" },
    activeTab:   { background: "#22c55e", color: "#000", borderColor: "#22c55e" },
    card:        { background: "#111a11", border: "1.5px solid #1e3a1e", borderRadius: "14px", padding: "30px" },
    cardTitle:   { fontSize: "20px", fontWeight: "700", marginBottom: "22px" },
    detailGrid:  { display: "flex", flexDirection: "column", gap: "12px" },
    detailRow:   { display: "flex", justifyContent: "space-between", padding: "14px 18px", background: "#0d150d", borderRadius: "8px", border: "1px solid #1a2e1a" },
    detailLabel: { color: "#888", fontSize: "14px" },
    detailValue: { color: "#fff", fontWeight: "600", fontSize: "14px" },
    formGroup:   { display: "flex", flexDirection: "column", gap: "6px", marginBottom: "16px" },
    label:       { color: "#aaa", fontSize: "13px", fontWeight: "600" },
    input:       { background: "#0d150d", border: "1.5px solid #1e3a1e", borderRadius: "8px", padding: "12px 16px", color: "#fff", fontSize: "14px", outline: "none", width: "100%", boxSizing: "border-box" },
    greenBtn:    { background: "#22c55e", color: "#000", border: "none", padding: "13px 28px", borderRadius: "8px", fontWeight: "700", fontSize: "14px", cursor: "pointer" },
    emptyText:   { color: "#555", textAlign: "center", padding: "30px 0", fontSize: "15px" },
    currentVal:  { color: "#aaa", fontSize: "14px", marginBottom: "18px" },
};
