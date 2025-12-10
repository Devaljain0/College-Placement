import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

export default function StudentDocReview() {
  const { id } = useParams();
  const [docs, setDocs] = useState([]);

  const token = localStorage.getItem('token');

  const fetchDocs = async () => {
    const res = await fetch(`http://localhost:5000/api/coordinator/student/${id}/documents`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) setDocs(data);
    else alert(data.error);
  };

  useEffect(() => { fetchDocs(); }, [id]);

  const flagDoc = async (docId) => {
    const msg = prompt('Enter flag message (reason):');
    if (msg == null) return;
    const res = await fetch(
      `http://localhost:5000/api/coordinator/student/${id}/document/${docId}/flag`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ flag_message: msg }),
      }
    );
    const data = await res.json();
    alert(data.message || data.error);
    fetchDocs();
  };

  const approveDoc = async (docId) => {
    await fetch(
      `http://localhost:5000/api/coordinator/student/${id}/document/${docId}/approve`,
      { method: 'POST', headers: { Authorization: `Bearer ${token}` } }
    );
    fetchDocs();
  };

  return (
    <div className="min-h-screen w-full bg-blue-50 p-8">
      <h2 className="text-2xl font-bold text-center text-blue-700 mb-6">Student Documents</h2>
      <div className="max-w-4xl mx-auto space-y-4">
        {docs.map((d) => (
          <div key={d.doc_id} className="bg-white shadow p-4 rounded">
            <div className="flex justify-between items-center">
              <span className="font-semibold capitalize">{d.doc_type.replace(/_/g, ' ')}</span>
              <a
                href={d.doc_link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
              >
                View
              </a>
            </div>
            <p className="text-sm mt-1">
              Status:{' '}
              {d.flagged
                ? <span className="text-red-600">Flagged</span>
                : d.verified
                ? <span className="text-green-600">Approved</span>
                : <span className="text-yellow-600">Pending</span>}
            </p>
            {d.flag_message && <p className="text-xs text-red-600">Reason: {d.flag_message}</p>}
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => approveDoc(d.doc_id)}
                className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
              >
                Approve
              </button>
              <button
                onClick={() => flagDoc(d.doc_id)}
                className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
              >
                Flag
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
