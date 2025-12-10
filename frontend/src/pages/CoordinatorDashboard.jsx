/* CoordinatorDashboard.jsx */
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function CoordinatorDashboard() {
  const [students, setStudents] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const token = localStorage.getItem("token");
      if (!token) return alert("Not logged in");

      try {
        const res = await fetch(
          "http://localhost:5000/api/coordinators/students",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await res.json();
        if (res.ok) setStudents(data);
        else alert(data.error || "Failed to load students");
      } catch (err) {
        console.error(err);
        alert("Network error");
      }
    })();
  }, []);

  return (
    <div className="min-h-screen w-full bg-orange-50 flex flex-col items-center py-10">
      <h1 className="text-4xl font-extrabold text-orange-700 mb-10">
        Coordinator Dashboard
      </h1>

      {students.length === 0 ? (
        <p className="text-gray-600">No students assigned yet.</p>
      ) : (
        <div className="w-full max-w-6xl grid gap-6 md:grid-cols-2 lg:grid-cols-3 px-4">
          {students.map((stu) => (
            <div
              key={stu.user_id}
              className="bg-white rounded-xl shadow hover:shadow-lg transition p-5 flex flex-col justify-between"
            >
              <div>
                <p className="text-lg font-semibold text-orange-800">
                  {stu.full_name}
                </p>
                <p className="text-sm text-gray-500 truncate">{stu.email}</p>
              </div>

              <button
                onClick={() => navigate(`/coord/student/${stu.user_id}/docs`)}
                className="mt-4 bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg text-sm font-medium"
              >
                View Documents
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
