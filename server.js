// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const socketIo = require('socket.io');
const { createClient } = require('@supabase/supabase-js');
const jwt = require('jsonwebtoken'); // ✅ Added for token

const app = express();
const server = http.createServer(app);

// ✅ Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // backend only
);

// ✅ Socket.io with CORS
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// ✅ Middleware
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===== Default Test Route =====
app.get('/', (req, res) => {
  res.send('Hello from Node.js + Socket.io + Supabase');
});

// ===== Supabase Test Route =====
app.get('/api/users', async (req, res) => {
  const { data, error } = await supabase.from('users').select('*');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// ===== Login API (Plain Passwords for Now) =====
app.post('/api/user-login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Fetch user
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .eq('password', password) // ⚠️ plain text password (use bcrypt in production!)
      .single();

    if (error || !user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // ✅ Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || 'supersecret',
      { expiresIn: '1h' }
    );

    return res.json({
      message: 'Login successful',
      token,
      permissions: user.permissions || [], // return from db if exists
      roleId: user.roleId || null,
      userId: user.id
    });

  } catch (err) {
    console.error("Server error:", err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// server.js / app.js
app.get("/api/get-new-reqests-count", async (req, res) => {
  try {
    // Example: count new requests from DB
    const { count } = await db("requests").where("status", "new").count().first();
    res.json({ success: true, count });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});



// ===== Your other routes (sales, admin, etc.) =====
const salesRoutes = require('./src/routes/sales.routes');
const adminRoutes = require('./src/routes/admin.routes');
const couponsRoutes = require('./src/routes/couponsRoutes');
const enquiryReportRoutes = require('./src/routes/enquiryReportRoutes');
const reportRoutes = require('./src/routes/reportRoutes');
const roleRoutes = require('./src/routes/roleRoutes');
const operationRoutes = require('./src/routes/operation.routes');
const accountsRoutes = require('./src/routes/accounts.routes');
const webRoutes = require('./src/routes/webRoutes');
const commonRoutes = require('./src/routes/common.routes');
const testRoutes = require('./src/routes/testRoute');
const tourRoutes = require('./src/routes/tourRoutes');
// const countsRoutes = require('./src/routes/counts.js');

app.use('/api/sales', salesRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/coupon', couponsRoutes);
app.use('/api/enquiry-report', enquiryReportRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/role', roleRoutes);
app.use('/api/operations', operationRoutes);
app.use('/api/accounts', accountsRoutes);
app.use('/api', webRoutes);
app.use('/api/common', commonRoutes);
app.use('/api/test', testRoutes);
app.use('/api/tour', tourRoutes);
// app.use('/api/counts', countsRoutes);

// ===== Socket.io Connection =====
io.on('connection', (socket) => {
  console.log('🟢 A user connected');
  socket.on('disconnect', () => {
    console.log('🔴 User disconnected');
  });
});

// ===== Serve Frontend in Production =====
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'client', 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client', 'dist', 'index.html'));
  });
}

// ===== Start Server =====
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});