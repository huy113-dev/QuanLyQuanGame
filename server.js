const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();

// Cấu hình middleware
app.use(cors());
app.use(express.json());

// ========================================================
// 1. CẤU HÌNH KẾT NỐI SQL SERVER
// ========================================================
const dbConfig = {
    user: 'sa',
    password: '123456',
    database: 'cyber_cafe_db',
    server: '127.0.0.1', 
    port: 1433,          
    options: {
        encrypt: false,
        trustServerCertificate: true,
    },
    connectionTimeout: 30000,
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

// Khởi tạo Connection Pool toàn cục
let pool;

const connectDB = async () => {
    try {
        console.log("⏳ Đang kết nối tới SQL Server...");
        pool = await sql.connect(dbConfig);
        console.log("✅ Đã kết nối thành công tới CSDL: cyber_cafe_db");
    } catch (error) {
        console.error("❌ LỖI KẾT NỐI SQL SERVER:", error.message);
        console.log("👉 Hãy kiểm tra lại: Mật khẩu SA, Cổng 1433 đã mở trong SQL Server Configuration Manager chưa.");
    }
};

// Gọi hàm kết nối khi khởi động server
connectDB();

// ========================================================
// 2. CÁC API ENDPOINTS KHỚP VỚI FRONTEND MOCK DATA
// ========================================================

// Kiểm tra Server hoạt động
app.get('/', (req, res) => {
    res.send('🚀 Cyber Nexus Backend API đang hoạt động!');
});

// API Lấy danh sách Khách Hàng
app.get('/api/khach_hang', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM KHACH_HANG');
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: "Lỗi truy xuất Khách hàng", details: error.message });
    }
});

// API Lấy danh sách Máy Tính
app.get('/api/may_tinh', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM MAY_TINH');
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: "Lỗi truy xuất Máy tính", details: error.message });
    }
});

// API Lấy danh sách Khu Vực
app.get('/api/khu_vuc', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM KHU_VUC');
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: "Lỗi truy xuất Khu vực", details: error.message });
    }
});

// API Lấy danh sách Nhân Viên
app.get('/api/nhan_vien', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM NHAN_VIEN');
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: "Lỗi truy xuất Nhân viên", details: error.message });
    }
});

// API Lấy danh sách Dịch Vụ
app.get('/api/dich_vu', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM DICH_VU');
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: "Lỗi truy xuất Dịch vụ", details: error.message });
    }
});

// API Lấy danh sách Hóa Đơn
app.get('/api/hoa_don', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM HOA_DON');
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: "Lỗi truy xuất Hóa đơn", details: error.message });
    }
});

// ========================================================
// 3. KHỞI ĐỘNG SERVER
// ========================================================
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 BACKEND SERVER ĐANG CHẠY TẠI: http://localhost:${PORT}`);
    console.log(`👉 Bấm vào http://localhost:${PORT}/api/khach_hang để test thử API.`);
});