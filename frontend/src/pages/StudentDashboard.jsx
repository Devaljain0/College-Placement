import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function StudentDashboard() {
  const [companies, setCompanies] = useState([]);
  const nav = useNavigate();

  /* fetch companies – unchanged */
  useEffect(() => {
      const fetchCompanies = async () => {
        const token = localStorage.getItem('token');
  
        try {
          const res = await fetch('http://localhost:5000/api/students/dashboard', {
            headers: { Authorization: `Bearer ${token}` },
          });
  
          const data = await res.json();
          if (res.ok) setCompanies(data);
          else alert(data.error || 'Failed to fetch companies');
        } catch (err) {
          alert('Error fetching companies');
        }
      };
  
      fetchCompanies();
    }, []);

  return (
    <div className="min-h-screen w-screen bg-orange-100">
      {/* TOP BAR */}
      <header className="w-full bg-orange-600 text-white flex justify-between items-center px-6 py-3 shadow">
        <h1 className="text-xl font-semibold">Student Dashboard</h1>
        <button
          onClick={() => nav('/student-document')}
          className="bg-white text-orange-600 font-medium px-4 py-1 rounded hover:bg-orange-50"
        >
          My Documents
        </button>
      </header>

      {/* Companies grid */}
      <main className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {companies.map((c) => (
            <div key={c.company_id}
                 className="bg-white shadow-md rounded-lg p-5 border border-orange-300">
              <h2 className="text-xl font-semibold text-orange-600 mb-1">{c.name}</h2>
              <p className="text-gray-600 mb-1">Category: {c.category}</p>
              <p className="text-gray-500 text-sm mb-1">
                Registration: {c.registration_start?.slice(0,10)} – {c.registration_end?.slice(0,10)}
              </p>
              <p className="text-sm font-medium text-green-700 mb-3">
                Status: {c.registration_status || 'Not Registered'}
              </p>
              <button
                onClick={() => nav(`/company/${c.company_id}`)}
                className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 transition">
                View Details
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
