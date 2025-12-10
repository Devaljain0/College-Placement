const express = require('express');
const cors = require('cors');
const db = require('./src/config/db')
require('dotenv').config();
const app = express();

app.use(cors());
app.use(express.json());

const studentRoutes = require('./src/routes/studentRoutes');
const coordinatorRoutes = require('./src/routes/coordinatorRoutes');


app.use('/api/students', studentRoutes);
app.use('/api/coordinators', coordinatorRoutes);

app.get('/', (req, res) => {
  res.send('🎓 College Placement System API is running');
});



const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});