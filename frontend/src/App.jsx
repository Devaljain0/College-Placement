import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginSelector from './pages/LoginSelector';
import StudentDashboard from './pages/StudentDashboard';
import CoordinatorLogin from './pages/CoordinatorLogin';
//import AdminLogin from './pages/AdminLogin';
import StudentLogin from './pages/StudentLogin';
import CompanyDetail from './pages/CompanyDetails';
import StudentDocumentUpload from './pages/StudentDocument';
import StudentDocReview from './pages/StudentDocReview';
import CoordinatorDashboard from './pages/CoordinatorDashboard';
import CoordinatorStudentDocs from './pages/CoordinatorStudentDocs';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginSelector />} />
        <Route path="/student-dashboard" element={<StudentDashboard/>}/>
        <Route path="/coordinator-dashboard" element={<CoordinatorDashboard/>}/>
        <Route path="/coordinator-login" element={<CoordinatorLogin />}/>
        <Route path="/coord/student/:sid/docs" element={<CoordinatorStudentDocs />} />
        <Route path="/coord/student/:id" element={<StudentDocReview/>} />
        <Route path="/student-document" element={<StudentDocumentUpload/>}/>
        <Route path="/company/:id" element={<CompanyDetail />} />
        <Route path="/login/student" element={<StudentLogin />} />
      </Routes>
    </Router>
  );
}
//} />
 //<Route path="/login/admin" element={<AdminLogin />} />