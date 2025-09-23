require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const { pool, testConnection } = require('./src/db'); // db.js'den import et

const app = express();
const PORT = process.env.SERVER_PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'), { index: false }));

// Uygulama başlarken DB test et
app.listen(PORT, async () => {
  console.log(`🚀 Sunucu çalışıyor: http://localhost:${PORT}`);
  
  // DB bağlantısını test et
  const isConnected = await testConnection();
  if (isConnected) {
    console.log('🎉 Uygulama ve veritabanı bağlantısı hazır!');
  } else {
    console.log('⚠️  Uygulama çalışıyor ama DB bağlantısı yok!');
  }
});

// DB test route'u
app.get('/api/test-db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() as time');
    res.json({ 
      success: true, 
      message: '✅ DB bağlantısı başarılı',
      time: result.rows[0].time 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      message: '❌ DB bağlantı hatası',
      error: err.message 
    });
  }
});

// Diğer route'lar...
app.get("/", (req, res) => {
    res.redirect("/login.html");
});

app.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (email === "admin@mail.com" && password === "12345") {
        res.redirect("/index.html");
    } else {
        res
            .status(401)
            .send('Geçersiz e-posta veya şifre. <a href="/login.html">Geri Dön</a>');
    }
});

// Global hata yakalama middleware'i
app.use((err, req, res, next) => {
    console.error("Global hata yakalandı:", err.stack);
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Sunucu hatası",
        error: process.env.NODE_ENV === 'production' ? {} : err.stack
    });
});

