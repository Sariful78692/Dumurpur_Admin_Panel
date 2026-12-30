import React, { useState, useEffect, useRef } from 'react';
import { db } from './firebase';
import logo from './assets/Dumurpur_logo-square.png';
import { collection, addDoc, doc, deleteDoc, updateDoc, setDoc, onSnapshot } from 'firebase/firestore';
import Login from './Login'; // লগইন পেজ ইমপোর্ট করা হলো

const DEFAULT_ADMIN_AUTH = { username: 'admin', password: '123456', recoveryCode: '1122' };

function App() {
  // Login State
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('admin_logged_in') === 'true');
  const [adminAuth, setAdminAuth] = useState(DEFAULT_ADMIN_AUTH);
  const [authDocId, setAuthDocId] = useState(null);

  // Active Tab & Sidebar State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [openMenu, setOpenMenu] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Settings State
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRecoveryCode, setNewRecoveryCode] = useState('');

  // Data States
  const [stats, setStats] = useState({ quotes: 0, contacts: 0, pdfs: 0, notices: 0, jibonis: 0, gazals: 0, namaz_shiksha: 0, about: 0 });
  const [quotesList, setQuotesList] = useState([]);
  const [contactsList, setContactsList] = useState([]);
  const [pdfsList, setPdfsList] = useState([]);
  const [noticesList, setNoticesList] = useState([]);
  const [jiboniList, setJiboniList] = useState([]);
  const [gazalsList, setGazalsList] = useState([]);
  const [namaz_shikshaList, setnamaz_shikshaList] = useState([]);
  const [aboutList, setAboutList] = useState([]);
  const [welcomeImages, setWelcomeImages] = useState([]);
  const [welcomeImageIndex, setWelcomeImageIndex] = useState(0);
  const [welcomeImageUrl, setWelcomeImageUrl] = useState('');
  const [welcomeImageOrder, setWelcomeImageOrder] = useState('');
  const [editingWelcomeImage, setEditingWelcomeImage] = useState(null);
  const [welcomeImageFile, setWelcomeImageFile] = useState(null);
  const [welcomeImageUploading, setWelcomeImageUploading] = useState(false);
  const [pushTokens, setPushTokens] = useState([]);
  const [appInstalls, setAppInstalls] = useState([]);
  const [linkForms, setLinkForms] = useState({
    location: { title: 'Location', description: 'Darbar Sharif location', icon: 'location', url: '' },
    youtube: { title: 'YouTube', description: 'Official YouTube channel', icon: 'youtube', url: '' },
    facebook: { title: 'Facebook', description: 'Official Facebook group', icon: 'facebook', url: '' },
    whatsapp: { title: 'WhatsApp', description: 'Darbar WhatsApp group', icon: 'whatsapp', url: '' },
  });

  // Form States
  const [author, setAuthor] = useState(''); const [quoteTitle, setQuoteTitle] = useState(''); const [quoteOrder, setQuoteOrder] = useState(''); const [quote, setQuote] = useState(''); const [quoteImage, setQuoteImage] = useState(null); const [quoteUploading, setQuoteUploading] = useState(false);
  const [contactName, setContactName] = useState(''); const [contactNumber, setContactNumber] = useState(''); const [contactImage, setContactImage] = useState(null); const [contactUploading, setContactUploading] = useState(false);
  const [pdfTitle, setPdfTitle] = useState(''); const [pdfFile, setPdfFile] = useState(null); const [uploading, setUploading] = useState(false); const [uploadProgress, setUploadProgress] = useState(0); const xhrRef = useRef(null);
  const [noticeTitle, setNoticeTitle] = useState(''); const [noticeDesc, setNoticeDesc] = useState(''); const [noticeImage, setNoticeImage] = useState(null); const [noticeUploading, setNoticeUploading] = useState(false);
  
  const [jiboniAuthor, setJiboniAuthor] = useState(''); const [jiboniTitle, setJiboniTitle] = useState(''); const [jiboniDesc, setJiboniDesc] = useState(''); const [jiboniOrder, setJiboniOrder] = useState(''); const [jiboniImage, setJiboniImage] = useState(null); const [jiboniUploading, setJiboniUploading] = useState(false);
  const [gazalAuthor, setGazalAuthor] = useState(''); const [gazalTitle, setGazalTitle] = useState(''); const [gazalDesc, setGazalDesc] = useState(''); const [gazalOrder, setGazalOrder] = useState(''); const [gazalImage, setGazalImage] = useState(null); const [gazalUploading, setGazalUploading] = useState(false);

  // Namaz Shiksha & About Form States
  const [namazTitle, setNamazTitle] = useState(''); const [namazDesc, setNamazDesc] = useState(''); const [namazOrder, setNamazOrder] = useState(''); const [namazImage, setNamazImage] = useState(null); const [namazUploading, setNamazUploading] = useState(false);
  const [aboutTitle, setAboutTitle] = useState(''); const [aboutDesc, setAboutDesc] = useState(''); const [aboutOrder, setAboutOrder] = useState(''); const [aboutImage, setAboutImage] = useState(null); const [aboutUploading, setAboutUploading] = useState(false);
  
  const [editModal, setEditModal] = useState({ isOpen: false, collectionName: '', id: '', fieldToUpdate: '', value: '' });

  const [notifyTitle, setNotifyTitle] = useState('');
  const [notifyBody, setNotifyBody] = useState('');
  const [isSendingNotify, setIsSendingNotify] = useState(false);
  const [bannerMessage, setBannerMessage] = useState('');
  const [bannerHtml, setBannerHtml] = useState('');
  const [bannerActive, setBannerActive] = useState(true);
  const [bannerBold, setBannerBold] = useState(false);
  const [bannerItalic, setBannerItalic] = useState(false);
  const [bannerFontSize, setBannerFontSize] = useState(18);
  const bannerEditorRef = useRef(null);

  // Keep the contentEditable DOM under our control. Updating its HTML through
  // React on every keystroke resets the browser selection/caret to the start.
  useEffect(() => {
    const editor = bannerEditorRef.current;
    if (!editor || document.activeElement === editor) return;
    const nextHtml = bannerHtml || bannerMessage.replace(/\n/g, '<br />');
    if (editor.innerHTML !== nextHtml) editor.innerHTML = nextHtml;
  }, [bannerHtml, bannerMessage]);

  const CLOUD_NAME = "ydypoxjj";
  const UPLOAD_PRESET = "App_database";

  const countWords = (text) => {
    if (!text) return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
  };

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
      if (snapshot.empty) addDoc(collection(db, "admin_credentials"), DEFAULT_ADMIN_AUTH).then(docRef => setAuthDocId(docRef.id));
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
    const unsubNamaz = onSnapshot(collection(db, "namaz_shiksha"), (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      fetched.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
      setnamaz_shikshaList(fetched); setStats(prev => ({ ...prev, namaz_shiksha: snapshot.size }));
    });
    const unsubAbout = onSnapshot(collection(db, "about"), (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      fetched.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
      setAboutList(fetched); setStats(prev => ({ ...prev, about: snapshot.size }));
    });
    const unsubWelcomeImages = onSnapshot(collection(db, "welcome_images"), (snapshot) => {
      const fetched = snapshot.docs
        .map(item => ({ id: item.id, ...item.data() }))
        .map(item => ({ ...item, url: item.image || item.imageUrl || item.photoUrl || item.photo }))
        .filter(item => typeof item.url === 'string' && item.url.trim())
        .sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
      setWelcomeImages(fetched);
      setWelcomeImageIndex(0);
    }, () => setWelcomeImages([]));
    const unsubTokens = onSnapshot(collection(db, "notification_tokens"), (snapshot) => {
      setPushTokens(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubInstalls = onSnapshot(collection(db, "app_installs"), (snapshot) => setAppInstalls(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))));
    const unsubLinks = onSnapshot(collection(db, "links"), (snapshot) => {
      const saved = Object.fromEntries(snapshot.docs.map(item => [item.id, item.data()]));
      setLinkForms(prev => Object.fromEntries(Object.entries(prev).map(([key, value]) => [key, { ...value, ...(saved[key] || {}) }])));
    });
    const unsubBanner = onSnapshot(doc(db, "app_banner", "active"), (snapshot) => {
      if (snapshot.exists()) {
        const banner = snapshot.data();
        setBannerMessage(banner.message || '');
        setBannerHtml(banner.html || '');
        setBannerActive(banner.active !== false);
        setBannerBold(banner.bold === true);
        setBannerItalic(banner.italic === true);
        setBannerFontSize(Math.min(42, Math.max(12, Number(banner.fontSize) || 18)));
      }
    });
    return () => { unsubAuth(); unsubQuotes(); unsubContacts(); unsubPdfs(); unsubNotices(); unsubJiboni(); unsubGazals(); unsubNamaz(); unsubAbout(); unsubWelcomeImages(); unsubTokens(); unsubInstalls(); unsubLinks(); unsubBanner(); };
  }, []);

  useEffect(() => {
    if (welcomeImages.length < 2) return undefined;
    const intervalId = window.setInterval(() => {
      setWelcomeImageIndex(current => (current + 1) % welcomeImages.length);
    }, 2000);
    return () => window.clearInterval(intervalId);
  }, [welcomeImages.length]);

  const handleSaveLink = async (key) => {
    const value = linkForms[key];
    if (!value.url.trim()) { alert('Please enter a link.'); return; }
    try {
      await setDoc(doc(db, 'links', key), { ...value, url: value.url.trim(), order: { location: 1, youtube: 2, facebook: 3, whatsapp: 4 }[key], updatedAt: new Date() }, { merge: true });
      alert(`${value.title} link saved successfully!`);
    } catch { alert('Error saving link.'); }
  };

  const handleSaveWelcomeImage = async () => {
    let url = welcomeImageUrl.trim();
    if (welcomeImageFile) {
      setWelcomeImageUploading(true);
      try { url = await uploadToCloudinaryWithProgress(welcomeImageFile, () => {}, 'image'); }
      catch { alert('Image upload failed.'); setWelcomeImageUploading(false); return; }
      setWelcomeImageUploading(false);
    }
    if (!url) { alert('Please enter an image URL.'); return; }
    const data = { image: url, order: Number(welcomeImageOrder) || 0, updatedAt: new Date() };
    try {
      if (editingWelcomeImage) await updateDoc(doc(db, 'welcome_images', editingWelcomeImage), data);
      else await addDoc(collection(db, 'welcome_images'), data);
      setWelcomeImageUrl(''); setWelcomeImageOrder(''); setWelcomeImageFile(null); setEditingWelcomeImage(null);
    } catch { alert('Could not save welcome image.'); }
  };

  const handleEditWelcomeImage = (image) => {
    setEditingWelcomeImage(image.id); setWelcomeImageUrl(image.url || ''); setWelcomeImageOrder(image.order ?? ''); setWelcomeImageFile(null);
    setActiveTab('welcome_images');
  };

  const handleDeleteWelcomeImage = async (id) => {
    if (!window.confirm('Delete this welcome image?')) return;
    try { await deleteDoc(doc(db, 'welcome_images', id)); } catch { alert('Could not delete welcome image.'); }
  };

  const handleEditLink = async (key) => {
    const current = linkForms[key].url || '';
    const next = window.prompt(`Enter new ${linkForms[key].title} URL:`, current);
    if (next !== null && next.trim() && next.trim() !== current) {
      setLinkForms(prev => ({ ...prev, [key]: { ...prev[key], url: next.trim() } }));
      await setDoc(doc(db, 'links', key), { ...linkForms[key], url: next.trim(), updatedAt: new Date() }, { merge: true });
    }
  };

  const handleRemoveLink = async (key) => {
    if (!window.confirm(`Remove ${linkForms[key].title} link?`)) return;
    try {
      await deleteDoc(doc(db, 'links', key));
      setLinkForms(prev => ({ ...prev, [key]: { ...prev[key], url: '' } }));
    } catch { alert('Error removing link.'); }
  };

  const openSettings = () => {
    setNewUsername(adminAuth.username); setNewPassword(adminAuth.password); setNewRecoveryCode(adminAuth.recoveryCode || '1122'); setShowSettingsModal(true);
  };

  const handleSaveSettings = async () => {
    if(newUsername === "" || newPassword === "" || newRecoveryCode === "") { alert("কোনো ঘর ফাঁকা রাখা যাবে না!"); return; }
    if (!authDocId) { alert("Admin credentials are still loading. Please try again."); return; }
    try {
      await updateDoc(doc(db, "admin_credentials", authDocId), { username: newUsername, password: newPassword, recoveryCode: newRecoveryCode });
      alert("অ্যাডমিন সেটিংস সফলভাবে আপডেট হয়েছে!"); setShowSettingsModal(false);
    } catch { alert("সমস্যা হয়েছে!"); }
  };

  const handleSendNotification = async () => {
    if (!notifyTitle || !notifyBody) { alert("নোটিফিকেশনের শিরোনাম ও মেসেজ লিখুন!"); return; }
    const notificationTokens = Array.from(new Set(
      [...pushTokens, ...appInstalls]
        .map(item => typeof item === 'string' ? item : (item.token || item.pushToken || item.expoPushToken))
        .filter(token => typeof token === 'string' && token.trim())
    ));
    if (notificationTokens.length === 0) { alert("কোনো registered push token পাওয়া যায়নি। App-টি একবার খুলে notification permission দিন।"); return; }
    setIsSendingNotify(true);
    try {
      const messages = notificationTokens.map(token => ({ to: token, sound: 'default', title: notifyTitle.trim(), body: notifyBody.trim() }));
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
    } catch { alert("নোটিফিকেশন পাঠাতে সমস্যা হয়েছে।"); }
    setIsSendingNotify(false);
  };

  const handleSaveBanner = async () => {
    if (!bannerMessage.trim()) { alert("Banner message লিখুন!"); return; }
    try {
      const html = bannerEditorRef.current?.innerHTML || bannerHtml;
      await setDoc(doc(db, "app_banner", "active"), { message: bannerMessage.trim(), html, active: bannerActive, bold: bannerBold, italic: bannerItalic, fontSize: bannerFontSize, updatedAt: new Date() }, { merge: true });
      alert("Banner saved successfully!");
    } catch { alert("Banner save করতে সমস্যা হয়েছে।"); }
  };

  const applyBannerFormat = (command, value = null) => {
    bannerEditorRef.current?.focus();
    document.execCommand(command, false, value);
    if (bannerEditorRef.current) {
      setBannerHtml(bannerEditorRef.current.innerHTML);
      setBannerMessage(bannerEditorRef.current.innerText);
    }
  };

  const applyBannerFontSize = (size) => {
    const editor = bannerEditorRef.current;
    if (!editor) return;
    editor.focus();
    const selection = window.getSelection();
    if (selection?.rangeCount && !selection.isCollapsed && editor.contains(selection.anchorNode)) {
      const range = selection.getRangeAt(0);
      const span = document.createElement('span');
      span.style.fontSize = `${size}px`;
      span.appendChild(range.extractContents());
      range.insertNode(span);
      selection.removeAllRanges();
      selection.selectNodeContents(span);
    }
    setBannerFontSize(size);
    setBannerHtml(editor.innerHTML);
    setBannerMessage(editor.innerText);
  };

  const addBannerEmoji = (emoji) => {
    bannerEditorRef.current?.focus();
    document.execCommand('insertText', false, emoji);
    if (bannerEditorRef.current) {
      setBannerHtml(bannerEditorRef.current.innerHTML);
      setBannerMessage(bannerEditorRef.current.innerText);
    }
  };

  const uploadToCloudinaryWithProgress = (file, onProgress, resourceType = "auto") => {
    return new Promise((resolve, reject) => {
      const formData = new FormData(); formData.append("file", file); formData.append("upload_preset", UPLOAD_PRESET);
      const xhr = new XMLHttpRequest(); xhrRef.current = xhr;
      xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`, true);
      xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded * 100) / e.total)); };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try { resolve(JSON.parse(xhr.responseText).secure_url); }
          catch { reject(new Error("Invalid upload response")); }
        } else {
          let message = `Upload failed (${xhr.status})`;
          try { message = JSON.parse(xhr.responseText)?.error?.message || message; } catch { /* keep status */ }
          reject(new Error(message));
        }
      };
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
      } catch { alert("সমস্যা হয়েছে।"); setQuoteUploading(false); }
    } else alert("নাম এবং বাণী লিখুন!");
  };

  const handleSaveJiboni = async () => {
    if (jiboniAuthor !== "" && jiboniDesc !== "") {
      setJiboniUploading(true);
      try {
        let imageUrl = ""; if (jiboniImage) imageUrl = await uploadToCloudinaryWithProgress(jiboniImage, () => {});
        await addDoc(collection(db, "jiboni"), { authorName: jiboniAuthor, title: jiboniTitle || "উপাধি", description: jiboniDesc, order: Number(jiboniOrder) || 0, imageUrl: imageUrl, dateAdded: new Date() });
        alert("জীবনী সফলভাবে সেভ হয়েছে!"); setJiboniAuthor(''); setJiboniTitle(''); setJiboniDesc(''); setJiboniOrder(''); setJiboniImage(null); setJiboniUploading(false);
      } catch { alert("সমস্যা হয়েছে।"); setJiboniUploading(false); }
    } else alert("নাম এবং বিবরণ লিখুন!");
  };

  const handleSaveGazal = async () => {
    if (gazalAuthor !== "" && gazalDesc !== "") {
      setGazalUploading(true);
      try {
        let imageUrl = ""; if (gazalImage) imageUrl = await uploadToCloudinaryWithProgress(gazalImage, () => {});
        await addDoc(collection(db, "gazals"), { authorName: gazalAuthor, title: gazalTitle || "শিরোনাম", description: gazalDesc, order: Number(gazalOrder) || 0, imageUrl: imageUrl, dateAdded: new Date() });
        alert("গজল সফলভাবে সেভ হয়েছে!"); setGazalAuthor(''); setGazalTitle(''); setGazalDesc(''); setGazalOrder(''); setGazalImage(null); setGazalUploading(false);
      } catch { alert("সমস্যা হয়েছে।"); setGazalUploading(false); }
    } else alert("নাম এবং লিরিক্স লিখুন!");
  };

  const handleSavenamaz_shiksha = async () => {
    if (namazTitle !== "" && namazDesc !== "") {
      setNamazUploading(true);
      try {
        let imageUrl = ""; if (namazImage) imageUrl = await uploadToCloudinaryWithProgress(namazImage, () => {});
        await addDoc(collection(db, "namaz_shiksha"), { title: namazTitle, description: namazDesc, order: Number(namazOrder) || 0, imageUrl: imageUrl, dateAdded: new Date() });
        alert("নামাজ শিক্ষার অধ্যায় সেভ হয়েছে!"); setNamazTitle(''); setNamazDesc(''); setNamazOrder(''); setNamazImage(null); setNamazUploading(false);
      } catch { alert("সমস্যা হয়েছে।"); setNamazUploading(false); }
    } else alert("শিরোনাম এবং বিবরণ লিখুন!");
  };

  const handleSaveAbout = async () => {
    if (aboutTitle !== "" && aboutDesc !== "") {
      setAboutUploading(true);
      try {
        let imageUrl = ""; if (aboutImage) imageUrl = await uploadToCloudinaryWithProgress(aboutImage, () => {});
        await addDoc(collection(db, "about"), { title: aboutTitle, description: aboutDesc, order: Number(aboutOrder) || 0, imageUrl: imageUrl, dateAdded: new Date() });
        alert("About তথ্য সেভ হয়েছে!"); setAboutTitle(''); setAboutDesc(''); setAboutOrder(''); setAboutImage(null); setAboutUploading(false);
      } catch { alert("সমস্যা হয়েছে।"); setAboutUploading(false); }
    } else alert("শিরোনাম এবং বিবরণ লিখুন!");
  };

  const handleSaveContact = async () => {
    if (contactName !== "" && contactNumber !== "") {
      setContactUploading(true);
      try {
        let imageUrl = ""; if (contactImage) imageUrl = await uploadToCloudinaryWithProgress(contactImage, () => {});
        await addDoc(collection(db, "contacts"), { name: contactName, phone: contactNumber, imageUrl: imageUrl, dateAdded: new Date() });
        alert("কন্টাক্ট সেভ হয়েছে!"); setContactName(''); setContactNumber(''); setContactImage(null); setContactUploading(false);
      } catch { alert("সমস্যা হয়েছে।"); setContactUploading(false); }
    } else alert("নাম এবং নম্বর লিখুন!");
  };

  const handleUploadPDF = async () => {
    if (pdfTitle !== "" && pdfFile !== null) {
      const isPdf = pdfFile.type === "application/pdf" || pdfFile.name.toLowerCase().endsWith(".pdf");
      if (!isPdf) { alert("Only PDF files are allowed."); return; }
      if (pdfFile.size > 10 * 1024 * 1024) { alert("PDF must be smaller than 10 MB."); return; }
      setUploading(true); setUploadProgress(0);
      try {
        const pdfUrl = await uploadToCloudinaryWithProgress(pdfFile, (progress) => { setUploadProgress(progress); }, "image");
        await addDoc(collection(db, "pdfs"), { title: pdfTitle, url: pdfUrl, dateAdded: new Date() });
        alert("পিডিএফ আপলোড হয়েছে!"); setPdfTitle(''); setPdfFile(null); setUploading(false); setUploadProgress(0);
      } catch (error) { if (error.message !== "Upload cancelled") alert(`PDF upload failed: ${error.message}`); setUploading(false); setUploadProgress(0); }
    } else alert("নাম এবং ফাইল সিলেক্ট করুন!");
  };

  const handleSaveNotice = async () => {
    if (noticeTitle !== "" && noticeDesc !== "") {
      setNoticeUploading(true);
      try {
        let imageUrl = ""; if (noticeImage) imageUrl = await uploadToCloudinaryWithProgress(noticeImage, () => {});
        await addDoc(collection(db, "notices"), { title: noticeTitle, description: noticeDesc, imageUrl: imageUrl, dateAdded: new Date() });
        alert("বিজ্ঞপ্তি প্রকাশিত হয়েছে!"); setNoticeTitle(''); setNoticeDesc(''); setNoticeImage(null); setNoticeUploading(false);
      } catch { alert("সমস্যা হয়েছে।"); setNoticeUploading(false); }
    } else alert("শিরোনাম এবং বিবরণ লিখুন!");
  };

  const handleDelete = async (collectionName, id) => {
    if (window.confirm("Are you sure you want to delete this?")) {
      try { await deleteDoc(doc(db, collectionName, id)); alert("Deleted successfully!"); } catch { alert("Error deleting data."); }
    }
  };

  const handleUpdateImage = async (collectionName, id, file) => {
    if (file) {
      alert("ছবি আপডেট হচ্ছে...");
      try {
        const newImageUrl = await uploadToCloudinaryWithProgress(file, () => {});
        await updateDoc(doc(db, collectionName, id), { imageUrl: newImageUrl });
        alert("Image updated successfully!");
      } catch { alert("Error updating image."); }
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
        } catch { alert("Error updating data."); }
      }
    }
  };

  const handleSaveModal = async () => {
    try {
      await updateDoc(doc(db, editModal.collectionName, editModal.id), { [editModal.fieldToUpdate]: editModal.value });
      alert("Updated successfully!"); setEditModal({ isOpen: false, collectionName: '', id: '', fieldToUpdate: '', value: '' });
    } catch { alert("Error updating data."); }
  };

  const gazalAuthors = Array.from(new Set(gazalsList.map(item => item.authorName?.trim()).filter(Boolean))).sort();
  const jiboniAuthors = Array.from(new Set(jiboniList.map(item => item.authorName?.trim()).filter(Boolean))).sort();
  const quoteAuthors = Array.from(new Set(quotesList.map(item => item.authorName?.trim()).filter(Boolean))).sort();
  const pdfTitles = Array.from(new Set(pdfsList.map(item => item.title?.trim()).filter(Boolean))).sort();

  const menuItems = [
    { id: 'installs', label: 'App Installs', icon: '📱', hasSubmenu: false },
    { id: 'dashboard', label: 'Dashboard', icon: '🏠', hasSubmenu: false },
    { id: 'welcome_images', label: 'Welcome Images', icon: '🖼️', hasSubmenu: false },
    { id: 'add', label: 'Add Content', icon: '➕', hasSubmenu: false },
    { id: 'gazals', label: 'Manage Gazals', icon: '🎶', hasSubmenu: true, submenuData: gazalAuthors },
    { id: 'jiboni', label: 'Manage Jiboni', icon: '📖', hasSubmenu: true, submenuData: jiboniAuthors },
    { id: 'quotes', label: 'Manage Quotes', icon: '💬', hasSubmenu: true, submenuData: quoteAuthors },
    { id: 'namaz', label: 'Manage Namaz Shiksha', icon: '🕌', hasSubmenu: false },
    { id: 'about', label: 'Manage About', icon: 'ℹ️', hasSubmenu: false },
    { id: 'pdfs', label: 'Manage PDFs', icon: '📚', hasSubmenu: true, submenuData: pdfTitles },
    { id: 'contacts', label: 'Manage Contacts', icon: '📞', hasSubmenu: false },
    { id: 'notices', label: 'Manage Notices', icon: '📌', hasSubmenu: false },
    { id: 'links', label: 'Manage Links', icon: '🔗', hasSubmenu: false },
  ];

  const handleMainMenuClick = (item) => {
    setActiveTab(item.id);
    setSelectedFilter(null);
    if (item.hasSubmenu) {
      setOpenMenu(openMenu === item.id ? null : item.id);
    } else {
      setOpenMenu(null);
      if (isMobile) setIsSidebarOpen(false);
    }
  };

  const handleSubmenuClick = (tabId, filterValue) => {
    setActiveTab(tabId);
    setSelectedFilter(filterValue);
    if (isMobile) setIsSidebarOpen(false);
  };

  if (!isLoggedIn) {
    return <Login adminAuth={adminAuth} authDocId={authDocId} onLoginSuccess={() => { localStorage.setItem('admin_logged_in', 'true'); setIsLoggedIn(true); }} />;
  }

  const displayGazals = selectedFilter ? gazalsList.filter(item => item.authorName?.trim() === selectedFilter) : gazalsList;
  const displayJiboni = selectedFilter ? jiboniList.filter(item => item.authorName?.trim() === selectedFilter) : jiboniList;
  const displayQuotes = selectedFilter ? quotesList.filter(item => item.authorName?.trim() === selectedFilter) : quotesList;
  const displayPdfs = selectedFilter ? pdfsList.filter(item => item.title?.trim() === selectedFilter) : pdfsList;
  const mobileAppInstalls = appInstalls.filter(item => {
    const platform = String(item.platform || item.device || '').toLowerCase();
    const os = String(item.os || item.osVersion || '').toLowerCase();
    return !platform.includes('web browser') && !platform.includes('browser') && !os.includes('win32');
  }).reduce((unique, item) => {
    const deviceKey = item.deviceId || item.installId || item.deviceIdentifier || item.token || item.id;
    const existingIndex = unique.findIndex(existing => {
      const existingKey = existing.deviceId || existing.installId || existing.deviceIdentifier || existing.token || existing.id;
      return existingKey === deviceKey;
    });

    if (existingIndex === -1) unique.push(item);
    else {
      const currentDate = item.installedAt?.toDate ? item.installedAt.toDate().getTime() : new Date(item.installedAt || 0).getTime();
      const existingDate = unique[existingIndex].installedAt?.toDate ? unique[existingIndex].installedAt.toDate().getTime() : new Date(unique[existingIndex].installedAt || 0).getTime();
      if (currentDate > existingDate) unique[existingIndex] = item;
    }
    return unique;
  }, []);

  const boxStyle = { padding: '20px', border: '1px solid #ddd', borderRadius: '8px', marginBottom: '15px', backgroundColor: '#fff' };
  const btnStyle = { padding: '6px 12px', marginLeft: '5px', marginTop: '5px', cursor: 'pointer', border: 'none', borderRadius: '4px', color: 'white', fontSize: '12px' };
  const inputStyle = { width: '100%', padding: '10px 12px', marginBottom: '14px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box', fontSize: '14px', outline: 'none' };
  const formatButtonStyle = { padding: '5px 9px', border: '1px solid #c7a62a', borderRadius: '4px', background: '#fff', cursor: 'pointer', minWidth: '30px', lineHeight: 1.2 };
  const largeTextareaStyle = { width: '100%', minHeight: '340px', padding: '12px 15px', marginBottom: '8px', border: '1.5px solid #bbb', borderRadius: '6px', boxSizing: 'border-box', fontSize: '14.5px', lineHeight: '1.7', fontFamily: 'inherit', resize: 'vertical', outline: 'none', backgroundColor: '#fafbfc' };

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif', backgroundColor: '#f4f7f6', overflow: 'hidden' }}>
      <style>{`
        .hover-btn { transition: all 0.3s ease; } .hover-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 8px rgba(0,0,0,0.2); filter: brightness(1.1); } .hover-btn:active { transform: translateY(0); box-shadow: none; }
        .menu-item { transition: all 0.25s ease; border-radius: 4px; } .menu-item:hover { background-color: rgba(255,255,255,0.15) !important; padding-left: 24px !important; }
        .submenu-item { transition: all 0.2s ease; border-radius: 4px; } .submenu-item:hover { background-color: rgba(255,255,255,0.2) !important; color: #f9bf3a !important; padding-left: 45px !important; }
        .card-hover { transition: all 0.3s ease; } .card-hover:hover { transform: translateY(-3px); box-shadow: 0 8px 18px rgba(0,0,0,0.12) !important; }
        input:focus, textarea:focus { border-color: #4CAF50 !important; box-shadow: 0 0 6px rgba(76, 175, 80, 0.35); }
        .sidebar-wrapper { transition: width 0.3s ease, min-width 0.3s ease, transform 0.3s ease; background-color: #0f562a; color: white; display: flex; flex-direction: column; overflow-y: auto; overflow-x: hidden; box-shadow: 2px 0 10px rgba(0,0,0,0.2); height: 100vh; z-index: 1000; }
        .sidebar-open { width: 260px; min-width: 260px; transform: translateX(0); } .sidebar-closed { width: 0px; min-width: 0px; padding: 0 !important; border: none !important; transform: translateX(-100%); }
        .main-content { flex: 1; overflow-y: auto; padding: 20px 30px; position: relative; background-color: #f4f7f6; transition: padding 0.3s ease; }
        .word-count-badge { font-size: 12px; color: #666; background-color: #eef2f5; padding: 3px 8px; border-radius: 4px; display: inline-block; margin-bottom: 12px; font-weight: bold; }
        @media (max-width: 768px) { .sidebar-wrapper { position: absolute; left: 0; top: 0; } .main-content { padding: 15px !important; } .header-title { font-size: 16px !important; } }
      `}</style>
      
      {isMobile && isSidebarOpen && <div onClick={() => setIsSidebarOpen(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 999 }}></div>}
      
      <div className={`sidebar-wrapper ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <div style={{ textAlign: 'center', padding: '14px 15px', backgroundColor: 'rgba(0,0,0,0.15)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <img src={logo} alt="Dumurpur Logo" style={{ width: '58px', height: '58px', borderRadius: '50%', objectFit: 'contain', border: '2px solid #f9bf3a', padding: '2px', display: 'block', margin: '0 auto 8px' }} />
          <h3 style={{ margin: 0, fontSize: '17px' }}>Admin Panel</h3>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 10px' }}>
          {menuItems.map(item => (
            <div key={item.id} style={{ marginBottom: '4px' }}>
              <div 
                className="menu-item" 
                onClick={() => handleMainMenuClick(item)} 
                style={{ padding: '12px 20px', cursor: 'pointer', backgroundColor: activeTab === item.id ? 'rgba(255,255,255,0.2)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '14px', fontWeight: activeTab === item.id ? 'bold' : 'normal' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><span style={{ fontSize: '17px' }}>{item.icon}</span> {item.label}</div>
                {item.hasSubmenu && <span style={{ fontSize: '10px', opacity: 0.8, transition: 'transform 0.3s', transform: openMenu === item.id ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>}
              </div>
              {item.hasSubmenu && (
                <div style={{ maxHeight: openMenu === item.id ? '400px' : '0px', overflowY: 'auto', transition: 'max-height 0.3s ease-in-out', backgroundColor: 'rgba(0,0,0,0.1)' }}>
                  {item.submenuData.length === 0 ? (
                    <p style={{ padding: '8px 40px', fontSize: '12px', color: '#ccc', margin: 0 }}>কোনো ডাটা নেই</p>
                  ) : (
                    <div style={{ padding: '5px 0' }}>
                      <div className="submenu-item" onClick={() => handleSubmenuClick(item.id, null)} style={{ padding: '10px 40px', cursor: 'pointer', fontSize: '13px', color: (activeTab === item.id && selectedFilter === null) ? '#f9bf3a' : '#ddd', fontWeight: (activeTab === item.id && selectedFilter === null) ? 'bold' : 'normal' }}>
                        ▪ <span style={{ marginLeft: '5px' }}>View All</span>
                      </div>
                      {item.submenuData.map(val => (
                        <div key={val} className="submenu-item" onClick={() => handleSubmenuClick(item.id, val)} style={{ padding: '10px 40px', cursor: 'pointer', fontSize: '13px', color: (activeTab === item.id && selectedFilter === val) ? '#f9bf3a' : '#ddd', fontWeight: (activeTab === item.id && selectedFilter === val) ? 'bold' : 'normal', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          ▪ <span style={{ marginLeft: '5px' }}>{val}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        <div style={{ padding: '15px 20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#eaf7ee' }}>Logged in as: <strong>{adminAuth.username}</strong></p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="hover-btn" onClick={openSettings} style={{ flex: 1, padding: '7px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>⚙️ Settings</button>
            <button className="hover-btn" onClick={() => { localStorage.removeItem('admin_logged_in'); setIsLoggedIn(false); }} style={{ flex: 1, padding: '7px', backgroundColor: '#F44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>Logout</button>
          </div>
        </div>
      </div>

      <div className="main-content">
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px', backgroundColor: '#fff', padding: '12px 20px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
          <button className="hover-btn" onClick={() => setIsSidebarOpen(!isSidebarOpen)} style={{ background: '#f4f7f6', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#0f562a', marginRight: '15px', padding: '4px 8px', borderRadius: '5px' }}>☰</button>
          <h3 className="header-title" style={{ margin: 0, color: '#333', fontSize: '18px', fontWeight: '800' }}>
            {menuItems.find(m => m.id === activeTab)?.label} {selectedFilter ? ` > ${selectedFilter}` : ''}
          </h3>
        </div>

        {/* SETTINGS MODAL */}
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

        {/* EDIT CONTENT MODAL */}
        {editModal.isOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.65)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
            <div className="modal-content" style={{ backgroundColor: 'white', padding: '25px', borderRadius: '10px', width: '100%', maxWidth: '850px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 6px 25px rgba(0,0,0,0.25)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <h3 style={{ margin: 0, color: '#333', fontSize: '18px' }}>Edit Content (বিবরণ সম্পাদনা)</h3>
                <span className="word-count-badge">Words: {countWords(editModal.value)}</span>
              </div>
              <textarea value={editModal.value} onChange={(e) => setEditModal({ ...editModal, value: e.target.value })} style={{ ...largeTextareaStyle, minHeight: '380px', flex: 1 }} placeholder="এখানে বড় বিবরণ বা লিরিক্স লিখুন..." />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button className="hover-btn" onClick={() => setEditModal({ isOpen: false, collectionName: '', id: '', fieldToUpdate: '', value: '' })} style={{ padding: '8px 18px', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#F44336', color: 'white', fontSize: '13px', fontWeight: 'bold' }}>Cancel</button>
                <button className="hover-btn" onClick={handleSaveModal} style={{ padding: '8px 18px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>Save Changes</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'welcome_images' && (
          <div>
            <h2 style={{ color: '#075b43', marginTop: 0, borderBottom: '2px solid #c7a62a', paddingBottom: '10px' }}>Welcome Images</h2>
            <div style={boxStyle}>
              <input style={inputStyle} value={welcomeImageUrl} onChange={e => setWelcomeImageUrl(e.target.value)} placeholder="Paste image URL (https://...)" />
              <label style={{ display: 'block', marginBottom: '14px', fontSize: '13px', color: '#555' }}>অথবা ছবি বেছে নিন / ক্যামেরায় ছবি তুলুন:
                <input type="file" accept="image/*" capture="environment" onChange={e => setWelcomeImageFile(e.target.files?.[0] || null)} style={{ display: 'block', marginTop: '7px' }} />
              </label>
              <input style={inputStyle} type="number" value={welcomeImageOrder} onChange={e => setWelcomeImageOrder(e.target.value)} placeholder="Order (1, 2, 3...)" />
              <button className="hover-btn" onClick={handleSaveWelcomeImage} disabled={welcomeImageUploading} style={{ ...btnStyle, backgroundColor: '#075b43', marginLeft: 0, padding: '10px 18px' }}>{welcomeImageUploading ? 'Uploading...' : (editingWelcomeImage ? 'Update Image' : 'Add Image')}</button>
              {editingWelcomeImage && <button onClick={() => { setEditingWelcomeImage(null); setWelcomeImageUrl(''); setWelcomeImageOrder(''); }} style={{ ...btnStyle, backgroundColor: '#777', padding: '10px 18px' }}>Cancel</button>}
            </div>
            {welcomeImages.length === 0 ? <p>No welcome images added yet.</p> : welcomeImages.map(image => (
              <div key={image.id} style={{ ...boxStyle, display: 'flex', gap: '15px', alignItems: 'center' }}>
                <img src={image.url} alt="Welcome" style={{ width: '110px', height: '70px', objectFit: 'cover', borderRadius: '6px' }} />
                <div style={{ flex: 1, overflow: 'hidden' }}><div style={{ fontSize: '13px', wordBreak: 'break-all' }}>{image.url}</div><small>Order: {image.order ?? 0}</small></div>
                <button onClick={() => handleEditWelcomeImage(image)} style={{ ...btnStyle, backgroundColor: '#2196F3' }}>Edit</button>
                <button onClick={() => handleDeleteWelcomeImage(image.id)} style={{ ...btnStyle, backgroundColor: '#F44336' }}>Delete</button>
              </div>
            ))}
          </div>
        )}

        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div>
            <h2 className="welcome-text" style={{ color: '#333', marginTop: 0, marginBottom: '25px', fontSize: '22px' }}>Welcome Dumurpur Chistiya Nizamiya Dorbar Shorif</h2>
            <img
              src={welcomeImages[welcomeImageIndex]?.url || '/KhankahSarif.jpg'}
              alt="Welcome"
              onError={(event) => {
                if (event.currentTarget.src.endsWith('/KhankahSarif.jpg')) return;
                event.currentTarget.src = '/KhankahSarif.jpg';
              }}
              style={{ width: '100%', maxHeight: '360px', objectFit: 'cover', borderRadius: '10px', marginBottom: '20px' }}
            />
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#673ab7', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>Gazals</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.gazals}</h1></div>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#e91e63', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>Jiboni</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.jibonis}</h1></div>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#4CAF50', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>Quotes</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.quotes}</h1></div>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#009688', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>Namaz Shiksha</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.namaz_shiksha}</h1></div>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#3f51b5', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>About</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.about}</h1></div>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#ff5722', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>PDFs</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.pdfs}</h1></div>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#2196F3', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>Contacts</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.contacts}</h1></div>
              <div className="card-hover stats-box" style={{ flex: '1 1 120px', backgroundColor: '#9c27b0', color: 'white', padding: '20px 15px', borderRadius: '10px', textAlign: 'center' }}><h4 style={{margin: '0 0 10px 0', fontSize:'14px'}}>Notices</h4><h1 style={{margin: 0, fontSize: '32px'}}>{stats.notices}</h1></div>
            </div>
          </div>
        )}

        {activeTab === 'links' && (
          <div>
            <h2 style={{ color: '#075b43', marginTop: 0, borderBottom: '2px solid #c7a62a', paddingBottom: '10px', fontSize: '20px' }}>Manage App Links</h2>
            <p style={{ color: '#555' }}>এই link-গুলো App-এর Contact & Links screen-এ realtime দেখাবে।</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '15px' }}>
              {Object.entries(linkForms).map(([key, value]) => (
                <div key={key} style={boxStyle}>
                  <input style={inputStyle} value={value.title} placeholder="Title" onChange={e => setLinkForms(prev => ({ ...prev, [key]: { ...prev[key], title: e.target.value } }))} />
                  <input style={inputStyle} value={value.description} placeholder="Description" onChange={e => setLinkForms(prev => ({ ...prev, [key]: { ...prev[key], description: e.target.value } }))} />
                  <select style={inputStyle} value={value.icon} onChange={e => setLinkForms(prev => ({ ...prev, [key]: { ...prev[key], icon: e.target.value } }))}>
                    <option value="location">Location icon</option>
                    <option value="youtube">YouTube icon</option>
                    <option value="facebook">Facebook icon</option>
                    <option value="whatsapp">WhatsApp icon</option>
                    <option value="link">Generic link icon</option>
                  </select>
                  <input style={inputStyle} value={value.url} placeholder={`Paste ${value.title} URL`} onChange={e => setLinkForms(prev => ({ ...prev, [key]: { ...prev[key], url: e.target.value } }))} />
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button className="hover-btn" onClick={() => handleSaveLink(key)} style={{ ...btnStyle, backgroundColor: '#075b43', margin: 0, padding: '10px 16px' }}>Save Link</button>
                    <button className="hover-btn" onClick={() => handleEditLink(key)} style={{ ...btnStyle, backgroundColor: '#2196F3', margin: 0, padding: '10px 16px' }}>Edit</button>
                    <button className="hover-btn" onClick={() => handleRemoveLink(key)} style={{ ...btnStyle, backgroundColor: '#F44336', margin: 0, padding: '10px 16px' }}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'installs' && (
          <div>
            <h2 style={{ color: '#0f562a', marginTop: 0, borderBottom: '2px solid #0f562a', paddingBottom: '10px', fontSize: '20px' }}>App Install Analytics</h2>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '20px' }}>
              <div style={{ flex: '1 1 180px', background: '#0f562a', color: '#fff', padding: '18px', borderRadius: '10px' }}><div>Total install records</div><strong style={{ fontSize: '30px' }}>{mobileAppInstalls.length}</strong></div>
              <div style={{ flex: '1 1 180px', background: '#2196F3', color: '#fff', padding: '18px', borderRadius: '10px' }}><div>Registered devices</div><strong style={{ fontSize: '30px' }}>{new Set(mobileAppInstalls.map(item => item.deviceId || item.installId || item.token || item.id)).size}</strong></div>
            </div>
              <div style={{ overflowX: 'auto', background: '#fff', borderRadius: '8px', border: '1px solid #ddd' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '720px', fontSize: '13px' }}><thead><tr style={{ background: '#eef5f0', textAlign: 'left' }}>{['#', 'Installed By / Phone', 'Model', 'OS', 'Installed / Updated'].map(title => <th key={title} style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>{title}</th>)}</tr></thead>
                <tbody>{mobileAppInstalls.map((item, index) => <tr key={item.id}><td style={{ padding: '11px', borderBottom: '1px solid #eee' }}>{index + 1}</td><td style={{ padding: '11px', borderBottom: '1px solid #eee' }}>{item.phone || item.deviceName || item.device || item.deviceId || 'Unknown'}</td><td style={{ padding: '11px', borderBottom: '1px solid #eee' }}>{item.model || item.deviceModel || 'Unknown'}</td><td style={{ padding: '11px', borderBottom: '1px solid #eee' }}>{item.os || item.platform || item.osVersion || 'Unknown'}</td><td style={{ padding: '11px', borderBottom: '1px solid #eee' }}>{item.installedAt?.toDate ? item.installedAt.toDate().toLocaleString() : item.installedAt || '—'}</td></tr>)}</tbody>
              </table>
              {mobileAppInstalls.length === 0 && <p style={{ padding: '20px', color: '#666' }}>No mobile app install data found.</p>}
            </div>
          </div>
        )}

        {/* ADD CONTENT TAB */}
        {activeTab === 'add' && (
          <div>
            <h2 className="welcome-text" style={{ color: '#333', marginTop: 0, marginBottom: '20px', fontSize: '20px', borderBottom: '2px solid #ccc', paddingBottom: '10px' }}>Add New Content & Notification</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              <div className="card-hover" style={{ ...boxStyle, borderTop: '4px solid #673ab7' }}>
                <h3 style={{marginTop: 0, color: '#673ab7', fontSize: '18px'}}>Add Gazal (গজল)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                  <input type="text" value={gazalAuthor} onChange={(e) => setGazalAuthor(e.target.value)} placeholder="Author / Singer Name..." style={inputStyle} />
                  <input type="text" value={gazalTitle} onChange={(e) => setGazalTitle(e.target.value)} placeholder="Gazal Title..." style={inputStyle} />
                  <input type="number" value={gazalOrder} onChange={(e) => setGazalOrder(e.target.value)} placeholder="Serial Order (e.g. 1)..." style={inputStyle} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#555' }}>Gazal Lyrics:</label>
                  <span className="word-count-badge">Words: {countWords(gazalDesc)}</span>
                </div>
                <textarea value={gazalDesc} onChange={(e) => setGazalDesc(e.target.value)} placeholder="সম্পূর্ণ গজলের কথা/লিরিক্স এখানে লিখুন..." style={largeTextareaStyle} />
                <input type="file" accept="image/*" onChange={(e) => setGazalImage(e.target.files[0])} style={{ marginBottom: '12px', fontSize: '13px' }} />
                <button className="hover-btn" onClick={handleSaveGazal} disabled={gazalUploading} style={{ width: '100%', padding: '12px', backgroundColor: '#673ab7', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '5px', fontWeight: 'bold', fontSize: '14px' }}>{gazalUploading ? "Saving..." : "Save Gazal"}</button>
              </div>

              <div className="card-hover" style={{ ...boxStyle, borderTop: '4px solid #e91e63' }}>
                <h3 style={{marginTop: 0, color: '#e91e63', fontSize: '18px'}}>Add Jiboni (জীবনী)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                  <input type="text" value={jiboniAuthor} onChange={(e) => setJiboniAuthor(e.target.value)} placeholder="Buzurg / Wali Name..." style={inputStyle} />
                  <input type="text" value={jiboniTitle} onChange={(e) => setJiboniTitle(e.target.value)} placeholder="Title / Upadhi..." style={inputStyle} />
                  <input type="number" value={jiboniOrder} onChange={(e) => setJiboniOrder(e.target.value)} placeholder="Serial Order (e.g. 1)..." style={inputStyle} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#555' }}>Jiboni Details:</label>
                  <span className="word-count-badge">Words: {countWords(jiboniDesc)}</span>
                </div>
                <textarea value={jiboniDesc} onChange={(e) => setJiboniDesc(e.target.value)} placeholder="বুজুর্গের বিস্তারিত জীবনী এখানে লিখুন..." style={largeTextareaStyle} />
                <input type="file" accept="image/*" onChange={(e) => setJiboniImage(e.target.files[0])} style={{ marginBottom: '12px', fontSize: '13px' }} />
                <button className="hover-btn" onClick={handleSaveJiboni} disabled={jiboniUploading} style={{ width: '100%', padding: '12px', backgroundColor: '#e91e63', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '5px', fontWeight: 'bold', fontSize: '14px' }}>{jiboniUploading ? "Saving..." : "Save Jiboni"}</button>
              </div>

              <div className="card-hover" style={{ ...boxStyle, borderTop: '4px solid #4CAF50' }}>
                <h3 style={{marginTop: 0, color: '#4CAF50', fontSize: '18px'}}>Add Quote (বাণী / নসীহত)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                  <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author / Buzurg Name..." style={inputStyle} />
                  <input type="text" value={quoteTitle} onChange={(e) => setQuoteTitle(e.target.value)} placeholder="Title / Upodesh..." style={inputStyle} />
                  <input type="number" value={quoteOrder} onChange={(e) => setQuoteOrder(e.target.value)} placeholder="Serial Order (e.g. 1)..." style={inputStyle} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#555' }}>Quote / Bani Details:</label>
                  <span className="word-count-badge">Words: {countWords(quote)}</span>
                </div>
                <textarea value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="বাণী বা উপদেশ বিস্তারিত লিখুন..." style={{ ...largeTextareaStyle, minHeight: '220px' }} />
                <input type="file" accept="image/*" onChange={(e) => setQuoteImage(e.target.files[0])} style={{ marginBottom: '12px', fontSize: '13px' }} />
                <button className="hover-btn" onClick={handleSaveQuote} disabled={quoteUploading} style={{ width: '100%', padding: '12px', backgroundColor: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '5px', fontWeight: 'bold', fontSize: '14px' }}>{quoteUploading ? "Saving..." : "Save Quote"}</button>
              </div>

              {/* NAMAZ SHIKSHA ADD BOX */}
              <div className="card-hover" style={{ ...boxStyle, borderTop: '4px solid #009688' }}>
                <h3 style={{marginTop: 0, color: '#009688', fontSize: '18px'}}>Add Namaz Shiksha (নামাজ শিক্ষা)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                  <input type="text" value={namazTitle} onChange={(e) => setNamazTitle(e.target.value)} placeholder="Chapter Title (e.g. অজু ও পবিত্রতা)..." style={inputStyle} />
                  <input type="number" value={namazOrder} onChange={(e) => setNamazOrder(e.target.value)} placeholder="Serial Order (e.g. 1)..." style={inputStyle} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#555' }}>Namaz Shiksha Details:</label>
                  <span className="word-count-badge">Words: {countWords(namazDesc)}</span>
                </div>
                <textarea value={namazDesc} onChange={(e) => setNamazDesc(e.target.value)} placeholder="নামাজ শিক্ষার নিয়মাবলী বিস্তারিত এখানে লিখুন..." style={largeTextareaStyle} />
                <input type="file" accept="image/*" onChange={(e) => setNamazImage(e.target.files[0])} style={{ marginBottom: '12px', fontSize: '13px' }} />
                <button className="hover-btn" onClick={handleSavenamaz_shiksha} disabled={namazUploading} style={{ width: '100%', padding: '12px', backgroundColor: '#009688', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '5px', fontWeight: 'bold', fontSize: '14px' }}>{namazUploading ? "Saving..." : "Save Namaz Shiksha"}</button>
              </div>

              {/* ABOUT ADD BOX */}
              <div className="card-hover" style={{ ...boxStyle, borderTop: '4px solid #3f51b5' }}>
                <h3 style={{marginTop: 0, color: '#3f51b5', fontSize: '18px'}}>Add About Info (আমাদের সম্পর্কে / দরবার শরীফ)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                  <input type="text" value={aboutTitle} onChange={(e) => setAboutTitle(e.target.value)} placeholder="Title (e.g. পরিচিতি বা ইতিহাস)..." style={inputStyle} />
                  <input type="number" value={aboutOrder} onChange={(e) => setAboutOrder(e.target.value)} placeholder="Serial Order (e.g. 1)..." style={inputStyle} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#555' }}>About Details:</label>
                  <span className="word-count-badge">Words: {countWords(aboutDesc)}</span>
                </div>
                <textarea value={aboutDesc} onChange={(e) => setAboutDesc(e.target.value)} placeholder="দরবার শরীফের ইতিহাস বা বিবরণ এখানে লিখুন..." style={largeTextareaStyle} />
                <input type="file" accept="image/*" onChange={(e) => setAboutImage(e.target.files[0])} style={{ marginBottom: '12px', fontSize: '13px' }} />
                <button className="hover-btn" onClick={handleSaveAbout} disabled={aboutUploading} style={{ width: '100%', padding: '12px', backgroundColor: '#3f51b5', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '5px', fontWeight: 'bold', fontSize: '14px' }}>{aboutUploading ? "Saving..." : "Save About Info"}</button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '15px' }}>
                <div className="card-hover" style={{ ...boxStyle, border: '2px solid #00BCD4', backgroundColor: '#E0F7FA' }}>
                  <h3 style={{marginTop: 0, color: '#0097A7', fontSize: '16px'}}>🔔 Send Push Notification</h3>
                  <input type="text" value={notifyTitle} onChange={(e) => setNotifyTitle(e.target.value)} placeholder="Notification Title..." style={inputStyle} />
                  <textarea value={notifyBody} onChange={(e) => setNotifyBody(e.target.value)} placeholder="Notification Message..." style={{ ...inputStyle, minHeight: '80px' }} />
                  <button className="hover-btn" onClick={handleSendNotification} disabled={isSendingNotify} style={{ width: '100%', padding: '10px', backgroundColor: '#0097A7', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold', fontSize: '13px' }}>
                    {isSendingNotify ? "Sending..." : "Send Notification"}
                  </button>
                </div>
                <div className="card-hover" style={{ ...boxStyle, border: '2px solid #D4AF37', backgroundColor: '#FFF8E1' }}>
                  <h3 style={{ marginTop: 0, color: '#8A6500', fontSize: '16px' }}>📢 App Banner</h3>
                  <div
                    ref={bannerEditorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={(e) => { setBannerHtml(e.currentTarget.innerHTML); setBannerMessage(e.currentTarget.innerText); }}
                    data-placeholder="Banner message..."
                    style={{ ...inputStyle, minHeight: '140px', marginBottom: '8px', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                  />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center', margin: '8px 0' }}>
                    <button type="button" onClick={() => { applyBannerFormat('bold'); setBannerBold(value => !value); }} aria-label="Toggle bold" style={{ ...formatButtonStyle, fontWeight: 'bold', backgroundColor: bannerBold ? '#D4AF37' : '#fff' }}>B</button>
                    <button type="button" onClick={() => { applyBannerFormat('italic'); setBannerItalic(value => !value); }} aria-label="Toggle italic" style={{ ...formatButtonStyle, fontStyle: 'italic', backgroundColor: bannerItalic ? '#D4AF37' : '#fff' }}>I</button>
                    <button type="button" onClick={() => applyBannerFontSize(Math.max(12, bannerFontSize - 2))} aria-label="Decrease selected text font size" style={formatButtonStyle}>A−</button>
                    <span style={{ minWidth: '42px', textAlign: 'center', fontSize: '12px' }}>{bannerFontSize}px</span>
                    <button type="button" onClick={() => applyBannerFontSize(Math.min(42, bannerFontSize + 2))} aria-label="Increase selected text font size" style={formatButtonStyle}>A＋</button>
                    {['😊', '❤️', '📢', '✨', '🕌'].map(emoji => <button type="button" key={emoji} onClick={() => addBannerEmoji(emoji)} aria-label={`Add ${emoji}`} style={formatButtonStyle}>{emoji}</button>)}
                  </div>
                  <div style={{ marginBottom: '10px', padding: '12px', borderRadius: '5px', background: '#fff', border: '1px dashed #D4AF37', textAlign: 'center', fontWeight: bannerBold ? 'bold' : 'normal', fontStyle: bannerItalic ? 'italic' : 'normal', fontSize: `${bannerFontSize}px`, overflowWrap: 'anywhere' }}>
                    {bannerHtml ? <span dangerouslySetInnerHTML={{ __html: bannerHtml }} /> : (bannerMessage || 'Banner preview')}
                  </div>
                  <label style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '13px', marginBottom: '10px' }}><input type="checkbox" checked={bannerActive} onChange={(e) => setBannerActive(e.target.checked)} /> Show banner in app</label>
                  <button className="hover-btn" onClick={handleSaveBanner} style={{ width: '100%', padding: '10px', backgroundColor: '#B8860B', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold', fontSize: '13px' }}>Save Banner</button>
                </div>
                <div className="card-hover" style={boxStyle}>
                  <h3 style={{marginTop: 0, color: '#ff5722', fontSize: '16px'}}>Upload PDF</h3>
                  <input type="text" value={pdfTitle} onChange={(e) => setPdfTitle(e.target.value)} placeholder="File name..." style={inputStyle} />
                  <input type="file" accept="application/pdf" onChange={(e) => {
                    const selectedFile = e.target.files[0];
                    if (selectedFile && selectedFile.size > 10 * 1024 * 1024) {
                      alert("PDF must be smaller than 10 MB.");
                      e.target.value = "";
                      setPdfFile(null);
                      return;
                    }
                    setPdfFile(selectedFile || null);
                  }} style={{ marginBottom: '15px', fontSize: '12px' }} />
                  <div style={{ display: 'flex', gap: '5px' }}>
                    <div style={{ position: 'relative', flex: 1, height: '35px', backgroundColor: '#ddd', borderRadius: '4px', overflow: 'hidden' }}>
                      {uploading && <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: `${uploadProgress}%`, backgroundColor: '#4CAF50', transition: 'width 0.2s ease' }} />}
                      <button className={uploading ? "" : "hover-btn"} onClick={handleUploadPDF} disabled={uploading} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: uploading ? 'transparent' : '#ff5722', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>{uploading ? `Uploading... ${uploadProgress}%` : "Upload PDF"}</button>
                    </div>
                    {uploading && <button className="hover-btn" onClick={handleCancelUpload} style={{ width: '60px', height: '35px', backgroundColor: '#F44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>Cancel</button>}
                  </div>
                </div>
                <div className="card-hover" style={boxStyle}>
                  <h3 style={{marginTop: 0, color: '#2196F3', fontSize: '16px'}}>Add Contact</h3>
                  <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Name..." style={inputStyle} />
                  <input type="text" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} placeholder="Phone number..." style={inputStyle} />
                  <input type="file" accept="image/*" onChange={(e) => setContactImage(e.target.files[0])} style={{ marginBottom: '10px', fontSize: '12px' }} />
                  <button className="hover-btn" onClick={handleSaveContact} disabled={contactUploading} style={{ width: '100%', padding: '10px', backgroundColor: '#2196F3', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold', fontSize: '13px' }}>{contactUploading ? "Saving..." : "Save Contact"}</button>
                </div>
                <div className="card-hover" style={boxStyle}>
                  <h3 style={{marginTop: 0, color: '#9c27b0', fontSize: '16px'}}>Add Notice (বিজ্ঞপ্তি)</h3>
                  <input type="text" value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} placeholder="Notice Title..." style={inputStyle} />
                  <textarea value={noticeDesc} onChange={(e) => setNoticeDesc(e.target.value)} placeholder="Notice details..." style={{ ...inputStyle, minHeight: '80px' }} />
                  <input type="file" accept="image/*" onChange={(e) => setNoticeImage(e.target.files[0])} style={{ marginBottom: '10px', fontSize: '12px' }} />
                  <button className="hover-btn" onClick={handleSaveNotice} disabled={noticeUploading} style={{ width: '100%', padding: '10px', backgroundColor: '#9c27b0', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold', fontSize: '13px' }}>{noticeUploading ? "Posting..." : "Publish Notice"}</button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* MANAGE GAZALS TAB */}
        {activeTab === 'gazals' && (
          <div>
            <h2 style={{ color: '#673ab7', marginTop: 0, borderBottom: '2px solid #673ab7', paddingBottom: '10px', fontSize: '20px' }}>Manage Gazals {selectedFilter && `- ${selectedFilter}`}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '15px' }}>
              {displayGazals.map((item) => (
                <div key={item.id} className="card-hover" style={boxStyle}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                    {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '50px', height: '50px', borderRadius: '5px', objectFit: 'cover' }} />}
                    <div style={{ flex: 1 }}>
                      <strong style={{ fontSize: '14px' }}>[Serial: {item.order || 0}] {item.authorName}</strong> <br/>
                      <span style={{ color: '#0f562a', fontSize: '12px', fontWeight: 'bold' }}>({item.title})</span>
                      <p style={{ margin: '4px 0 0 0', fontSize: '12px', maxHeight: '70px', overflow: 'hidden', color: '#555', whiteSpace: 'pre-line' }}>{item.description}</p>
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
              {displayGazals.length === 0 && <p style={{fontSize: '14px'}}>কোনো গজল নেই।</p>}
            </div>
          </div>
        )}

        {/* MANAGE JIBONI TAB */}
        {activeTab === 'jiboni' && (
          <div>
            <h2 style={{ color: '#e91e63', marginTop: 0, borderBottom: '2px solid #e91e63', paddingBottom: '10px', fontSize: '20px' }}>Manage Jiboni {selectedFilter && `- ${selectedFilter}`}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '15px' }}>
              {displayJiboni.map((item) => (
                <div key={item.id} className="card-hover" style={boxStyle}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                    {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '50px', height: '50px', borderRadius: '5px', objectFit: 'cover' }} />}
                    <div style={{ flex: 1 }}>
                      <strong style={{ fontSize: '14px' }}>[Serial: {item.order || 0}] {item.authorName}</strong> <br/>
                      <span style={{ color: '#0f562a', fontSize: '12px', fontWeight: 'bold' }}>({item.title})</span>
                      <p style={{ margin: '4px 0 0 0', fontSize: '12px', maxHeight: '70px', overflow: 'hidden', color: '#555', whiteSpace: 'pre-line' }}>{item.description}</p>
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
              {displayJiboni.length === 0 && <p style={{fontSize: '14px'}}>কোনো জীবনী নেই।</p>}
            </div>
          </div>
        )}

        {/* MANAGE QUOTES TAB */}
        {activeTab === 'quotes' && (
          <div>
            <h2 style={{ color: '#4CAF50', marginTop: 0, borderBottom: '2px solid #4CAF50', paddingBottom: '10px', fontSize: '20px' }}>Manage Quotes {selectedFilter && `- ${selectedFilter}`}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '15px' }}>
              {displayQuotes.map((item) => (
                <div key={item.id} className="card-hover" style={boxStyle}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                    {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} />}
                    <div style={{ flex: 1 }}>
                      <strong style={{ fontSize: '14px' }}>[Serial: {item.order || 0}] {item.authorName}</strong> <br/>
                      <span style={{ color: '#0f562a', fontSize: '12px', fontWeight: 'bold' }}>({item.title || "উপদেশ"})</span>
                      <p style={{ margin: '4px 0 0 0', fontSize: '12px', maxHeight: '70px', overflow: 'hidden', color: '#555', fontStyle: 'italic', whiteSpace: 'pre-line' }}>"{item.bani}"</p>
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
              {displayQuotes.length === 0 && <p style={{fontSize: '14px'}}>কোনো কোটস নেই।</p>}
            </div>
          </div>
        )}

        {/* MANAGE NAMAZ SHIKSHA TAB */}
        {activeTab === 'namaz' && (
          <div>
            <h2 style={{ color: '#009688', marginTop: 0, borderBottom: '2px solid #009688', paddingBottom: '10px', fontSize: '20px' }}>Manage Namaz Shiksha</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '15px' }}>
              {namaz_shikshaList.map((item) => (
                <div key={item.id} className="card-hover" style={boxStyle}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                    {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '50px', height: '50px', borderRadius: '5px', objectFit: 'cover' }} />}
                    <div style={{ flex: 1 }}>
                      <strong style={{ fontSize: '14px' }}>[Serial: {item.order || 0}] {item.title}</strong>
                      <p style={{ margin: '4px 0 0 0', fontSize: '12px', maxHeight: '70px', overflow: 'hidden', color: '#555', whiteSpace: 'pre-line' }}>{item.description}</p>
                    </div>
                  </div>
                  <div style={{ padding: '6px', backgroundColor: '#f9f9f9', border: '1px dashed #ccc', fontSize: '11px', borderRadius: '4px' }}>
                    <label style={{ fontWeight: 'bold' }}>Change Image:</label>
                    <input type="file" accept="image/*" onChange={(e) => handleUpdateImage("namaz_shiksha", item.id, e.target.files[0])} style={{ display: 'block', marginTop: '4px', fontSize: '11px' }} />
                  </div>
                  <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    <button className="hover-btn" onClick={() => handleEdit("namaz_shiksha", item.id, "order", item.order || 0)} style={{ ...btnStyle, backgroundColor: '#673AB7', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Serial</button>
                    <button className="hover-btn" onClick={() => handleEdit("namaz_shiksha", item.id, "title", item.title)} style={{ ...btnStyle, backgroundColor: '#03A9F4', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Title</button>
                    <button className="hover-btn" onClick={() => handleEdit("namaz_shiksha", item.id, "description", item.description)} style={{ ...btnStyle, backgroundColor: '#FFC107', color: 'black', flex: '1 1 100%', margin: 0, padding: '8px' }}>Edit Detail</button>
                    <button className="hover-btn" onClick={() => handleDelete("namaz_shiksha", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336', flex: '1 1 100%', margin: 0, padding: '8px' }}>Delete</button>
                  </div>
                </div>
              ))}
              {namaz_shikshaList.length === 0 && <p style={{fontSize: '14px'}}>কোনো নামাজ শিক্ষার তথ্য নেই।</p>}
            </div>
          </div>
        )}

        {/* MANAGE ABOUT TAB */}
        {activeTab === 'about' && (
          <div>
            <h2 style={{ color: '#3f51b5', marginTop: 0, borderBottom: '2px solid #3f51b5', paddingBottom: '10px', fontSize: '20px' }}>Manage About Info</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '15px' }}>
              {aboutList.map((item) => (
                <div key={item.id} className="card-hover" style={boxStyle}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                    {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '50px', height: '50px', borderRadius: '5px', objectFit: 'cover' }} />}
                    <div style={{ flex: 1 }}>
                      <strong style={{ fontSize: '14px' }}>[Serial: {item.order || 0}] {item.title}</strong>
                      <p style={{ margin: '4px 0 0 0', fontSize: '12px', maxHeight: '70px', overflow: 'hidden', color: '#555', whiteSpace: 'pre-line' }}>{item.description}</p>
                    </div>
                  </div>
                  <div style={{ padding: '6px', backgroundColor: '#f9f9f9', border: '1px dashed #ccc', fontSize: '11px', borderRadius: '4px' }}>
                    <label style={{ fontWeight: 'bold' }}>Change Image:</label>
                    <input type="file" accept="image/*" onChange={(e) => handleUpdateImage("about", item.id, e.target.files[0])} style={{ display: 'block', marginTop: '4px', fontSize: '11px' }} />
                  </div>
                  <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    <button className="hover-btn" onClick={() => handleEdit("about", item.id, "order", item.order || 0)} style={{ ...btnStyle, backgroundColor: '#673AB7', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Serial</button>
                    <button className="hover-btn" onClick={() => handleEdit("about", item.id, "title", item.title)} style={{ ...btnStyle, backgroundColor: '#03A9F4', flex: '1 1 45%', margin: 0, padding: '8px' }}>Edit Title</button>
                    <button className="hover-btn" onClick={() => handleEdit("about", item.id, "description", item.description)} style={{ ...btnStyle, backgroundColor: '#FFC107', color: 'black', flex: '1 1 100%', margin: 0, padding: '8px' }}>Edit Detail</button>
                    <button className="hover-btn" onClick={() => handleDelete("about", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336', flex: '1 1 100%', margin: 0, padding: '8px' }}>Delete</button>
                  </div>
                </div>
              ))}
              {aboutList.length === 0 && <p style={{fontSize: '14px'}}>কোনো About তথ্য নেই।</p>}
            </div>
          </div>
        )}

        {/* MANAGE PDFS TAB */}
        {activeTab === 'pdfs' && (
          <div>
            <h2 style={{ color: '#ff5722', marginTop: 0, borderBottom: '2px solid #ff5722', paddingBottom: '10px', fontSize: '20px' }}>Manage PDFs {selectedFilter && `- ${selectedFilter}`}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '15px' }}>
              {displayPdfs.map((item) => (
                <div key={item.id} className="card-hover" style={boxStyle}>
                  <div style={{ marginBottom: '8px', fontSize: '14px' }}><strong>📚 {item.title}</strong></div>
                  <div style={{ marginTop: '15px', display: 'flex', gap: '8px' }}>
                    <button className="hover-btn" onClick={() => handleEdit("pdfs", item.id, "title", item.title)} style={{ ...btnStyle, backgroundColor: '#03A9F4', flex: 1, margin: 0, padding: '8px' }}>Edit Title</button>
                    <button className="hover-btn" onClick={() => handleDelete("pdfs", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336', flex: 1, margin: 0, padding: '8px' }}>Delete</button>
                  </div>
                </div>
              ))}
              {displayPdfs.length === 0 && <p style={{fontSize: '14px'}}>কোনো পিডিএফ নেই।</p>}
            </div>
          </div>
        )}

        {/* MANAGE CONTACTS TAB */}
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

        {/* MANAGE NOTICES TAB */}
        {activeTab === 'notices' && (
          <div>
            <h2 style={{ color: '#9c27b0', marginTop: 0, borderBottom: '2px solid #9c27b0', paddingBottom: '10px', fontSize: '20px' }}>Manage Notices</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px' }}>
              {noticesList.map((item) => (
                <div key={item.id} className="card-hover" style={boxStyle}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                    {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '50px', height: '50px', borderRadius: '6px', objectFit: 'cover' }} />}
                    <div style={{ flex: 1 }}>
                      <strong style={{ fontSize: '14px' }}>📌 {item.title}</strong>
                      <p style={{ margin: '4px 0 0 0', fontSize: '12px', maxHeight: '60px', overflow: 'hidden', color: '#555', whiteSpace: 'pre-line' }}>{item.description}</p>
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
