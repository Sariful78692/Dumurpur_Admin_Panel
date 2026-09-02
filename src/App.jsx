import React, { useState, useEffect, useRef } from 'react';
import { db } from './firebase';
import { collection, addDoc, doc, deleteDoc, updateDoc, onSnapshot } from 'firebase/firestore';

function App() {
  const [stats, setStats] = useState({ quotes: 0, contacts: 0, pdfs: 0, notices: 0, jibonis: 0 });

  const [quotesList, setQuotesList] = useState([]);
  const [contactsList, setContactsList] = useState([]);
  const [pdfsList, setPdfsList] = useState([]);
  const [noticesList, setNoticesList] = useState([]);
  const [jiboniList, setJiboniList] = useState([]);

  // Quotes State
  const [author, setAuthor] = useState('');
  const [quoteTitle, setQuoteTitle] = useState('');
  const [quoteOrder, setQuoteOrder] = useState('');
  const [quote, setQuote] = useState('');
  const [quoteImage, setQuoteImage] = useState(null); 
  const [quoteUploading, setQuoteUploading] = useState(false);

  // Contacts State
  const [contactName, setContactName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [contactImage, setContactImage] = useState(null); 
  const [contactUploading, setContactUploading] = useState(false);

  // PDF State
  const [pdfTitle, setPdfTitle] = useState('');
  const [pdfFile, setPdfFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const xhrRef = useRef(null);

  // Notices State
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeDesc, setNoticeDesc] = useState('');
  const [noticeImage, setNoticeImage] = useState(null);
  const [noticeUploading, setNoticeUploading] = useState(false);

  // Jiboni (জীবনী) State
  const [jiboniTitle, setJiboniTitle] = useState('');
  const [jiboniDesc, setJiboniDesc] = useState('');
  const [jiboniOrder, setJiboniOrder] = useState('');
  const [jiboniImage, setJiboniImage] = useState(null);
  const [jiboniUploading, setJiboniUploading] = useState(false);

  // Edit Modal State (বড় বক্সের জন্য)
  const [editModal, setEditModal] = useState({ isOpen: false, collectionName: '', id: '', fieldToUpdate: '', value: '' });

  // Cloudinary Settings
  const CLOUD_NAME = "ydypoxjj";
  const UPLOAD_PRESET = "App_database";

  useEffect(() => {
    const unsubQuotes = onSnapshot(collection(db, "quotes"), (snapshot) => {
      const fetchedQuotes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      fetchedQuotes.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
      setQuotesList(fetchedQuotes);
      setStats(prev => ({ ...prev, quotes: snapshot.size }));
    });

    const unsubContacts = onSnapshot(collection(db, "contacts"), (snapshot) => {
      setContactsList(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setStats(prev => ({ ...prev, contacts: snapshot.size }));
    });

    const unsubPdfs = onSnapshot(collection(db, "pdfs"), (snapshot) => {
      setPdfsList(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setStats(prev => ({ ...prev, pdfs: snapshot.size }));
    });

    const unsubNotices = onSnapshot(collection(db, "notices"), (snapshot) => {
      setNoticesList(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setStats(prev => ({ ...prev, notices: snapshot.size }));
    });

    const unsubJiboni = onSnapshot(collection(db, "jiboni"), (snapshot) => {
      const fetchedJiboni = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      fetchedJiboni.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
      setJiboniList(fetchedJiboni);
      setStats(prev => ({ ...prev, jibonis: snapshot.size }));
    });

    return () => {
      unsubQuotes(); unsubContacts(); unsubPdfs(); unsubNotices(); unsubJiboni();
    };
  }, []);

  const uploadToCloudinaryWithProgress = (file, onProgress) => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", UPLOAD_PRESET);
      formData.append("resource_type", "auto");

      const xhr = new XMLHttpRequest();
      xhrRef.current = xhr;
      xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`, true);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded * 100) / e.total);
          onProgress(percent);
        }
      };

      xhr.onload = () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          resolve(response.secure_url);
        } else {
          reject(new Error("Upload failed"));
        }
      };
      xhr.onerror = () => reject(new Error("Network error"));
      xhr.onabort = () => reject(new Error("Upload cancelled"));
      xhr.send(formData);
    });
  };

  const handleCancelUpload = () => {
    if (xhrRef.current) xhrRef.current.abort();
    setUploading(false); setUploadProgress(0);
    alert("আপলোড বাতিল করা হয়েছে!");
  };

  const handleSaveQuote = async () => {
    if (quote !== "" && author !== "") {
      setQuoteUploading(true);
      try {
        let imageUrl = "";
        if (quoteImage) imageUrl = await uploadToCloudinaryWithProgress(quoteImage, () => {});
        await addDoc(collection(db, "quotes"), { 
          authorName: author, title: quoteTitle || "উপদেশ", order: Number(quoteOrder) || 0, bani: quote, imageUrl: imageUrl, dateAdded: new Date() 
        });
        alert("বাণী সফলভাবে সেভ হয়েছে!"); 
        setAuthor(''); setQuoteTitle(''); setQuoteOrder(''); setQuote(''); setQuoteImage(null); setQuoteUploading(false);
      } catch (error) { alert("সমস্যা হয়েছে।"); setQuoteUploading(false); }
    } else { alert("নাম এবং বাণী লিখুন!"); }
  };

  const handleSaveContact = async () => {
    if (contactName !== "" && contactNumber !== "") {
      setContactUploading(true);
      try {
        let imageUrl = "";
        if (contactImage) imageUrl = await uploadToCloudinaryWithProgress(contactImage, () => {});
        await addDoc(collection(db, "contacts"), { name: contactName, phone: contactNumber, imageUrl: imageUrl, dateAdded: new Date() });
        alert("কন্টাক্ট সেভ হয়েছে!"); setContactName(''); setContactNumber(''); setContactImage(null); setContactUploading(false);
      } catch (error) { alert("সমস্যা হয়েছে।"); setContactUploading(false); }
    } else { alert("নাম এবং নম্বর লিখুন!"); }
  };

  const handleUploadPDF = async () => {
    if (pdfTitle !== "" && pdfFile !== null) {
      setUploading(true); setUploadProgress(0);
      try {
        const pdfUrl = await uploadToCloudinaryWithProgress(pdfFile, (progress) => { setUploadProgress(progress); });
        await addDoc(collection(db, "pdfs"), { title: pdfTitle, url: pdfUrl, dateAdded: new Date() });
        alert("পিডিএফ আপলোড হয়েছে!"); 
        setPdfTitle(''); setPdfFile(null); setUploading(false); setUploadProgress(0);
      } catch (error) { 
        if (error.message !== "Upload cancelled") alert("পিডিএফ আপলোডে সমস্যা হয়েছে।");
        setUploading(false); setUploadProgress(0);
      }
    } else { alert("নাম এবং ফাইল সিলেক্ট করুন!"); }
  };

  const handleSaveNotice = async () => {
    if (noticeTitle !== "" && noticeDesc !== "") {
      setNoticeUploading(true);
      try {
        let imageUrl = "";
        if (noticeImage) imageUrl = await uploadToCloudinaryWithProgress(noticeImage, () => {});
        await addDoc(collection(db, "notices"), { title: noticeTitle, description: noticeDesc, imageUrl: imageUrl, dateAdded: new Date() });
        alert("বিজ্ঞপ্তি প্রকাশিত হয়েছে!"); 
        setNoticeTitle(''); setNoticeDesc(''); setNoticeImage(null); setNoticeUploading(false);
      } catch (error) { alert("সমস্যা হয়েছে।"); setNoticeUploading(false); }
    } else { alert("শিরোনাম এবং বিবরণ লিখুন!"); }
  };

  const handleSaveJiboni = async () => {
    if (jiboniTitle !== "" && jiboniDesc !== "") {
      setJiboniUploading(true);
      try {
        let imageUrl = "";
        if (jiboniImage) imageUrl = await uploadToCloudinaryWithProgress(jiboniImage, () => {});
        await addDoc(collection(db, "jiboni"), { 
          title: jiboniTitle, description: jiboniDesc, order: Number(jiboniOrder) || 0, imageUrl: imageUrl, dateAdded: new Date() 
        });
        alert("জীবনী সফলভাবে সেভ হয়েছে!"); 
        setJiboniTitle(''); setJiboniDesc(''); setJiboniOrder(''); setJiboniImage(null); setJiboniUploading(false);
      } catch (error) { alert("সমস্যা হয়েছে।"); setJiboniUploading(false); }
    } else { alert("জীবনীর নাম এবং বিবরণ লিখুন!"); }
  };

  const handleDelete = async (collectionName, id) => {
    if (window.confirm("Are you sure you want to delete this?")) {
      try {
        await deleteDoc(doc(db, collectionName, id));
        alert("Deleted successfully!");
      } catch (error) { alert("Error deleting data."); }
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

  // আপডেটেড এডিট ফাংশন
  const handleEdit = async (collectionName, id, fieldToUpdate, oldValue) => {
    // যদি ফিল্ডটি বড় লেখার জন্য হয় (description বা bani) তবে কাস্টম বড় বক্স খুলবে
    if (fieldToUpdate === 'description' || fieldToUpdate === 'bani') {
      setEditModal({ isOpen: true, collectionName, id, fieldToUpdate, value: oldValue });
    } else {
      // ছোট ফিল্ডের (নাম, টাইটেল, নম্বর) জন্য আগের মতোই সাধারণ বক্স থাকবে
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

  // বড় বক্স থেকে ডেটা সেভ করার ফাংশন
  const handleSaveModal = async () => {
    try {
      await updateDoc(doc(db, editModal.collectionName, editModal.id), { [editModal.fieldToUpdate]: editModal.value });
      alert("Updated successfully!");
      setEditModal({ isOpen: false, collectionName: '', id: '', fieldToUpdate: '', value: '' });
    } catch (error) {
      alert("Error updating data.");
    }
  };

  const boxStyle = { padding: '15px', border: '1px solid #ddd', borderRadius: '5px', marginBottom: '10px', backgroundColor: '#fff' };
  const btnStyle = { padding: '5px 10px', marginLeft: '5px', marginTop: '5px', cursor: 'pointer', border: 'none', borderRadius: '3px', color: 'white', fontSize: '12px' };
  const inputStyle = { width: '100%', padding: '8px', marginBottom: '10px', border: '1px solid #ccc', borderRadius: '4px' };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '1100px', margin: '0 auto', backgroundColor: '#f4f7f6', position: 'relative' }}>
      
      {/* বড় এডিট বক্স (Modal) */}
      {editModal.isOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', width: '100%', maxWidth: '600px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
            <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#333' }}>Edit Content</h3>
            <textarea 
              value={editModal.value}
              onChange={(e) => setEditModal({ ...editModal, value: e.target.value })}
              style={{ width: '100%', height: '200px', padding: '12px', fontSize: '15px', border: '1px solid #ccc', borderRadius: '5px', marginBottom: '20px', resize: 'vertical' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              {/* Cancel বাটনটি লাল রঙের করা হয়েছে */}
              <button onClick={() => setEditModal({ isOpen: false, collectionName: '', id: '', fieldToUpdate: '', value: '' })} style={{ padding: '10px 20px', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#F44336', color: 'white', fontWeight: 'bold' }}>Cancel</button>
              <button onClick={handleSaveModal} style={{ padding: '10px 20px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      <h2 style={{ textAlign: 'center', color: '#333', marginBottom: '30px' }}>Admin Panel - Sariful Sekh</h2>
      
      <div style={{ display: 'flex', gap: '10px', marginBottom: '30px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 120px', backgroundColor: '#4CAF50', color: 'white', padding: '15px', borderRadius: '8px', textAlign: 'center' }}><h4>Quotes</h4><h2>{stats.quotes}</h2></div>
        <div style={{ flex: '1 1 120px', backgroundColor: '#e91e63', color: 'white', padding: '15px', borderRadius: '8px', textAlign: 'center' }}><h4>Jiboni</h4><h2>{stats.jibonis}</h2></div>
        <div style={{ flex: '1 1 120px', backgroundColor: '#2196F3', color: 'white', padding: '15px', borderRadius: '8px', textAlign: 'center' }}><h4>Contacts</h4><h2>{stats.contacts}</h2></div>
        <div style={{ flex: '1 1 120px', backgroundColor: '#ff5722', color: 'white', padding: '15px', borderRadius: '8px', textAlign: 'center' }}><h4>PDFs</h4><h2>{stats.pdfs}</h2></div>
        <div style={{ flex: '1 1 120px', backgroundColor: '#9c27b0', color: 'white', padding: '15px', borderRadius: '8px', textAlign: 'center' }}><h4>Notices</h4><h2>{stats.notices}</h2></div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '40px' }}>
        
        <div style={{ flex: '1 1 200px', ...boxStyle }}>
          <h3>Upload PDF</h3>
          <input type="text" value={pdfTitle} onChange={(e) => setPdfTitle(e.target.value)} placeholder="File name..." style={inputStyle} />
          <input type="file" accept="application/pdf" onChange={(e) => setPdfFile(e.target.files[0])} style={{ marginBottom: '15px' }} />
          <div style={{ display: 'flex', gap: '5px' }}>
            <div style={{ position: 'relative', flex: 1, height: '40px', backgroundColor: '#ddd', borderRadius: '4px', overflow: 'hidden' }}>
              {uploading && <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: `${uploadProgress}%`, backgroundColor: '#4CAF50', transition: 'width 0.2s ease' }} />}
              <button onClick={handleUploadPDF} disabled={uploading} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: uploading ? 'transparent' : '#ff5722', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                {uploading ? `Uploading... ${uploadProgress}%` : "Upload PDF"}
              </button>
            </div>
            {uploading && <button onClick={handleCancelUpload} style={{ width: '70px', height: '40px', backgroundColor: '#F44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>}
          </div>
        </div>

        <div style={{ flex: '1 1 200px', ...boxStyle }}>
          <h3>Add Quote</h3>
          <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author name..." style={inputStyle} />
          <input type="text" value={quoteTitle} onChange={(e) => setQuoteTitle(e.target.value)} placeholder="Title / Upodesh..." style={inputStyle} />
          <input type="number" value={quoteOrder} onChange={(e) => setQuoteOrder(e.target.value)} placeholder="Serial Order (e.g. 1)..." style={inputStyle} />
          <textarea value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="Write quote..." style={inputStyle} />
          <input type="file" accept="image/*" onChange={(e) => setQuoteImage(e.target.files[0])} style={{ marginBottom: '10px' }} />
          <button onClick={handleSaveQuote} disabled={quoteUploading} style={{ width: '100%', padding: '10px', backgroundColor: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer' }}>{quoteUploading ? "Saving..." : "Save Quote"}</button>
        </div>

        <div style={{ flex: '1 1 200px', ...boxStyle }}>
          <h3>Add Jiboni (জীবনী)</h3>
          <input type="text" value={jiboniTitle} onChange={(e) => setJiboniTitle(e.target.value)} placeholder="Buzurg Name / Title..." style={inputStyle} />
          <input type="number" value={jiboniOrder} onChange={(e) => setJiboniOrder(e.target.value)} placeholder="Page Order (e.g. 1, 2, 3)..." style={inputStyle} />
          <textarea value={jiboniDesc} onChange={(e) => setJiboniDesc(e.target.value)} placeholder="Write Jiboni details..." style={{ ...inputStyle, minHeight: '80px' }} />
          <input type="file" accept="image/*" onChange={(e) => setJiboniImage(e.target.files[0])} style={{ marginBottom: '10px' }} />
          <button onClick={handleSaveJiboni} disabled={jiboniUploading} style={{ width: '100%', padding: '10px', backgroundColor: '#e91e63', color: 'white', border: 'none', cursor: 'pointer' }}>{jiboniUploading ? "Saving..." : "Save Jiboni"}</button>
        </div>

        <div style={{ flex: '1 1 200px', ...boxStyle }}>
          <h3>Add Contact</h3>
          <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Name..." style={inputStyle} />
          <input type="text" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} placeholder="Phone number..." style={inputStyle} />
          <input type="file" accept="image/*" onChange={(e) => setContactImage(e.target.files[0])} style={{ marginBottom: '10px' }} />
          <button onClick={handleSaveContact} disabled={contactUploading} style={{ width: '100%', padding: '10px', backgroundColor: '#2196F3', color: 'white', border: 'none', cursor: 'pointer' }}>{contactUploading ? "Saving..." : "Save Contact"}</button>
        </div>

        <div style={{ flex: '1 1 200px', ...boxStyle }}>
          <h3>Add Notice (বিজ্ঞপ্তি)</h3>
          <input type="text" value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} placeholder="Notice Title..." style={inputStyle} />
          <textarea value={noticeDesc} onChange={(e) => setNoticeDesc(e.target.value)} placeholder="Notice details..." style={inputStyle} />
          <input type="file" accept="image/*" onChange={(e) => setNoticeImage(e.target.files[0])} style={{ marginBottom: '10px' }} />
          <button onClick={handleSaveNotice} disabled={noticeUploading} style={{ width: '100%', padding: '10px', backgroundColor: '#9c27b0', color: 'white', border: 'none', cursor: 'pointer' }}>{noticeUploading ? "Posting..." : "Publish Notice"}</button>
        </div>
      </div>

      <hr />
      <h2 style={{ textAlign: 'center', marginTop: '30px', marginBottom: '30px' }}>Manage Data</h2>
      
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
        
        {/* PDFs List */}
        <div style={{ flex: '1 1 300px' }}>
          <h3 style={{ borderBottom: '2px solid #ff5722', paddingBottom: '5px' }}>PDFs List</h3>
          {pdfsList.map((item) => (
            <div key={item.id} style={boxStyle}>
              <div style={{ marginBottom: '8px' }}><strong>📚 {item.title}</strong></div>
              <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap' }}>
                <button onClick={() => handleEdit("pdfs", item.id, "title", item.title)} style={{ ...btnStyle, backgroundColor: '#03A9F4', marginLeft: 0 }}>Edit Title</button>
                <button onClick={() => handleDelete("pdfs", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>

        {/* Jiboni List */}
        <div style={{ flex: '1 1 300px' }}>
          <h3 style={{ borderBottom: '2px solid #e91e63', paddingBottom: '5px' }}>Jiboni (জীবনী) List</h3>
          {jiboniList.map((item) => (
            <div key={item.id} style={boxStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '40px', height: '40px', borderRadius: '5px', objectFit: 'cover' }} />}
                <div>
                  <strong>[Pg: {item.order || 0}] {item.title}</strong>
                  <p style={{ margin: '4px 0 0 0', fontSize: '13px', maxHeight: '50px', overflow: 'hidden' }}>{item.description}</p>
                </div>
              </div>
              <div style={{ padding: '6px', backgroundColor: '#f9f9f9', border: '1px dashed #ccc', fontSize: '11px' }}>
                <label>Change Image:</label>
                <input type="file" accept="image/*" onChange={(e) => handleUpdateImage("jiboni", item.id, e.target.files[0])} style={{ display: 'block', marginTop: '3px' }} />
              </div>
              <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap' }}>
                <button onClick={() => handleEdit("jiboni", item.id, "order", item.order || 0)} style={{ ...btnStyle, backgroundColor: '#673AB7', marginLeft: 0 }}>Edit Page No</button>
                <button onClick={() => handleEdit("jiboni", item.id, "title", item.title)} style={{ ...btnStyle, backgroundColor: '#03A9F4' }}>Edit Name</button>
                <button onClick={() => handleEdit("jiboni", item.id, "description", item.description)} style={{ ...btnStyle, backgroundColor: '#FFC107', color: 'black' }}>Edit Jiboni</button>
                <button onClick={() => handleDelete("jiboni", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>

        {/* Quotes List */}
        <div style={{ flex: '1 1 300px' }}>
          <h3 style={{ borderBottom: '2px solid #4CAF50', paddingBottom: '5px' }}>Quotes List</h3>
          {quotesList.map((item) => (
            <div key={item.id} style={boxStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />}
                <div>
                  <strong>[Serial: {item.order || 0}] {item.authorName}</strong> <span style={{ color: '#0f562a', fontSize: '12px' }}>({item.title || "উপদেশ"})</span>
                  <p style={{ margin: '4px 0 0 0', fontSize: '13px', maxHeight: '40px', overflow: 'hidden' }}>{item.bani}</p>
                </div>
              </div>
              <div style={{ padding: '6px', backgroundColor: '#f9f9f9', border: '1px dashed #ccc', fontSize: '11px' }}>
                <label>Change Image:</label>
                <input type="file" accept="image/*" onChange={(e) => handleUpdateImage("quotes", item.id, e.target.files[0])} style={{ display: 'block', marginTop: '3px' }} />
              </div>
              <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap' }}>
                <button onClick={() => handleEdit("quotes", item.id, "order", item.order || 0)} style={{ ...btnStyle, backgroundColor: '#673AB7', marginLeft: 0 }}>Edit Serial</button>
                <button onClick={() => handleEdit("quotes", item.id, "title", item.title)} style={{ ...btnStyle, backgroundColor: '#03A9F4' }}>Edit Title</button>
                <button onClick={() => handleEdit("quotes", item.id, "bani", item.bani)} style={{ ...btnStyle, backgroundColor: '#FFC107', color: 'black' }}>Edit Quote</button>
                <button onClick={() => handleDelete("quotes", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>

        {/* Contacts List */}
        <div style={{ flex: '1 1 300px' }}>
          <h3 style={{ borderBottom: '2px solid #2196F3', paddingBottom: '5px' }}>Contacts List</h3>
          {contactsList.map((item) => (
            <div key={item.id} style={boxStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />}
                <div><strong>{item.name}</strong> - {item.phone}</div>
              </div>
              <div style={{ marginTop: '8px', padding: '6px', backgroundColor: '#f9f9f9', border: '1px dashed #ccc', fontSize: '11px' }}>
                <label>Change Image:</label>
                <input type="file" accept="image/*" onChange={(e) => handleUpdateImage("contacts", item.id, e.target.files[0])} style={{ display: 'block', marginTop: '3px' }} />
              </div>
              <div style={{ marginTop: '10px' }}>
                <button onClick={() => handleEdit("contacts", item.id, "name", item.name)} style={{ ...btnStyle, backgroundColor: '#FFC107', color: 'black', marginLeft: 0 }}>Edit Name</button>
                <button onClick={() => handleEdit("contacts", item.id, "phone", item.phone)} style={{ ...btnStyle, backgroundColor: '#4CAF50' }}>Edit Number</button>
                <button onClick={() => handleDelete("contacts", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>

        {/* Notices List */}
        <div style={{ flex: '1 1 300px' }}>
          <h3 style={{ borderBottom: '2px solid #9c27b0', paddingBottom: '5px' }}>Notices List</h3>
          {noticesList.map((item) => (
            <div key={item.id} style={boxStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }} />}
                <div>
                  <strong>{item.title}</strong>
                  <p style={{ margin: '4px 0 0 0', fontSize: '13px', maxHeight: '40px', overflow: 'hidden' }}>{item.description}</p>
                </div>
              </div>
              <div style={{ marginTop: '8px', padding: '6px', backgroundColor: '#f9f9f9', border: '1px dashed #ccc', fontSize: '11px' }}>
                <label>Change Image:</label>
                <input type="file" accept="image/*" onChange={(e) => handleUpdateImage("notices", item.id, e.target.files[0])} style={{ display: 'block', marginTop: '3px' }} />
              </div>
              <div style={{ marginTop: '10px' }}>
                <button onClick={() => handleEdit("notices", item.id, "title", item.title)} style={{ ...btnStyle, backgroundColor: '#03A9F4', marginLeft: 0 }}>Edit Title</button>
                <button onClick={() => handleEdit("notices", item.id, "description", item.description)} style={{ ...btnStyle, backgroundColor: '#FFC107', color: 'black' }}>Edit Notice</button>
                <button onClick={() => handleDelete("notices", item.id)} style={{ ...btnStyle, backgroundColor: '#F44336' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default App;