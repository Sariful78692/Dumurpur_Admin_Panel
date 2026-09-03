import React, { useState, useEffect, useRef } from 'react';
import { db } from './firebase';
import { collection, addDoc, doc, deleteDoc, updateDoc, onSnapshot } from 'firebase/firestore';

function App() {
  // Login & Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [adminAuth, setAdminAuth] = useState({ username: 'admin', password: '123456', recoveryCode: '1122' });
  const [authDocId, setAuthDocId] = useState(null);

  // Active Tab & Sidebar State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Forgot Password / Username State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotType, setForgotType] = useState('password'); 
  const [forgotRecoveryCode, setForgotRecoveryCode] = useState('');
  const [newForgotPass, setNewForgotPass] = useState('');
  const [forgotStep, setForgotStep] = useState(1);

  // Settings State
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRecoveryCode, setNewRecoveryCode] = useState('');

  // Data States
  const [stats, setStats] = useState({ quotes: 0, contacts: 0, pdfs: 0, notices: 0, jibonis: 0, gazals: 0 });
  const [quotesList, setQuotesList] = useState([]);
  const [contactsList, setContactsList] = useState([]);
  const [pdfsList, setPdfsList] = useState([]);
  const [noticesList, setNoticesList] = useState([]);
  const [jiboniList, setJiboniList] = useState([]);
  const [gazalsList, setGazalsList] = useState([]);
  const [pushTokens, setPushTokens] = useState([]);

  // Form States
  const [author, setAuthor] = useState(''); const [quoteTitle, setQuoteTitle] = useState(''); const [quoteOrder, setQuoteOrder] = useState(''); const [quote, setQuote] = useState(''); const [quoteImage, setQuoteImage] = useState(null); const [quoteUploading, setQuoteUploading] = useState(false);
  const [contactName, setContactName] = useState(''); const [contactNumber, setContactNumber] = useState(''); const [contactImage, setContactImage] = useState(null); const [contactUploading, setContactUploading] = useState(false);
  const [pdfTitle, setPdfTitle] = useState(''); const [pdfFile, setPdfFile] = useState(null); const [uploading, setUploading] = useState(false); const [uploadProgress, setUploadProgress] = useState(0); const xhrRef = useRef(null);
  const [noticeTitle, setNoticeTitle] = useState(''); const [noticeDesc, setNoticeDesc] = useState(''); const [noticeImage, setNoticeImage] = useState(null); const [noticeUploading, setNoticeUploading] = useState(false);
  
  // Updated Jiboni & Gazal States (Matching Quotes format)
  const [jiboniAuthor, setJiboniAuthor] = useState(''); const [jiboniTitle, setJiboniTitle] = useState(''); const [jiboniDesc, setJiboniDesc] = useState(''); const [jiboniOrder, setJiboniOrder] = useState(''); const [jiboniImage, setJiboniImage] = useState(null); const [jiboniUploading, setJiboniUploading] = useState(false);
  const [gazalAuthor, setGazalAuthor] = useState(''); const [gazalTitle, setGazalTitle] = useState(''); const [gazalDesc, setGazalDesc] = useState(''); const [gazalOrder, setGazalOrder] = useState(''); const [gazalImage, setGazalImage] = useState(null); const [gazalUploading, setGazalUploading] = useState(false);
  
  const [editModal, setEditModal] = useState({ isOpen: false, collectionName: '', id: '', fieldToUpdate: '', value: '' });

  const [notifyTitle, setNotifyTitle] = useState('');
  const [notifyBody, setNotifyBody] = useState('');
  const [isSendingNotify, setIsSendingNotify] = useState(false);

  const CLOUD_NAME = "ydypoxjj";
  const UPLOAD_PRESET = "App_database";

  // Check Mobile Screen
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (mobile) setIsSidebarOpen(false); else setIsSidebarOpen(true);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const unsubAuth = onSnapshot(collection(db, "admin_credentials"), (snapshot) => {
      if (snapshot.empty) addDoc(collection(db, "admin_credentials"), adminAuth).then(docRef => setAuthDocId(docRef.id));
      else { setAdminAuth(snapshot.docs[0].data()); setAuthDocId(snapshot.docs[0].id); }
    });
    const unsubQuotes = onSnapshot(collection(db, "quotes"), (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      fetched.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
      setQuotesList(fetched); setStats(prev => ({ ...prev, quotes: snapshot.size }));
    });
    const unsubContacts = onSnapshot(collection(db, "contacts"), (snapshot) => {
      setContactsList(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))); setStats(prev => ({ ...prev, contacts: snapshot.size }));
    });
    const unsubPdfs = onSnapshot(collection(db, "pdfs"), (snapshot) => {
      setPdfsList(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))); setStats(prev => ({ ...prev, pdfs: snapshot.size }));
    });
    const unsubNotices = onSnapshot(collection(db, "notices"), (snapshot) => {
      setNoticesList(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))); setStats(prev => ({ ...prev, notices: snapshot.size }));
    });
    const unsubJiboni = onSnapshot(collection(db, "jiboni"), (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      fetched.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
      setJiboniList(fetched); setStats(prev => ({ ...prev, jibonis: snapshot.size }));
    });
    const unsubGazals = onSnapshot(collection(db, "gazals"), (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      fetched.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
      setGazalsList(fetched); setStats(prev => ({ ...prev, gazals: snapshot.size }));
    });
    const unsubTokens = onSnapshot(collection(db, "push_tokens"), (snapshot) => {
      setPushTokens(snapshot.docs.map(doc => doc.data().token));
    });
    return () => { unsubAuth(); unsubQuotes(); unsubContacts(); unsubPdfs(); unsubNotices(); unsubJiboni(); unsubGazals(); unsubTokens(); };
  }, []);

  const handleLogin = () => {
    if (usernameInput === adminAuth.username && passwordInput === adminAuth.password) setIsLoggedIn(true); 
    else alert('ভুল আইডি বা পাসওয়ার্ড! অনুগ্রহ করে আবার চেষ্টা করুন।');
  };

  const openSettings = () => {
    setNewUsername(adminAuth.username); setNewPassword(adminAuth.password); setNewRecoveryCode(adminAuth.recoveryCode || '1122'); setShowSettingsModal(true);
  };

  const handleSaveSettings = async () => {
    if(newUsername === "" || newPassword === "" || newRecoveryCode === "") { alert("কোনো ঘর ফাঁকা রাখা যাবে না!"); return; }
    try {
      await updateDoc(doc(db, "admin_credentials", authDocId), { username: newUsername, password: newPassword, recoveryCode: newRecoveryCode });
      alert("অ্যাডমিন সেটিংস সফলভাবে আপডেট হয়েছে!"); setShowSettingsModal(false);
    } catch (error) { alert("সমস্যা হয়েছে!"); }
  };

  const handleVerifyRecoveryCode = () => {
    if (forgotRecoveryCode === adminAuth.recoveryCode) setForgotStep(2); 
    else alert("রিকভারি কোড ভুল হয়েছে! আবার চেষ্টা করুন।");
  };

  const handleResetPassword = async () => {
    if (newForgotPass.length < 4) { alert("পাসওয়ার্ড অন্তত ৪ অক্ষরের হতে হবে!"); return; }
    try {
      await updateDoc(doc(db, "admin_credentials", authDocId), { password: newForgotPass });
      alert("পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে! এবার নতুন পাসওয়ার্ড দিয়ে লগইন করুন।");
      setShowForgotModal(false); setForgotStep(1); setForgotRecoveryCode(''); setNewForgotPass('');
    } catch (e) { alert("সমস্যা হয়েছে!"); }
  };

  const handleSendNotification = async () => {
    if (!notifyTitle || !notifyBody) { alert("নোটিফিকেশনের শিরোনাম ও মেসেজ লিখুন!"); return; }
    if (pushTokens.length === 0) { alert("এখনো কোনো ইউজার অ্যাপটি ইন্সটল করেনি!"); return; }
    setIsSendingNotify(true);
    try {
      const messages = pushTokens.map(token => ({ to: token, sound: 'default', title: notifyTitle.trim(), body: notifyBody.trim() }));
      const chunks = [];
      for (let i = 0; i < messages.length; i += 100) chunks.push(messages.slice(i, i + 100));
      const responses = await Promise.all(chunks.map(chunk => fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Accept-encoding': 'gzip, deflate', 'Content-Type': 'application/json' },
        body: JSON.stringify(chunk),
      })));
      if (responses.some(response => !response.ok)) throw new Error('Expo request failed');
      const result = (await Promise.all(responses.map(response => response.json()))).flatMap(data => data.data || []);
      if (result.some(ticket => ticket.status === 'error')) throw new Error('Expo rejected a notification');
      alert("সবার কাছে নোটিফিকেশন পাঠানো হয়েছে!"); setNotifyTitle(''); setNotifyBody('');
    } catch (error) { alert("নোটিফিকেশন পাঠাতে সমস্যা হয়েছে।"); }
    setIsSendingNotify(false);
  };

  const uploadToCloudinaryWithProgress = (file, onProgress) => {
    return new Promise((resolve, reject) => {
      const formData = new FormData(); formData.append("file", file); formData.append("upload_preset", UPLOAD_PRESET); formData.append("resource_type", "auto");
      const xhr = new XMLHttpRequest(); xhrRef.current = xhr;
      xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`, true);
      xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded * 100) / e.total)); };
      xhr.onload = () => { if (xhr.status === 200) resolve(JSON.parse(xhr.responseText).secure_url); else reject(new Error("Upload failed")); };
      xhr.onerror = () => reject(new Error("Network error")); xhr.onabort = () => reject(new Error("Upload cancelled"));
      xhr.send(formData);
    });
  };

  const handleCancelUpload = () => { if (xhrRef.current) xhrRef.current.abort(); setUploading(false); setUploadProgress(0); alert("আপলোড বাতিল করা হয়েছে!"); };

  const handleSaveQuote = async () => {
    if (quote !== "" && author !== "") {
      setQuoteUploading(true);
      try {
        let imageUrl = ""; if (quoteImage) imageUrl = await uploadToCloudinaryWithProgress(quoteImage, () => {});
        await addDoc(collection(db, "quotes"), { authorName: author, title: quoteTitle || "উপদেশ", order: Number(quoteOrder) || 0, bani: quote, imageUrl: imageUrl, dateAdded: new Date() });
        alert("বাণী সফলভাবে সেভ হয়েছে!"); setAuthor(''); setQuoteTitle(''); setQuoteOrder(''); setQuote(''); setQuoteImage(null); setQuoteUploading(false);
      } catch (error) { alert("সমস্যা হয়েছে।"); setQuoteUploading(false); }
    } else alert("নাম এবং বাণী লিখুন!");
  };

  const handleSaveJiboni = async () => {
    if (jiboniAuthor !== "" && jiboniDesc !== "") {
      setJiboniUploading(true);
      try {
        let imageUrl = ""; if (jiboniImage) imageUrl = await uploadToCloudinaryWithProgress(jiboniImage, () => {});
        await addDoc(collection(db, "jiboni"), { authorName: jiboniAuthor, title: jiboniTitle || "উপাধি", description: jiboniDesc, order: Number(jiboniOrder) || 0, imageUrl: imageUrl, dateAdded: new Date() });
        alert("জীবনী সফলভাবে সেভ হয়েছে!"); setJiboniAuthor(''); setJiboniTitle(''); setJiboniDesc(''); setJiboniOrder(''); setJiboniImage(null); setJiboniUploading(false);
      } catch (error) { alert("সমস্যা হয়েছে।"); setJiboniUploading(false); }
    } else alert("নাম এবং বিবরণ লিখুন!");
  };

  const handleSaveGazal = async () => {
    if (gazalAuthor !== "" && gazalDesc !== "") {
      setGazalUploading(true);
      try {
        let imageUrl = ""; if (gazalImage) imageUrl = await uploadToCloudinaryWithProgress(gazalImage, () => {});
        await addDoc(collection(db, "gazals"), { authorName: gazalAuthor, title: gazalTitle || "শিরোনাম", description: gazalDesc, order: Number(gazalOrder) || 0, imageUrl: imageUrl, dateAdded: new Date() });
        alert("গজল সফলভাবে সেভ হয়েছে!"); setGazalAuthor(''); setGazalTitle(''); setGazalDesc(''); setGazalOrder(''); setGazalImage(null); setGazalUploading(false);
      } catch (error) { alert("সমস্যা হয়েছে।"); setGazalUploading(false); }
    } else alert("নাম এবং লিরিক্স লিখুন!");
  };

  const handleSaveContact = async () => {
    if (contactName !== "" && contactNumber !== "") {
      setContactUploading(true);
      try {
        let imageUrl = ""; if (contactImage) imageUrl = await uploadToCloudinaryWithProgress(contactImage, () => {});
        await addDoc(collection(db, "contacts"), { name: contactName, phone: contactNumber, imageUrl: imageUrl, dateAdded: new Date() });
        alert("কন্টাক্ট সেভ হয়েছে!"); setContactName(''); setContactNumber(''); setContactImage(null); setContactUploading(false);
      } catch (error) { alert("সমস্যা হয়েছে।"); setContactUploading(false); }
    } else alert("নাম এবং নম্বর লিখুন!");
  };

  const handleUploadPDF = async () => {
    if (pdfTitle !== "" && pdfFile !== null) {
      setUploading(true); setUploadProgress(0);
      try {
        const pdfUrl = await uploadToCloudinaryWithProgress(pdfFile, (progress) => { setUploadProgress(progress); });
        await addDoc(collection(db, "pdfs"), { title: pdfTitle, url: pdfUrl, dateAdded: new Date() });
        alert("পিডিএফ আপলোড হয়েছে!"); setPdfTitle(''); setPdfFile(null); setUploading(false); setUploadProgress(0);
      } catch (error) { if (error.message !== "Upload cancelled") alert("পিডিএফ আপলোডে সমস্যা হয়েছে।"); setUploading(false); setUploadProgress(0); }
    } else alert("নাম এবং ফাইল সিলেক্ট করুন!");
  };

  const handleSaveNotice = async () => {
    if (noticeTitle !== "" && noticeDesc !== "") {
      setNoticeUploading(true);
      try {
        let imageUrl = ""; if (noticeImage) imageUrl = await uploadToCloudinaryWithProgress(noticeImage, () => {});
        await addDoc(collection(db, "notices"), { title: noticeTitle, description: noticeDesc, imageUrl: imageUrl, dateAdded: new Date() });
        alert("বিজ্ঞপ্তি প্রকাশিত হয়েছে!"); setNoticeTitle(''); setNoticeDesc(''); setNoticeImage(null); setNoticeUploading(false);
      } catch (error) { alert("সমস্যা হয়েছে।"); setNoticeUploading(false); }
    } else alert("শিরোনাম এবং বিবরণ লিখুন!");
  };

  const handleDelete = async (collectionName, id) => {
    if (window.confirm("Are you sure you want to delete this?")) {
      try { await deleteDoc(doc(db, collectionName, id)); alert("Deleted successfully!"); } catch (error) { alert("Error deleting data."); }
    }
  };

  const handleUpdateImage = async (collectionName, id, file) => {
    if (file) {
      alert("ছবি আপডেট হচ্ছে...");
      try {
        const newImageUrl = await uploadToCloudinaryWithProgress(file, () => {});
        await updateDoc(doc(db, collectionName, id), { imageUrl: newImageUrl });
        alert("Image updated successfully!");
      } catch (error) { alert("Error updating image."); }
    }
  };

  const handleEdit = async (collectionName, id, fieldToUpdate, oldValue) => {
    if (fieldToUpdate === 'description' || fieldToUpdate === 'bani') {
      setEditModal({ isOpen: true, collectionName, id, fieldToUpdate, value: oldValue });
    } else {
      const newValue = window.prompt(`Enter new text/number:`, oldValue);
      if (newValue !== null && newValue !== String(oldValue)) {
        try {
          const finalVal = fieldToUpdate === "order" ? Number(newValue) : newValue;
          await updateDoc(doc(db, collectionName, id), { [fieldToUpdate]: finalVal });
          alert("Updated successfully!");
        } catch (error) { alert("Error updating data."); }
      }
    }
  };

  const handleSaveModal = async () => {
    try {
      await updateDoc(doc(db, editModal.collectionName, editModal.id), { [editModal.fieldToUpdate]: editModal.value });
      alert("Updated successfully!"); setEditModal({ isOpen: false, collectionName: '', id: '', fieldToUpdate: '', value: '' });
    } catch (error) { alert("Error updating data."); }
  };

  const boxStyle = { padding: '15px', border: '1px solid #ddd', borderRadius: '8px', marginBottom: '10px', backgroundColor: '#fff' };
  const btnStyle = { padding: '6px 12px', marginLeft: '5px', marginTop: '5px', cursor: 'pointer', border: 'none', borderRadius: '4px', color: 'white', fontSize: '12px' };
  const inputStyle = { width: '100%', padding: '8px 10px', marginBottom: '12px', border: '1px solid #ccc', borderRadius: '5px', boxSizing: 'border-box', fontSize: '13px', outline: 'none' };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
    { id: 'add', label: 'Add Content', icon: '➕' },
    { id: 'gazals', label: 'Manage Gazals', icon: '🎶' },
    { id: 'jiboni', label: 'Manage Jiboni', icon: '📖' },
    { id: 'quotes', label: 'Manage Quotes', icon: '💬' },
    { id: 'pdfs', label: 'Manage PDFs', icon: '📚' },
    { id: 'contacts', label: 'Manage Contacts', icon: '📞' },
    { id: 'notices', label: 'Manage Notices', icon: '📌' },
  ];

  if (!isLoggedIn) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f4f7f6', fontFamily: 'sans-serif' }}>
        <style>{`.hover-btn { transition: all 0.3s ease; } .hover-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 8px rgba(0,0,0,0.15); filter: brightness(1.05); } .hover-btn:active { transform: translateY(0); box-shadow: none; } input:focus, textarea:focus { border-color: #4CAF50 !important; box-shadow: 0 0 5px rgba(76, 175, 80, 0.3); }`}</style>
        <div className="card-hover" style={{ padding: '40px 30px', backgroundColor: 'white', borderRadius: '10px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '100%', maxWidth: '350px', textAlign: 'center', transition: 'all 0.3s ease' }}>
          <h2 style={{ marginBottom: '25px', color: '#0f562a', fontSize: '22px' }}>Admin Login</h2>
          <input type="text" placeholder="User ID" value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleLogin()} style={{ ...inputStyle, padding: '10px', fontSize: '14px', marginBottom: '15px' }} />
          <input type="password" placeholder="Password" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleLogin()} style={{ ...inputStyle, padding: '10px', fontSize: '14px', marginBottom: '20px' }} />
          <button className="hover-btn" onClick={handleLogin} style={{ width: '100%', padding: '10px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px', marginBottom: '10px' }}>Login</button>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
            <span onClick={() => { setShowForgotModal(true); setForgotStep(1); setForgotType('username'); }} style={{ color: '#2196F3', cursor: 'pointer', fontSize: '12px', textDecoration: 'underline' }}>Forgot Username?</span>
            <span onClick={() => { setShowForgotModal(true); setForgotStep(1); setForgotType('password'); }} style={{ color: '#2196F3', cursor: 'pointer', fontSize: '12px', textDecoration: 'underline' }}>Forgot Password?</span>
          </div>
        </div>
        {showForgotModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px', animation: 'fadeIn 0.3s' }}>
            <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', width: '100%', maxWidth: '380px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textAlign: 'center' }}>
              <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#333', fontSize: '18px' }}>{forgotType === 'username' ? 'ইউজারনেম রিকভারি' : 'পাসওয়ার্ড রিকভারি'}</h3>
              {forgotStep === 1 ? (
                <>
                  <p style={{ fontSize: '13px', color: '#555', marginBottom: '15px' }}>আপনার সেট করা রিকভারি কোড (Recovery Code) নিচে লিখুন:</p>
                  <input type="text" placeholder="Recovery Code..." value={forgotRecoveryCode} onChange={(e) => setForgotRecoveryCode(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleVerifyRecoveryCode()} style={{ ...inputStyle, padding: '10px', marginBottom: '20px', textAlign: 'center', letterSpacing: '2px', fontSize: '15px', fontWeight: 'bold' }} />
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                    <button className="hover-btn" onClick={() => { setShowForgotModal(false); setForgotRecoveryCode(''); }} style={{ padding: '8px 15px', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#F44336', color: 'white', fontSize: '13px', fontWeight: 'bold' }}>Cancel</button>
                    <button className="hover-btn" onClick={handleVerifyRecoveryCode} style={{ padding: '8px 15px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>Verify Code</button>
                  </div>
                </>
              ) : (
                <>
                  <p style={{ fontSize: '14px', color: '#4CAF50', marginBottom: '15px', fontWeight: 'bold' }}>কোড সঠিক হয়েছে!</p>
                  {forgotType === 'username' ? (
                    <>
                      <p style={{ fontSize: '14px', color: '#333', marginBottom: '20px' }}>আপনার ইউজারনেম হলো:<br /><strong style={{ fontSize: '20px', color: '#e91e63' }}>{adminAuth.username}</strong></p>
                      <button className="hover-btn" onClick={() => { setShowForgotModal(false); setForgotRecoveryCode(''); }} style={{ padding: '8px 20px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', width: '100%', fontSize: '13px' }}>লগইন করুন</button>
                    </>
                  ) : (
                    <>
                      <input type="text" placeholder="আপনার নতুন পাসওয়ার্ড লিখুন" value={newForgotPass} onChange={(e) => setNewForgotPass(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleResetPassword()} style={{ ...inputStyle, padding: '10px', marginBottom: '20px', textAlign: 'center' }} />
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                        <button className="hover-btn" onClick={() => { setShowForgotModal(false); setForgotRecoveryCode(''); }} style={{ padding: '8px 15px', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#F44336', color: 'white', fontWeight: 'bold', fontSize: '13px' }}>Cancel</button>
                        <button className="hover-btn" onClick={handleResetPassword} style={{ padding: '8px 15px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>Set Password</button>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif', backgroundColor: '#f4f7f6', overflow: 'hidden' }}>
      <style>{`
        .hover-btn { transition: all 0.3s ease; } .hover-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 8px rgba(0,0,0,0.2); filter: brightness(1.1); } .hover-btn:active { transform: translateY(0); box-shadow: none; }
        .menu-item { transition: all 0.3s ease; } .menu-item:hover { background-color: rgba(255,255,255,0.2) !important; transform: translateX(5px); }
        .card-hover { transition: all 0.3s ease; } .card-hover:hover { transform: translateY(-4px); box-shadow: 0 8px 15px rgba(0,0,0,0.15) !important; }
        input:focus, textarea:focus { border-color: #4CAF50 !important; box-shadow: 0 0 5px rgba(76, 175, 80, 0.3); }
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } } .modal-content { animation: fadeIn 0.3s ease-out; }
        .sidebar-wrapper { transition: width 0.3s ease, min-width 0.3s ease, transform 0.3s ease; background-color: #0f562a; color: white; display: flex; flex-direction: column; overflow-y: auto; overflow-x: hidden; box-shadow: 2px 0 10px rgba(0,0,0,0.2); height: 100vh; z-index: 1000; white-space: nowrap; }
        .sidebar-open { width: 250px; min-width: 250px; transform: translateX(0); } .sidebar-closed { width: 0px; min-width: 0px; padding: 0 !important; border: none !important; transform: translateX(-100%); }
        .main-content { flex: 1; overflow-y: auto; padding: 20px 30px; position: relative; background-color: #f4f7f6; transition: padding 0.3s ease; }
        @media (max-width: 768px) { .sidebar-wrapper { position: absolute; left: 0; top: 0; } .main-content { padding: 15px !important; } .header-title { font-size: 16px !important; text-align: left; } .welcome-text { font-size: 18px !important; text-align: center; } .stats-box h1 { font-size: 24px !important; } .hamburger-btn { padding: 5px !important; margin-right: 10px !important; font-size: 20px !important; } }
      `}</style>
      
      {isMobile && isSidebarOpen && <div onClick={() => setIsSidebarOpen(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 999, animation: 'fadeIn 0.3s' }}></div>}
      
      <div className={`sidebar-wrapper ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <h3 style={{ textAlign: 'center', padding: '18px 15px', margin: 0, backgroundColor: 'rgba(0,0,0,0.15)', borderBottom: '1px solid rgba(255,255,255,0.1)', fontSize: '17px' }}>Admin Panel</h3>
        <div style={{ flex: 1, paddingTop: '10px' }}>
          {menuItems.map(item => (
            <div key={item.id} className="menu-item" onClick={() => { setActiveTab(item.id); if(isMobile) setIsSidebarOpen(false); }} style={{ padding: '14px 20px', cursor: 'pointer', backgroundColor: activeTab === item.id ? 'rgba(255,255,255,0.15)' : 'transparent', borderLeft: activeTab === item.id ? '4px solid #f9bf3a' : '4px solid transparent', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: activeTab === item.id ? 'bold' : 'normal' }}>
              <span style={{ fontSize: '18px' }}>{item.icon}</span> {item.label}
            </div>
          ))}
        </div>
        <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#eaf7ee' }}>Logged in as: <strong>{adminAuth.username}</strong></p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="hover-btn" onClick={openSettings} style={{ flex: 1, padding: '8px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>⚙️ Settings</button>
            <button className="hover-btn" onClick={() => setIsLoggedIn(false)} style={{ flex: 1, padding: '8px', backgroundColor: '#F44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>Logout</button>
          </div>
        </div>
      </div>

      <div className="main-content">
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px', backgroundColor: '#fff', padding: '12px 20px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
          <button className="hover-btn hamburger-btn" onClick={() => setIsSidebarOpen(!isSidebarOpen)} style={{ background: '#f4f7f6', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#0f562a', marginRight: '15px', padding: '5px 10px', borderRadius: '5px' }}>☰</button>
          <h3 className="header-title" style={{ margin: 0, color: '#333', fontSize: '18px', fontWeight: '800' }}>
            {activeTab === 'dashboard' ? 'Overview' : menuItems.find(m => m.id === activeTab)?.label}
          </h3>
        </div>

        {showSettingsModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
            <div className="modal-content" style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', width: '100%', maxWidth: '380px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
              <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#333', textAlign: 'center', fontSize: '18px' }}>Admin Settings</h3>
              <label style={{ fontWeight: 'bold', fontSize: '12px', color: '#555' }}>Username:</label>
              <input type="text" value={newUsername} onChange={(e) => setNewUsername(e.target.value)} style={inputStyle} />
              <label style={{ fontWeight: 'bold', fontSize: '12px', color: '#555' }}>Password:</label>
              <input type="text" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={inputStyle} />
              <hr style={{ margin: '12px 0', border: '0.5px solid #eee' }} />
              <p style={{ fontSize: '11px', color: '#e91e63', marginBottom: '10px', marginTop: 0, lineHeight: '1.4' }}>পাসওয়ার্ড ভুলে গেলে রিকভার করার জন্য নিচে একটি গোপন কোড সেট করে রাখুন (যেমন: 1234)।</p>
              <label style={{ fontWeight: 'bold', fontSize: '12px', color: '#555' }}>Recovery Code:</label>
              <input type="text" value={newRecoveryCode} onChange={(e) => setNewRecoveryCode(e.target.value)} placeholder="আপনার গোপন কোড..." style={{ ...inputStyle, letterSpacing: '1px' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '10px' }}>
                <button className="hover-btn" onClick={() => setShowSettingsModal(false)} style={{ padding: '8px 16px', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#F44336', color: 'white', fontSize: '13px', fontWeight: 'bold' }}>Cancel</button>
                <button className="hover-btn" onClick={handleSaveSettings} style={{ padding: '8px 16px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>Save Changes</button>
              </div>
            </div>
          </div>
        )}

        {editModal.isOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
            <div className="modal-content" style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', width: '100%', maxWidth: '600px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
              <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#333', fontSize: '18px' }}>Edit Content</h3>
              <textarea value={editModal.value} onChange={(e) => setEditModal({ ...editModal, value: e.target.value })} style={{ width: '100%', height: '180px', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '5px', marginBottom: '15px', resize: 'vertical', boxSizing: 'border-box', outline: 'none' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button className="hover-btn" onClick={() => setEditModal({ isOpen: false, collectionName: '', id: '', fieldToUpdate: '', value: '' })} style={{ padding: '8px 16px', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#F44336', color: 'white', fontSize: '13px', fontWeight: 'bold' }}>Cancel</button>
                <button className="hover-btn" onClick={handleSaveModal} style={{ padding: '8px 16px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>Save Changes</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div>
            <h2 className="welcome-text" style={{ color: '#333', marginTop: 0, marginBottom: '25px', fontSize: '22px' }}>Welcome Dumurpur Chistiya Nizamiya Dorbar Shorif</h2>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#673ab7', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>Gazals</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.gazals}</h1></div>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#e91e63', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>Jiboni</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.jibonis}</h1></div>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#4CAF50', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>Quotes</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.quotes}</h1></div>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#ff5722', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>PDFs</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.pdfs}</h1></div>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#2196F3', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>Contacts</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.contacts}</h1></div>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#9c27b0', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>Notices</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.notices}</h1></div>
            </div>
          </div>
        )}

        {activeTab === 'add' && (
          <div>
            <h2 className="welcome-text" style={{ color: '#333', marginTop: 0, marginBottom: '20px', fontSize: '20px', borderBottom: '2px solid #ccc', paddingBottom: '10px' }}>Add New Content & Notification</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px' }}>
              
              <div className="card-hover" style={{ flex: '1 1 280px', ...boxStyle, border: '2px solid #00BCD4', backgroundColor: '#E0F7FA' }}>
                <h3 style={{marginTop: 0, color: '#0097A7', fontSize: '16px'}}>🔔 Send Push Notification</h3>
                <p style={{fontSize: '12px', color: '#555', marginTop: 0}}>সব ইউজারের মোবাইলে মেসেজ পাঠাতে নিচে টাইটেল ও বিবরণ লিখুন।</p>
                <input type="text" value={notifyTitle} onChange={(e) => setNotifyTitle(e.target.value)} placeholder="Notification Title..." style={inputStyle} />
                <textarea value={notifyBody} onChange={(e) => setNotifyBody(e.target.value)} placeholder="Notification Message..." style={{ ...inputStyle, minHeight: '60px' }} />
                <button className="hover-btn" onClick={handleSendNotification} disabled={isSendingNotify} style={{ width: '100%', padding: '10px', backgroundColor: '#0097A7', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold', fontSize: '13px' }}>
                  {isSendingNotify ? "Sending..." : "Send Notification"}
                </button>
              </div>

              {/* Add Gazal Box */}
              <div className="card-hover" style={{ flex: '1 1 280px', ...boxStyle }}>
                <h3 style={{marginTop: 0, color: '#673ab7', fontSize: '16px'}}>Add Gazal (গজল)</h3>
                <input type="text" value={gazalAuthor} onChange={(e) => setGazalAuthor(e.target.value)} placeholder="Author / Singer name..." style={inputStyle} />
                <input type="text" value={gazalTitle} onChange={(e) => setGazalTitle(e.target.value)} placeholder="Gazal Title..." style={inputStyle} />
                <input type="number" value={gazalOrder} onChange={(e) => setGazalOrder(e.target.value)} placeholder="Serial Order (e.g. 1)..." style={inputStyle} />
                <textarea value={gazalDesc} onChange={(e) => setGazalDesc(e.target.value)} placeholder="Write Gazal Lyrics..." style={{ ...inputStyle, minHeight: '60px' }} />
                <input type="file" accept="image/*" onChange={(e) => setGazalImage(e.target.files[0])} style={{ marginBottom: '10px', fontSize: '12px' }} />
                <button className="hover-btn" onClick={handleSaveGazal} disabled={gazalUploading} style={{ width: '100%', padding: '10px', backgroundColor: '#673ab7', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold', fontSize: '13px' }}>{gazalUploading ? "Saving..." : "Save Gazal"}</button>
              </div>

              {/* Add Jiboni Box */}
              <div className="card-hover" style={{ flex: '1 1 280px', ...boxStyle }}>
                <h3 style={{marginTop: 0, color: '#e91e63', fontSize: '16px'}}>Add Jiboni (জীবনী)</h3>
                <input type="text" value={jiboniAuthor} onChange={(e) => setJiboniAuthor(e.target.value)} placeholder="Buzurg Name..." style={inputStyle} />
                <input type="text" value={jiboniTitle} onChange={(e) => setJiboniTitle(e.target.value)} placeholder="Title / Upadhi..." style={inputStyle} />
                <input type="number" value={jiboniOrder} onChange={(e) => setJiboniOrder(e.target.value)} placeholder="Serial Order (e.g. 1)..." style={inputStyle} />
                <textarea value={jiboniDesc} onChange={(e) => setJiboniDesc(e.target.value)} placeholder="Write Jiboni details..." style={{ ...inputStyle, minHeight: '60px' }} />
                <input type="file" accept="image/*" onChange={(e) => setJiboniImage(e.target.files[0])} style={{ marginBottom: '10px', fontSize: '12px' }} />
                <button className="hover-btn" onClick={handleSaveJiboni} disabled={jiboniUploading} style={{ width: '100%', padding: '10px', backgroundColor: '#e91e63', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold', fontSize: '13px' }}>{jiboniUploading ? "Saving..." : "Save Jiboni"}</button>
              </div>

              {/* Add Quote Box */}
              <div className="card-hover" style={{ flex: '1 1 280px', ...boxStyle }}>
                <h3 style={{marginTop: 0, color: '#4CAF50', fontSize: '16px'}}>Add Quote (বাণী)</h3>
                <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author name..." style={inputStyle} />
                <input type="text" value={quoteTitle} onChange={(e) => setQuoteTitle(e.target.value)} placeholder="Title / Upodesh..." style={inputStyle} />
                <input type="number" value={quoteOrder} onChange={(e) => setQuoteOrder(e.target.value)} placeholder="Serial Order (e.g. 1)..." style={inputStyle} />
                <textarea value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="Write quote..." style={inputStyle} />
                <input type="file" accept="image/*" onChange={(e) => setQuoteImage(e.target.files[0])} style={{ marginBottom: '10px', fontSize: '12px' }} />
                <button className="hover-btn" onClick={handleSaveQuote} disabled={quoteUploading} style={{ width: '100%', padding: '10px', backgroundColor: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold', fontSize: '13px' }}>{quoteUploading ? "Saving..." : "Save Quote"}</button>
              </div>

              <div className="card-hover" style={{ flex: '1 1 280px', ...boxStyle }}>
                <h3 style={{marginTop: 0, color: '#ff5722', fontSize: '16px'}}>Upload PDF</h3>
                <input type="text" value={pdfTitle} onChange={(e) => setPdfTitle(e.target.value)} placeholder="File name..." style={inputStyle} />
                <input type="file" accept="application/pdf" onChange={(e) => setPdfFile(e.target.files[0])} style={{ marginBottom: '15px', fontSize: '12px' }} />
                <div style={{ display: 'flex', gap: '5px' }}>
                  <div style={{ position: 'relative', flex: 1, height: '35px', backgroundColor: '#ddd', borderRadius: '4px', overflow: 'hidden' }}>
                    {uploading && <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: `${uploadProgress}%`, backgroundColor: '#4CAF50', transition: 'width 0.2s ease' }} />}
                    <button className={uploading ? "" : "hover-btn"} onClick={handleUploadPDF} disabled={uploading} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: uploading ? 'transparent' : '#ff5722', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>{uploading ? `Uploading... ${uploadProgress}%` : "Upload PDF"}</button>
                  </div>
                  {uploading && <button className="hover-btn" onClick={handleCancelUpload} style={{ width: '60px', height: '35px', backgroundColor: '#F44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>Cancel</button>}
                </div>
              </div>

              <div className="card-hover" style={{ flex: '1 1 280px', ...boxStyle }}>
                <h3 style={{marginTop: 0, color: '#2196F3', fontSize: '16px'}}>Add Contact</h3>
                <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Name..." style={inputStyle} />
                <input type="text" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} placeholder="Phone number..." style={inputStyle} />
                <input type="file" accept="image/*" onChange={(e) => setContactImage(e.target.files[0])} style={{ marginBottom: '10px', fontSize: '12px' }} />
                <button className="hover-btn" onClick={handleSaveContact} disabled={contactUploading} style={{ width: '100%', padding: '10px', backgroundColor: '#2196F3', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold', fontSize: '13px' }}>{contactUploading ? "Saving..." : "Save Contact"}</button>
              </div>

              <div className="card-hover" style={{ flex: '1 1 280px', ...boxStyle }}>
                <h3 style={{marginTop: 0, color: '#9c27b0', fontSize: '16px'}}>Add Notice (বিজ্ঞপ্তি)</h3>
                <input type="text" value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} placeholder="Notice Title..." style={inputStyle} />
                <textarea value={noticeDesc} onChange={(e) => setNoticeDesc(e.target.value)} placeholder="Notice details..." style={inputStyle} />
                <input type="file" accept="image/*" onChange={(e) => setNoticeImage(e.target.files[0])} style={{ marginBottom: '10px', fontSize: '12px' }} />
                <button className="hover-btn" onClick={handleSaveNotice} disabled={noticeUploading} style={{ width: '100%', padding: '10px', backgroundColor: '#9c27b0', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold', fontSize: '13px' }}>{noticeUploading ? "Posting..." : "Publish Notice"}</button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2.5: MANAGE GAZALS */}
        {activeTab === 'gazals' && (
          <div>
            <h2 style={{ color: '#673ab7', marginTop: 0, borderBottom: '2px solid #673ab7', paddingBottom: '10px', fontSize: '20px' }}>Manage Gazals (গজল)</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px' }}>
              {gazalsList.map((item) => (
                <div key={item.id} className="card-hover" style={boxStyle}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                    {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '50px', height: '50px', borderRadius: '5px', objectFit: 'cover' }} />}
                    <div>
                      <strong style={{ fontSize: '14px' }}>[Serial: {item.order || 0}] {item.authorName}</strong> <br/>
                      <span style={{ color: '#0f562a', fontSize: '11px', fontWeight: 'bold' }}>({item.title})</span>
                      <p style={{ margin: '4px 0 0 0', fontSize: '12px', maxHeight: '50px', overflow: 'hidden', color: '#555' }}>{item.description}</p>
                    </div>
                  </div>
                  <div style={{ padding: '6px', backgroundColor: '#f9f9f9', border: '1px dashed #ccc', fontSize: '11px', borderRadius: '4px' }}>
                    <label style={{ fontWeight: 'bold' }}>Change Image:</label>
                    <input type="file" accept="image/*" onChange={(e) => handleUpdateImage("gazals", item.id, e.target.files[0])} style={{ display: 'block', marginTop: '4px', fontSize: '11px' }} />
                  </div>
                  <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    <button className="hover-btn" onClick={() => handleEdit("gazals", item.id, "order", item.order || 0)} style={{ ...btnStyle, backgroundColor: '#673AB7', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Serial</button>
                    <button className="hover-btn" onClick={() => handleEdit("gazals", item.id, "authorName", item.authorName)} style={{ ...btnStyle, backgroundColor: '#00BCD4', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Author</button>
                    <button className="hover-btn" onClick={() => handleEdit("gazals", item.id, "title", item.title)} style={{ ...btnStyle, backgroundColor: '#03A9F4', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Title</button>
                    <button className="hover-btn" onClick={() => handleEdit("gazals", item.id, "description", item.description)} style={{ ...btnStyle, backgroundColor: '#FFC107', color: 'black', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Lyrics</button>
                    <button className="hover-btn" onClick={() => handleDelete("gazals", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336', flex: '1 1 100%', margin: 0, padding: '8px' }}>Delete</button>
                  </div>
                </div>
              ))}
              {gazalsList.length === 0 && <p style={{fontSize: '14px'}}>কোনো গজল নেই।</p>}
            </div>
          </div>
        )}

        {/* TAB 3: MANAGE JIBONI */}
        {activeTab === 'jiboni' && (
          <div>
            <h2 style={{ color: '#e91e63', marginTop: 0, borderBottom: '2px solid #e91e63', paddingBottom: '10px', fontSize: '20px' }}>Manage Jiboni</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px' }}>
              {jiboniList.map((item) => (
                <div key={item.id} className="card-hover" style={boxStyle}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                    {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '50px', height: '50px', borderRadius: '5px', objectFit: 'cover' }} />}
                    <div>
                      <strong style={{ fontSize: '14px' }}>[Serial: {item.order || 0}] {item.authorName}</strong> <br/>
                      <span style={{ color: '#0f562a', fontSize: '11px', fontWeight: 'bold' }}>({item.title})</span>
                      <p style={{ margin: '4px 0 0 0', fontSize: '12px', maxHeight: '50px', overflow: 'hidden', color: '#555' }}>{item.description}</p>
                    </div>
                  </div>
                  <div style={{ padding: '6px', backgroundColor: '#f9f9f9', border: '1px dashed #ccc', fontSize: '11px', borderRadius: '4px' }}>
                    <label style={{ fontWeight: 'bold' }}>Change Image:</label>
                    <input type="file" accept="image/*" onChange={(e) => handleUpdateImage("jiboni", item.id, e.target.files[0])} style={{ display: 'block', marginTop: '4px', fontSize: '11px' }} />
                  </div>
                  <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    <button className="hover-btn" onClick={() => handleEdit("jiboni", item.id, "order", item.order || 0)} style={{ ...btnStyle, backgroundColor: '#673AB7', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Serial</button>
                    <button className="hover-btn" onClick={() => handleEdit("jiboni", item.id, "authorName", item.authorName)} style={{ ...btnStyle, backgroundColor: '#00BCD4', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Name</button>
                    <button className="hover-btn" onClick={() => handleEdit("jiboni", item.id, "title", item.title)} style={{ ...btnStyle, backgroundColor: '#03A9F4', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Title</button>
                    <button className="hover-btn" onClick={() => handleEdit("jiboni", item.id, "description", item.description)} style={{ ...btnStyle, backgroundColor: '#FFC107', color: 'black', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Detail</button>
                    <button className="hover-btn" onClick={() => handleDelete("jiboni", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336', flex: '1 1 100%', margin: 0, padding: '8px' }}>Delete</button>
                  </div>
                </div>
              ))}
              {jiboniList.length === 0 && <p style={{fontSize: '14px'}}>কোনো জীবনী নেই।</p>}
            </div>
          </div>
        )}

        {/* TAB 4: MANAGE QUOTES */}
        {activeTab === 'quotes' && (
          <div>
            <h2 style={{ color: '#4CAF50', marginTop: 0, borderBottom: '2px solid #4CAF50', paddingBottom: '10px', fontSize: '20px' }}>Manage Quotes</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px' }}>
              {quotesList.map((item) => (
                <div key={item.id} className="card-hover" style={boxStyle}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                    {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} />}
                    <div>
                      <strong style={{ fontSize: '14px' }}>[Serial: {item.order || 0}] {item.authorName}</strong> <br/>
                      <span style={{ color: '#0f562a', fontSize: '11px', fontWeight: 'bold' }}>({item.title || "উপদেশ"})</span>
                      <p style={{ margin: '4px 0 0 0', fontSize: '12px', maxHeight: '45px', overflow: 'hidden', color: '#555', fontStyle: 'italic' }}>"{item.bani}"</p>
                    </div>
                  </div>
                  <div style={{ padding: '6px', backgroundColor: '#f9f9f9', border: '1px dashed #ccc', fontSize: '11px', borderRadius: '4px' }}>
                    <label style={{ fontWeight: 'bold' }}>Change Image:</label>
                    <input type="file" accept="image/*" onChange={(e) => handleUpdateImage("quotes", item.id, e.target.files[0])} style={{ display: 'block', marginTop: '4px', fontSize: '11px' }} />
                  </div>
                  <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    <button className="hover-btn" onClick={() => handleEdit("quotes", item.id, "order", item.order || 0)} style={{ ...btnStyle, backgroundColor: '#673AB7', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Serial</button>
                    <button className="hover-btn" onClick={() => handleEdit("quotes", item.id, "authorName", item.authorName)} style={{ ...btnStyle, backgroundColor: '#00BCD4', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Author</button>
                    <button className="hover-btn" onClick={() => handleEdit("quotes", item.id, "title", item.title)} style={{ ...btnStyle, backgroundColor: '#03A9F4', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Title</button>
                    <button className="hover-btn" onClick={() => handleEdit("quotes", item.id, "bani", item.bani)} style={{ ...btnStyle, backgroundColor: '#FFC107', color: 'black', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Quote</button>
                    <button className="hover-btn" onClick={() => handleDelete("quotes", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336', flex: '1 1 100%', margin: 0, padding: '8px' }}>Delete</button>
                  </div>
                </div>
              ))}
              {quotesList.length === 0 && <p style={{fontSize: '14px'}}>কোনো কোটস নেই।</p>}
            </div>
          </div>
        )}

        {/* TAB 5: MANAGE PDFS */}
        {activeTab === 'pdfs' && (
          <div>
            <h2 style={{ color: '#ff5722', marginTop: 0, borderBottom: '2px solid #ff5722', paddingBottom: '10px', fontSize: '20px' }}>Manage PDFs</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '15px' }}>
              {pdfsList.map((item) => (
                <div key={item.id} className="card-hover" style={boxStyle}>
                  <div style={{ marginBottom: '8px', fontSize: '14px' }}><strong>📚 {item.title}</strong></div>
                  <div style={{ marginTop: '15px', display: 'flex', gap: '8px' }}>
                    <button className="hover-btn" onClick={() => handleEdit("pdfs", item.id, "title", item.title)} style={{ ...btnStyle, backgroundColor: '#03A9F4', flex: 1, margin: 0, padding: '8px' }}>Edit Title</button>
                    <button className="hover-btn" onClick={() => handleDelete("pdfs", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336', flex: 1, margin: 0, padding: '8px' }}>Delete</button>
                  </div>
                </div>
              ))}
              {pdfsList.length === 0 && <p style={{fontSize: '14px'}}>কোনো পিডিএফ নেই।</p>}
            </div>
          </div>
        )}

        {/* TAB 6: MANAGE CONTACTS */}
        {activeTab === 'contacts' && (
          <div>
            <h2 style={{ color: '#2196F3', marginTop: 0, borderBottom: '2px solid #2196F3', paddingBottom: '10px', fontSize: '20px' }}>Manage Contacts</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '15px' }}>
              {contactsList.map((item) => (
                <div key={item.id} className="card-hover" style={boxStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                    {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '45px', height: '45px', borderRadius: '50%', objectFit: 'cover' }} />}
                    <div>
                      <strong style={{ fontSize: '14px' }}>{item.name}</strong>
                      <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#555' }}>📞 {item.phone}</p>
                    </div>
                  </div>
                  <div style={{ padding: '6px', backgroundColor: '#f9f9f9', border: '1px dashed #ccc', fontSize: '11px', borderRadius: '4px' }}>
                    <label style={{ fontWeight: 'bold' }}>Change Image:</label>
                    <input type="file" accept="image/*" onChange={(e) => handleUpdateImage("contacts", item.id, e.target.files[0])} style={{ display: 'block', marginTop: '4px', fontSize: '11px' }} />
                  </div>
                  <div style={{ marginTop: '12px', display: 'flex', gap: '6px' }}>
                    <button className="hover-btn" onClick={() => handleEdit("contacts", item.id, "name", item.name)} style={{ ...btnStyle, backgroundColor: '#FFC107', color: 'black', flex: 1, margin: 0, padding: '8px' }}>Edit Name</button>
                    <button className="hover-btn" onClick={() => handleEdit("contacts", item.id, "phone", item.phone)} style={{ ...btnStyle, backgroundColor: '#4CAF50', flex: 1, margin: 0, padding: '8px' }}>Edit Number</button>
                    <button className="hover-btn" onClick={() => handleDelete("contacts", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336', flex: 1, margin: 0, padding: '8px' }}>Delete</button>
                  </div>
                </div>
              ))}
              {contactsList.length === 0 && <p style={{fontSize: '14px'}}>কোনো কন্টাক্ট নেই।</p>}
            </div>
          </div>
        )}

        {/* TAB 7: MANAGE NOTICES */}
        {activeTab === 'notices' && (
          <div>
            <h2 style={{ color: '#9c27b0', marginTop: 0, borderBottom: '2px solid #9c27b0', paddingBottom: '10px', fontSize: '20px' }}>Manage Notices</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px' }}>
              {noticesList.map((item) => (
                <div key={item.id} className="card-hover" style={boxStyle}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                    {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '50px', height: '50px', borderRadius: '6px', objectFit: 'cover' }} />}
                    <div>
                      <strong style={{ fontSize: '14px' }}>📌 {item.title}</strong>
                      <p style={{ margin: '4px 0 0 0', fontSize: '12px', maxHeight: '50px', overflow: 'hidden', color: '#555' }}>{item.description}</p>
                    </div>
                  </div>
                  <div style={{ padding: '6px', backgroundColor: '#f9f9f9', border: '1px dashed #ccc', fontSize: '11px', borderRadius: '4px' }}>
                    <label style={{ fontWeight: 'bold' }}>Change Image:</label>
                    <input type="file" accept="image/*" onChange={(e) => handleUpdateImage("notices", item.id, e.target.files[0])} style={{ display: 'block', marginTop: '4px', fontSize: '11px' }} />
                  </div>
                  <div style={{ marginTop: '12px', display: 'flex', gap: '6px' }}>
                    <button className="hover-btn" onClick={() => handleEdit("notices", item.id, "title", item.title)} style={{ ...btnStyle, backgroundColor: '#03A9F4', flex: 1, margin: 0, padding: '8px' }}>Edit Title</button>
                    <button className="hover-btn" onClick={() => handleEdit("notices", item.id, "description", item.description)} style={{ ...btnStyle, backgroundColor: '#FFC107', color: 'black', flex: 1, margin: 0, padding: '8px' }}>Edit Notice</button>
                    <button className="hover-btn" onClick={() => handleDelete("notices", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336', flex: 1, margin: 0, padding: '8px' }}>Delete</button>
                  </div>
                </div>
              ))}
              {noticesList.length === 0 && <p style={{fontSize: '14px'}}>কোনো বিজ্ঞপ্তি নেই।</p>}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;