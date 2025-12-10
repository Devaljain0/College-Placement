import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function LoginSelector() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-orange-100 px-4">
      <div className="bg-white border border-orange-300 p-8 rounded-lg shadow-md w-full max-w-md text-center">
        <h2 className="text-3xl font-bold text-orange-600 mb-6">Login As</h2>

        <div className="space-y-4">
          <button
            onClick={() => navigate('/login/student')}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 rounded transition"
          >
            Student
          </button>
          <button
            onClick={() => navigate('/coordinator-login')}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 rounded transition"
          >
            Coordinator
          </button>
          <button
            onClick={() => navigate('/admin-login')}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 rounded transition"
          >
            Admin
          </button>
        </div>
      </div>
    </div>
  );
}
