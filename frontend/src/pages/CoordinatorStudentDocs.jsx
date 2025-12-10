import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function CoordinatorStudentDocs() {
  const { sid } = useParams();                // student id from URL
  const [docs, setDocs] = useState([]);
  const nav = useNavigate();
  const token = localStorage.getItem("token");

  // fetch documents once
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/coordinators/student/${sid}/documents`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await res.json();
        if (!res.ok) return alert(data.error || "Failed to load docs");
        setDocs(data);
      } catch (e) {
        console.error(e);
        alert("Network error");
      }
    })();
  }, [sid]);

  // helpers ---------------------------------
  const approve = async (docId) => {
    try {
      const r = await fetch(
        `http://localhost:5000/api/coordinators/student/${sid}/document/${docId}/approve`,
        { method: "POST", headers: { Authorization: `Bearer ${token}` } }
      );
      if (!r.ok) return alert("Approve failed");
      setDocs((prev) =>
        prev.map((d) =>
          d.doc_id === docId ? { ...d, verified: true, flagged: false } : d
        )
      );
    } catch (e) {
      alert("Network error");
    }
  };

  const flag = async (docId) => {
    const reason = prompt("Reason for flagging?");
    if (reason === null) return; // cancelled
    try {
      const r = await fetch(
        `http://localhost:5000/api/coordinators/student/${sid}/document/${docId}/flag`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ flag_message: reason }),
        }
      );
      if (!r.ok) return alert("Flag failed");
      setDocs((prev) =>
        prev.map((d) =>
          d.doc_id === docId
            ? { ...d, verified: false, flagged: true, flag_message: reason }
            : d
        )
      );
    } catch (e) {
      alert("Network error");
    }
  };

  // UI --------------------------------------
  return (
    <div className="min-h-screen bg-orange-50 flex flex-col items-center py-10">
      <button
        onClick={() => nav(-1)}
        className="self-start ml-6 bg-orange-500 hover:bg-orange-600 text-white px-4 py-1 rounded"
      >
        ← Back
      </button>

      <h2 className="text-3xl font-bold text-orange-700 my-8">
        Student Documents
      </h2>

      {docs.length === 0 ? (
        <p className="text-gray-600">No documents uploaded.</p>
      ) : (
        <div className="w-full max-w-5xl grid gap-6 sm:grid-cols-2 lg:grid-cols-3 px-4">
          {docs.map((d) => (
            <div
              key={d.doc_id}
              className="bg-white rounded-xl shadow p-6 flex flex-col justify-between"
            >
              <div>
                <p className="font-semibold text-orange-800">
                  {d.doc_type.replace(/_/g, " ")}
                </p>
                <a
                  href={d.doc_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 text-sm underline break-all"
                >
                  View on Drive
                </a>
                <p className="mt-2 text-sm">
                  Status:{" "}
                  {d.verified
                    ? "✅ verified"
                    : d.flagged
                    ? `🚩 flagged (${d.flag_message})`
                    : "🕒 pending"}
                </p>
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => approve(d.doc_id)}
                  disabled={d.verified}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white py-1 rounded disabled:opacity-40"
                >
                  Verify
                </button>
                <button
                  onClick={() => flag(d.doc_id)}
                  disabled={d.flagged}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-1 rounded disabled:opacity-40"
                >
                  Flag
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
