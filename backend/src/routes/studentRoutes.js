// src/studentRoutes.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db')
const authenticateToken = require('../middlewares/authMiddleware');

/* -------------------------  LOGIN  ------------------------- */
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const { rows } = await db.query(
      `SELECT * FROM users WHERE email = $1 AND role = 'student'`,
      [email]
    );
    if (rows.length === 0) {
      return res.status(400).json({ error: 'Invalid email or password!' });
    }

    const student = rows[0];
    

    const isMatch = await bcrypt.compare(password, student.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    else{
      const token = jwt.sign(
      { id: student.user_id, role: 'student' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.json({
      token,
      student: {
        id: student.user_id,
        email: student.email,
        full_name: student.full_name,
        coordinator_id: student.coordinator_id,
      },
    });
    }
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/* -------------------------  /me  ------------------------- */
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT user_id, email, full_name, coordinator_id
       FROM users
       WHERE user_id = $1 AND role = 'student'`,
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }else{
      return res.json(rows[0]);

    }
    
  } catch (err) {
    console.error('Me route error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/* -------------------------  DASHBOARD  ------------------------- */
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT c.company_id, c.name, c.category, c.registration_start,
              c.registration_end, c.job_description,
              scr.status AS registration_status
       FROM companies c
       LEFT JOIN student_company_registrations scr
         ON c.company_id = scr.company_id
        AND scr.student_id = $1
       ORDER BY c.registration_start DESC`,
      [req.user.id]
    );
    return res.json(rows);
  } catch (err) {
    console.error('Dashboard error:', err);
    return res.status(500).json({ error: 'Failed to fetch company list' });
  }
});

/* -------------------------  COMPANY DETAILS  ------------------------- */
router.get('/company/:id', authenticateToken, async (req, res) => {
  const companyId = req.params.id;

  try {
    const result = await db.query(
      `SELECT c.*, cl.url AS registration_url
       FROM companies c
       LEFT JOIN company_links cl ON c.company_id = cl.company_id
       WHERE c.company_id = $1 AND cl.link_type = 'registration'
       LIMIT 1`,
      [companyId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch company details' });
  }
});
/* -------------------------  DOCS UPLOAD ------------------------- */
// Upload or update document
// /api/students/documents   – list student's current docs
router.get('/documents', authenticateToken, async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT doc_type, doc_link, verified, flagged, flag_message
         FROM student_documents
        WHERE student_id = $1`,
      [req.user.id]
    );
    res.json(rows);            // [{ doc_type:'10th_marksheet', doc_link:'...' }, ...]
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Cannot fetch documents' });
  }
});

// /api/students/upload-document  – insert / update one doc
router.post('/upload-document', authenticateToken, async (req, res) => {
  const { doc_type, doc_link } = req.body;
  if (!doc_type || !doc_link)
    return res.status(400).json({ error: 'doc_type and doc_link required' });

  try {
    await db.query(
      `INSERT INTO student_documents (student_id, doc_type, doc_link)
       VALUES ($1, $2, $3)
       ON CONFLICT (student_id, doc_type)
       DO UPDATE SET doc_link = EXCLUDED.doc_link,
                     uploaded_at = NOW(),
                     verified = FALSE,
                     flagged = FALSE,
                     flag_message = NULL`,
      [req.user.id, doc_type, doc_link]
    );
    res.json({ message: 'Document saved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Upload failed' });
  }
});



module.exports = router;
