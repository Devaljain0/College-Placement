import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

export default function CompanyDetails() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);

  useEffect(() => {
    const fetchCompany = async () => {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/students/company/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setCompany(data);
    };
    fetchCompany();
  }, [id]);

  if (!company) return <div className="text-center mt-10">Loading...</div>;

  return (
    <div className="min-h-screen w-screen bg-white p-6 overflow-x-hidden">
      <div className="max-w-4xl mx-auto bg-orange-100 shadow-lg rounded-lg p-8">
        <h2 className="text-3xl font-bold text-orange-700 mb-6">{company.name}</h2>
        <p className="text-gray-700 mb-2"><strong>Category:</strong> {company.category}</p>
        <p className="text-gray-700 mb-2"><strong>Registration Period:</strong> {company.registration_start} to {company.registration_end}</p>
        <p className="text-gray-700 mb-4"><strong>Description:</strong> {company.description}</p>
        <p className="text-gray-700 mb-4"><strong>Job Description:</strong> {company.job_description}</p>

        {company.registration_link ? (
          <a
            href={company.registration_link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 px-6 rounded transition"
          >
            Register Now
          </a>
        ) : (
          <p className="text-red-500 font-medium">No registration link available.</p>
        )}
      </div>
    </div>
  );
}
