import React, { useState } from 'react';
import liff from '@line/liff';
import './styles/IssueFormReportBehaviorStyle.scss';

export default function IssueFormReportBehavior({ profile, idToken }) {  
  const [contactNumber, setContactNumber] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleImageChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMsg('กำลังส่งข้อมูล...');

    const formData = new FormData();
    formData.append('lineIdToken', idToken);
    formData.append('contactNumber', contactNumber); 
    formData.append('topic', topic);
    formData.append('category', 'behavior');
    formData.append('description', message);
    formData.append('issue_type', 'suggestion');
    if (file) formData.append('image', file);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiUrl}/api/issues?ngrok-skip-browser-warning=true`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMsg('✅ ส่งเรื่องสำเร็จ!');
        setTimeout(() => {
          if (liff.isInClient()) liff.closeWindow();
        }, 1500);
      } else {
        setStatusMsg('❌ เกิดข้อผิดพลาดในการส่งข้อมูล');
      }
    } catch (err) {
      console.error(err);
      setStatusMsg('❌ ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2 className="title">แจ้งปัญหาด้านพฤติกรรม</h2>
        <form onSubmit={handleSubmit}>
          <div className="row">
          <div className="field">
              <label className="label">เบอร์โทรติดต่อ</label>
              <textarea
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                required
                rows={1}
                className="input textarea"
                placeholder="เบอร์โทรติดต่อ"
              />
            </div>            
          </div>

          <div className="field">
            <label className="label">เรื่อง</label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
              rows={1}
              className="input textarea"
              placeholder="อยากแนะนำเรื่อง..."
            />
          </div>

          <div className="field">
            <label className="label">ปัญหาด้านพฤติกรรมที่พบ</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={4}
              className="input textarea"
              placeholder="เขียนอธิบายปัญหาพฤติกรรมที่ก่อให้เกิดความไม่สงบสุขที่พบเจอ..."
            />
          </div>

          <div className="field">
            <label className="label">แนบภาพประกอบหรือคลิปวิดิโอ (ถ้ามี)</label>
            <label className="upload-area">
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="preview-image" />
              ) : (
                <div className="upload-placeholder">
                  <div className="icon">📷</div>
                  แตะเพื่อแนบภาพประกอบหรือคลิปวิดิโอ
                </div>
              )}
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageChange} 
                style={{ display: 'none' }} 
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`submit-btn ${isSubmitting ? 'disabled' : 'default'}`}
          >
            {isSubmitting ? 'กำลังส่ง...' : 'ส่งปัญหาพฤติกรรม'}
          </button>
        </form>

        {statusMsg && <p className="status-msg">{statusMsg}</p>}
      </div>
    </div>
  );
}