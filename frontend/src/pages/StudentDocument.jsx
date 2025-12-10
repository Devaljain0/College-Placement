import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const documentTypes = [
  '10th_marksheet','12th_marksheet','Aadhar_card','Apaar_id','PAN_card',
  'CV_page_1','CV_page_2','PRD_form','passport_photo',
];
const pretty = (s) => s.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());

export default function StudentDocuments() {
  const [docs, setDocs]   = useState([]);    // array from server
  const [links, setLinks] = useState({});    // local edits
  const [busy,  setBusy]  = useState({});
  const [msg,   setMsg]   = useState('');
  const nav = useNavigate();
  const token = localStorage.getItem('token');

  /* load existing */
  useEffect(()=>{
    (async()=>{
      const r = await fetch('http://localhost:5000/api/students/documents',{
        headers:{Authorization:`Bearer ${token}`}
      });
      const data = await r.json();
      if(r.ok){
        setDocs(data);
        const map={};
        data.forEach(d=>map[d.doc_type]=d.doc_link);
        setLinks(map);
      }
    })();
  },[]);

  /* helpers */
  const upload = async(type)=>{
    if(!links[type]) return alert('Paste a link first.');
    setBusy(b=>({...b,[type]:true}));
    const r = await fetch('http://localhost:5000/api/students/upload-document',{
      method:'POST',
      headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},
      body:JSON.stringify({doc_type:type,doc_link:links[type]}),
    });
    const res = await r.json();
    setBusy(b=>({...b,[type]:false}));
    if(!r.ok) return setMsg(res.error||'Upload failed');
    // merge / update docs state
    setDocs(old=>{
      const idx = old.findIndex(d=>d.doc_type===type);
      if(idx>-1){
        const copy=[...old]; copy[idx]={...copy[idx],doc_link:links[type],verified:false,flagged:false};
        return copy;
      }
      return [...old,res]; // backend returns new row
    });
    setMsg(`${pretty(type)} saved ✓`);
  };

  /* derived info */
  const flaggedDocs = docs.filter(d=>d.flagged);

  return (
    <div className="min-h-screen bg-orange-50 flex flex-col items-center py-10 px-4">
      {/* back button */}
      <button onClick={()=>nav(-1)}
              className="self-start mb-4 bg-orange-500 text-white px-4 py-1 rounded hover:bg-orange-600">
        ← Back
      </button>

      <h1 className="text-3xl font-bold text-orange-700 mb-6">Your Documents</h1>

      {/* flagged banner */}
      {flaggedDocs.length > 0 && (
        <div className="bg-red-100 border border-red-400 text-red-800 px-4 py-3 rounded mb-6 max-w-3xl">
          <p className="font-semibold mb-1">⚠️ Action Required</p>
          {flaggedDocs.map(d=>(
            <p key={d.doc_id} className="text-sm">
              {pretty(d.doc_type)} was <b>flagged</b>: {d.flag_message || 'No reason provided'}
            </p>
          ))}
          <p className="mt-1 text-sm">Please re-upload the corrected document(s).</p>
        </div>
      )}

      {/* list */}
      <div className="max-w-4xl w-full space-y-6">
        {documentTypes.map(type=>{
          const doc = docs.find(d=>d.doc_type===type) || {};
          return(
            <div key={type}
                 className="bg-white shadow rounded-lg p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <span className="w-56 text-lg font-bold text-gray-800">{pretty(type)}</span>

              <input type="url"
                     className="flex-grow border border-orange-300 px-3 py-2 rounded text-black w-full"
                     placeholder={`Paste ${pretty(type)} link`}
                     value={links[type]||''}
                     onChange={e=>setLinks({...links,[type]:e.target.value})}/>

              {/* status chip */}
              {doc.verified && (
                <span className="text-green-700 text-sm font-medium">Verified ✓</span>
              )}
              {doc.flagged && (
                <span className="text-red-600 text-sm font-medium">Flagged ⚠️</span>
              )}

              <button disabled={busy[type]}
                      onClick={()=>upload(type)}
                      className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 disabled:opacity-50">
                {busy[type]?'Saving…':'Submit'}
              </button>
            </div>
          );
        })}
      </div>

      {msg && <p className="text-center mt-6 text-blue-700 font-medium">{msg}</p>}
    </div>
  );
}
