
const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  database: process.env.DB_NAME,
  password: String(process.env.DB_PASSWORD),
  port: Number(process.env.DB_PORT),  
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err, client) => {
  console.error('❌ Veritabanı havuzunda beklenmedik hata', err);
  // İstemciyi serbest bırak (isteğe bağlı, havuz zaten halleder)
  // client.release();
});

// Test fonksiyonunu oluştur
async function testConnection() {
  try {
    const client = await pool.connect();
    console.log("✅ PostgreSQL veritabanına bağlanıldı.");
    client.release();
    return true;
  } catch (err) {
    console.error("❌ PostgreSQL bağlantı hatası:", err);
    return false;
  }
}

module.exports = { pool, testConnection };
