
USE master;
GO

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'cyber_cafe_db')
BEGIN
    CREATE DATABASE cyber_cafe_db;
END
GO

USE cyber_cafe_db;
GO


-- 1. XÓA BẢNG NẾU ĐÃ TỒN TẠI (Theo thứ tự ngược lại để tránh lỗi khóa ngoại)

DROP TABLE IF EXISTS CHI_TIET_HOA_DON;
DROP TABLE IF EXISTS HOA_DON;
DROP TABLE IF EXISTS PHIEN_CHOI;
DROP TABLE IF EXISTS DICH_VU;
DROP TABLE IF EXISTS NHAN_VIEN;
DROP TABLE IF EXISTS KHU_VUC;
DROP TABLE IF EXISTS MAY_TINH;
DROP TABLE IF EXISTS KHACH_HANG;

-- 2. TẠO CÁC BẢNG ĐỘC LẬP (Không chứa khóa ngoại)
-- Bảng Khách Hàng
CREATE TABLE KHACH_HANG (
    MaKH VARCHAR(20) PRIMARY KEY,
    MatKhau VARCHAR(255) NOT NULL,
    SDT VARCHAR(15) NOT NULL,
    ThoiGianChoiTichLuy INT DEFAULT 0,       
    TenKH NVARCHAR(100) NOT NULL,
    SoDuTaiKhoan DECIMAL(15, 2) DEFAULT 0.00
);

CREATE TABLE MAY_TINH (
    MaMay VARCHAR(20) PRIMARY KEY,
    CauHinh NVARCHAR(255),                   
    TrangThai NVARCHAR(50)                   
);

CREATE TABLE KHU_VUC (
    MaKhuVuc VARCHAR(20) PRIMARY KEY,
    LoaiKhuVuc NVARCHAR(100),                
    GiaKhuVuc DECIMAL(15, 2) NOT NULL        
);

CREATE TABLE NHAN_VIEN (
    MaNV VARCHAR(20) PRIMARY KEY,
    TenNV NVARCHAR(100) NOT NULL,
    SDT VARCHAR(15) NOT NULL,
    GioiTinh NVARCHAR(10),                   
    NgaySinh DATE,
    CaLam NVARCHAR(50)                       
);

CREATE TABLE DICH_VU (
    MaDV VARCHAR(20) PRIMARY KEY,
    TenDV NVARCHAR(100) NOT NULL,
    LoaiDV NVARCHAR(50),                     
    Gia DECIMAL(15, 2) NOT NULL,
    SoLuongNhap INT DEFAULT 0,
    SoLuongDaBan INT DEFAULT 0
);


CREATE TABLE PHIEN_CHOI (
    MaPhien VARCHAR(20) PRIMARY KEY,
    MaKH VARCHAR(20) NOT NULL,
    MaMay VARCHAR(20) NOT NULL,
    ThoiGianBatDau DATETIME NOT NULL,
    ThoiGianKetThuc DATETIME,
    TienGio DECIMAL(15, 2) DEFAULT 0.00,
  
    FOREIGN KEY (MaKH) REFERENCES KHACH_HANG(MaKH),
    FOREIGN KEY (MaMay) REFERENCES MAY_TINH(MaMay)
);
CREATE TABLE HOA_DON (
    MaHD VARCHAR(20) PRIMARY KEY,
    MaKH VARCHAR(20) NOT NULL,
    MaNV VARCHAR(20) NOT NULL,
    ThoiGianThanhToan DATETIME NOT NULL,
    TongTien DECIMAL(15, 2) DEFAULT 0.00,
    FOREIGN KEY (MaKH) REFERENCES KHACH_HANG(MaKH),
    FOREIGN KEY (MaNV) REFERENCES NHAN_VIEN(MaNV)
);

CREATE TABLE CHI_TIET_HOA_DON (
    MaHD VARCHAR(20) NOT NULL,
    MaDV VARCHAR(20) NOT NULL,
    SoLuong INT NOT NULL DEFAULT 1,
    PRIMARY KEY (MaHD, MaDV),
    FOREIGN KEY (MaHD) REFERENCES HOA_DON(MaHD),
    FOREIGN KEY (MaDV) REFERENCES DICH_VU(MaDV)
);
INSERT INTO KHU_VUC (MaKhuVuc, LoaiKhuVuc, GiaKhuVuc) VALUES
('KV01', N'Khu Thường', 6000.00),
('KV02', N'Khu VIP', 10000.00),
('KV03', N'Khu Thi Đấu', 15000.00);

INSERT INTO MAY_TINH (MaMay, CauHinh, TrangThai, MaKhuVuc) VALUES
('MAY04', N'Core i5 12400F, RAM 16GB, RTX 3060', N'Đang rảnh', 'KV01'),
('MAY05', N'Core i5 12400F, RAM 16GB, RTX 3060', N'Đang chơi', 'KV01'),
('MAY06', N'Core i5 12400F, RAM 16GB, RTX 3060', N'Đang rảnh', 'KV01'),
('MAY07', N'Core i5 12400F, RAM 16GB, RTX 3060', N'Đang bảo trì', 'KV01'),
('MAY08', N'Core i7 13700K, RAM 32GB, RTX 4070', N'Đang chơi', 'KV02'),
('MAY09', N'Core i7 13700K, RAM 32GB, RTX 4070', N'Đang chơi', 'KV02'),
('MAY10', N'Core i7 13700K, RAM 32GB, RTX 4070', N'Đang rảnh', 'KV02'),
('MAY11', N'Core i9 14900K, RAM 64GB, RTX 4090', N'Đang rảnh', 'KV03'),
('MAY12', N'Core i9 14900K, RAM 64GB, RTX 4090', N'Đang chơi', 'KV03');

INSERT INTO KHACH_HANG (MaKH, MatKhau, SDT, ThoiGianChoiTichLuy, TenKH, SoDuTaiKhoan) VALUES
('KH04', '123456', '0912345604', 350, N'Bùi Tuấn Anh (RUSH B)', 250000.00),
('KH05', 'vip123', '0912345605', 800, N'Đặng Phương Nam', 1500000.00),
('KH06', 'pass123', '0912345606', 15, N'Ngô Tùng Dương', 10000.00),
('KH07', 'qwerty', '0912345607', 420, N'Vũ Thị Hồng', 500000.00),
('KH08', 'asdfgh', '0912345608', 50, N'Phạm Quang Huy', 0.00),
('KH09', 'zxcvbn', '0912345609', 1200, N'Lý Hoàng Hải (Main Jett)', 2000000.00),
('KH10', '111222', '0912345610', 0, N'Khách Vãng Lai 01', 0.00);

INSERT INTO NHAN_VIEN (MaNV, TenNV, SDT, GioiTinh, NgaySinh, CaLam) VALUES
('NV03', N'Đoàn Văn Hậu', '0988111222', N'Nam', '2001-02-28', N'Ca Đêm'),
('NV04', N'Trương Mỹ Linh', '0977333444', N'Nữ', '2002-11-11', N'Ca Sáng'),
('NV05', N'Hoàng Trọng Thái', '0966555666', N'Nam', '1999-07-07', N'Ca Chiều');

INSERT INTO DICH_VU (MaDV, TenDV, LoaiDV, Gia, SoLuongNhap, SoLuongDaBan) VALUES
('DV04', N'Cơm rang dưa bò', N'Đồ ăn', 35000.00, 50, 20),
('DV05', N'Mì tôm 2 trứng', N'Đồ ăn', 20000.00, 150, 80),
('DV06', N'Bánh mì xúc xích', N'Đồ ăn', 15000.00, 100, 45),
('DV07', N'Nước tăng lực Monster', N'Nước uống', 35000.00, 100, 30),
('DV08', N'Trà chanh giã tay', N'Nước uống', 20000.00, 200, 150),
('DV09', N'Coca Cola (Lon)', N'Nước uống', 15000.00, 240, 110),
('DV10', N'Thẻ Steam Wallet 100K', N'Thẻ game', 100000.00, 20, 5),
('DV11', N'Thẻ Zing 50K', N'Thẻ game', 50000.00, 50, 12),
('DV12', N'Thẻ Valorant 200K', N'Thẻ game', 200000.00, 30, 8);

INSERT INTO PHIEN_CHOI (MaPhien, MaKH, MaMay, ThoiGianBatDau, ThoiGianKetThuc, TienGio) VALUES
('PC03', 'KH04', 'MAY05', '2026-05-01 10:00:00', '2026-05-01 15:00:00', 30000.00),
('PC04', 'KH05', 'MAY08', '2026-05-01 19:00:00', '2026-05-01 23:00:00', 40000.00),
('PC05', 'KH09', 'MAY12', '2026-05-02 08:30:00', '2026-05-02 12:30:00', 60000.00),
('PC06', 'KH07', 'MAY02', '2026-05-02 14:00:00', NULL, 0.00), -- Đang chơi
('PC07', 'KH06', 'MAY09', '2026-05-02 15:30:00', NULL, 0.00); -- Đang chơi

INSERT INTO HOA_DON (MaHD, MaKH, MaNV, ThoiGianThanhToan, TongTien) VALUES
('HD03', 'KH04', 'NV01', '2026-05-01 12:00:00', 85000.00),
('HD04', 'KH05', 'NV03', '2026-05-01 21:00:00', 70000.00),
('HD05', 'KH09', 'NV04', '2026-05-02 10:00:00', 250000.00);

INSERT INTO CHI_TIET_HOA_DON (MaHD, MaDV, SoLuong) VALUES
('HD03', 'DV04', 1), 
('HD03', 'DV07', 1), 
('HD03', 'DV09', 1), 
('HD04', 'DV05', 1), 
('HD04', 'DV11', 1), 
('HD05', 'DV12', 1), 
('HD05', 'DV08', 2), 
('HD05', 'DV06', 1); 
