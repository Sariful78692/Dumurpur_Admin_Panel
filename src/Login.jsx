import React, { useState } from 'react';
import { db } from './firebase';
import { doc, updateDoc } from 'firebase/firestore';
import logo from './assets/Dumurpur_logo-square.png'; // লোগোর পাথ ঠিক আছে কিনা নিশ্চিত করুন

function Login({ adminAuth, authDocId, onLoginSuccess }) {
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  
  // Forgot Password / Username State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotType, setForgotType] = useState('password'); 
  const [forgotRecoveryCode, setForgotRecoveryCode] = useState('');
  const [newForgotPass, setNewForgotPass] = useState('');
  const [forgotStep, setForgotStep] = useState(1);

  const handleLogin = () => {
    if (usernameInput === adminAuth.username && passwordInput === adminAuth.password) {
      onLoginSuccess();
    } else {
      alert('ভুল আইডি বা পাসওয়ার্ড! অনুগ্রহ করে আবার চেষ্টা করুন।');
    }
  };

  const handleVerifyRecoveryCode = () => {
    if (forgotRecoveryCode === adminAuth.recoveryCode) setForgotStep(2); 
    else alert("রিকভারি কোড ভুল হয়েছে! আবার চেষ্টা করুন।");
  };

  const handleResetPassword = async () => {
    if (newForgotPass.length < 4) { alert("পাসওয়ার্ড অন্তত ৪ অক্ষরের হতে হবে!"); return; }
    if (!authDocId) { alert("Admin credentials are still loading. Please try again."); return; }
    try {
      await updateDoc(doc(db, "admin_credentials", authDocId), { password: newForgotPass });
      alert("পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে! এবার নতুন পাসওয়ার্ড দিয়ে লগইন করুন।");
      setShowForgotModal(false); setForgotStep(1); setForgotRecoveryCode(''); setNewForgotPass('');
    } catch { alert("সমস্যা হয়েছে!"); }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f4f7f6', fontFamily: 'sans-serif' }}>
      <style>{`
        .login-card { padding: 40px 30px; background-color: white; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); width: 100%; max-width: 350px; text-align: center; transition: all 0.3s ease; }
        .login-card:hover { transform: translateY(-4px); box-shadow: 0 8px 25px rgba(0,0,0,0.15); }
        .hover-btn { transition: all 0.3s ease; } .hover-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 8px rgba(0,0,0,0.15); filter: brightness(1.05); } .hover-btn:active { transform: translateY(0); box-shadow: none; }
        
        /* Floating Label & Golden Animation CSS */
        .input-group { position: relative; margin-bottom: 25px; text-align: left; }
        .anim-input { 
          width: 100%; 
          padding: 14px 12px; 
          font-size: 15px; 
          border: 1.5px solid #ccc; 
          border-radius: 6px; 
          outline: none; 
          background: transparent; 
          transition: all 0.3s ease; 
          box-sizing: border-box; 
          color: #333; /* <-- এই লাইনটি যোগ করা হয়েছে লেখা কালো করার জন্য */
        }
        
        /* বক্সে ক্লিক করলে সোনালী বর্ডার এবং শ্যাডো */
        .anim-input:focus { 
          border-color: #f9bf3a; 
          box-shadow: 0 0 8px rgba(249, 191, 58, 0.6); 
        }
        
        .anim-label { position: absolute; left: 12px; top: 14px; color: #888; font-size: 15px; pointer-events: none; transition: all 0.25s ease; background: white; padding: 0 4px; }
        
        /* ক্লিক করলে লেবেল উপরে উঠবে এবং সোনালী রঙের হবে */
        .anim-input:focus ~ .anim-label, .anim-input:not(:placeholder-shown) ~ .anim-label { 
          top: -9px; 
          font-size: 12px; 
          color: #d4af37; 
          font-weight: bold; 
        }
        
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
      `}</style>

      <div className="login-card">
        {/* লোগো এবং টাইটেল */}
        <img src={logo} alt="Dumurpur Logo" style={{ width: '80px', height: '80px', borderRadius: '50%', marginBottom: '15px', objectFit: 'contain', border: '2px solid #f9bf3a', padding: '2px' }} />
        <h2 style={{ margin: '0 0 25px 0', color: '#0f562a', fontSize: '22px' }}>Admin Login</h2>
        
        {/* User ID - Animated Input */}
        <div className="input-group">
          <input 
            type="text" 
            className="anim-input"
            value={usernameInput} 
            onChange={(e) => setUsernameInput(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()} 
            placeholder=" " 
          />
          <label className="anim-label">User ID</label>
        </div>

        {/* Password - Animated Input */}
        <div className="input-group" style={{ marginBottom: '30px' }}>
          <input 
            type="password" 
            className="anim-input"
            value={passwordInput} 
            onChange={(e) => setPasswordInput(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()} 
            placeholder=" " 
          />
          <label className="anim-label">Password</label>
        </div>

        <button className="hover-btn" onClick={handleLogin} style={{ width: '100%', padding: '12px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px', marginBottom: '15px' }}>
          Login
        </button>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
          <span onClick={() => { setShowForgotModal(true); setForgotStep(1); setForgotType('username'); }} style={{ color: '#2196F3', cursor: 'pointer', fontSize: '12px', textDecoration: 'underline' }}>Forgot Username?</span>
          <span onClick={() => { setShowForgotModal(true); setForgotStep(1); setForgotType('password'); }} style={{ color: '#2196F3', cursor: 'pointer', fontSize: '12px', textDecoration: 'underline' }}>Forgot Password?</span>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px', animation: 'fadeIn 0.3s' }}>
          <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '8px', width: '100%', maxWidth: '380px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#333', fontSize: '18px' }}>{forgotType === 'username' ? 'ইউজারনেম রিকভারি' : 'পাসওয়ার্ড রিকভারি'}</h3>
            {forgotStep === 1 ? (
              <>
                <p style={{ fontSize: '13px', color: '#555', marginBottom: '15px' }}>আপনার সেট করা রিকভারি কোড (Recovery Code) নিচে লিখুন:</p>
                <input type="text" placeholder="Recovery Code..." value={forgotRecoveryCode} onChange={(e) => setForgotRecoveryCode(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleVerifyRecoveryCode()} style={{ width: '100%', padding: '10px', marginBottom: '20px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box', textAlign: 'center', letterSpacing: '2px', fontSize: '15px', fontWeight: 'bold', outline: 'none', color: '#333' }} />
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
                    <input type="text" placeholder="আপনার নতুন পাসওয়ার্ড লিখুন" value={newForgotPass} onChange={(e) => setNewForgotPass(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleResetPassword()} style={{ width: '100%', padding: '10px', marginBottom: '20px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box', textAlign: 'center', outline: 'none', color: '#333' }} />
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

export default Login;
