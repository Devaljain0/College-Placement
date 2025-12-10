const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const authenticateToken = require('../middlewares/authMiddleware');
const requireCoord = require('../middlewares/requireCoordinator');
const sendMail     = require('../utils/sendMail');       // nodemailer helper

// ----------------------------------------------------
// GET /api/coordinator/students   → list assigned students
// ----------------------------------------------------
router.get('/students',
  authenticateToken, requireCoord,
  async (req, res) => {
    try {
      const { rows } = await db.query(
        `SELECT user_id, full_name, email
           FROM users
          WHERE coordinator_id = $1 AND role = 'student'`,
        [req.user.id]
      );
      res.json(rows);
      console.log(res.json());
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to load students' });
    }
  }
);
// NEW: get all docs for a student
router.get('/student/:sid/documents',
  authenticateToken, requireCoord,
  async (req, res) => {
    try {
      const { sid } = req.params;

      // safety: ensure this student belongs to this coordinator
      const owned = await db.query(
        `SELECT 1 FROM users
          WHERE user_id=$1 AND coordinator_id=$2 AND role='student'`,
        [sid, req.user.id]
      );
      if (owned.rowCount === 0)
        return res.status(403).json({ error: 'Not your student' });

      const { rows } = await db.query(
        `SELECT doc_id, doc_type, doc_link,
                verified, flagged, flag_message
           FROM student_documents
          WHERE student_id = $1
          ORDER BY doc_type`, [sid]);

      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to load documents' });
    }
  });


// ----------------------------------------------------
// GET /api/coordinator/student/:id/documents
// ----------------------------------------------------
router.get('/student/:id/documents',
  authenticateToken, requireCoord,
  async (req, res) => {
    const studentId = req.params.id;
    try {
      const { rows } = await db.query(
        `SELECT doc_id, doc_type, doc_link, verified, flagged, flag_message
           FROM student_documents
          WHERE student_id = $1`,
        [studentId]
      );
      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Cannot load documents' });
    }
  }
);

// ----------------------------------------------------
// POST /api/coordinator/student/:sid/document/:docId/flag
//      body: { flag_message }
// ----------------------------------------------------
// routes/coordinatorRoutes.js
router.post(
  '/student/:sid/document/:docId/flag',
  authenticateToken,
  requireCoord,
  async (req, res) => {
    const { sid, docId } = req.params;
    const { flag_message } = req.body;

    try {
      /* 1️⃣  update row */
      await db.query(
        `UPDATE student_documents
            SET flagged       = TRUE,
                verified      = FALSE,
                flag_message  = $1,
                verified_by   = $2,
                verified_at   = NOW()
          WHERE doc_id   = $3
            AND student_id = $4`,
        [flag_message, req.user.id, docId, sid]
      );

      /* 2️⃣  student email */
      const { rows } = await db.query(
        `SELECT email, full_name
           FROM users
          WHERE user_id = $1`,
        [sid]
      );
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Student not found' });
      }
      const { email, full_name } = rows[0];

      /* 3️⃣  send e-mail  */
      try{
        await sendMail(
        email,
        'Document flagged',
        `Hello ${full_name},

          Your document (${docId}) has been flagged by your coordinator.

          Reason: ${flag_message || 'Not specified'}

          Please re-upload a valid document promptly.`
      );
      }catch(e){
        console.warn('email failed:', e);
      }

      /* 4️⃣  single response — RETURN! */
      return res.json({
        message: 'Document flagged and student notified.',
      });
    } catch (err) {
      console.error(err);
      /* send error only if nothing was sent yet */
      if (!res.headersSent) {
        res
          .status(500)
          .json({ error: 'Failed to flag document — internal error.' });
      }
    }
  }
);

/* ---------- APPROVE ---------- */
router.post(
  '/student/:sid/document/:docId/approve',
  authenticateToken,
  requireCoord,
  async (req, res) => {
    try {
      await db.query(
        `UPDATE student_documents
            SET verified      = TRUE,
                flagged       = FALSE,
                flag_message  = NULL,
                verified_by   = $1,
                verified_at   = NOW()
          WHERE doc_id   = $2
            AND student_id = $3`,
        [req.user.id, req.params.docId, req.params.sid]
      );

      return res.json({ message: 'Document approved' });
    } catch (err) {
      console.error(err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to approve' });
      }
    }
  }
);

// (Optional) approve endpoint



/* -------------------------  LOGIN  ------------------------- */
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const { rows } = await db.query(
      `SELECT * FROM users WHERE email = $1 AND role = 'coordinator'`,
      [email]
    );
    if (rows.length === 0) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }
    const student = rows[0];

    
    const isMatch = await bcrypt.compare(password, student.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    else{
      const token = jwt.sign(
      { id: student.user_id, role: 'coordinator' },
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
       WHERE user_id = $1 AND role = 'coordinator'`,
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
module.exports = router