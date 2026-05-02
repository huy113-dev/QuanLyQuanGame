import React, { useState, useEffect } from 'react';
import { 
  Monitor, Users, ShoppingCart, FileText, 
  Settings, Power, Plus, Coffee, UserPlus, 
  Clock, DollarSign, Activity, AlertCircle, Map,
  Bell, Check, X, Gamepad2, MonitorPlay, Briefcase, Award, Crown, ArrowRightLeft, Receipt, ShoppingBag, History, CreditCard
} from 'lucide-react';

// ==========================================
// MOCK DATABASE & BUSINESS RULES
// ==========================================
const TIER_RULES = {
  VANG: { minSpent: 8000000, name: 'Vàng', pointRate: 5000, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200' },
  BAC: { minSpent: 2000000, name: 'Bạc', pointRate: 8000, color: 'text-slate-600', bg: 'bg-slate-100', border: 'border-slate-300' },
  DONG: { minSpent: 0, name: 'Đồng', pointRate: 10000, color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' }
};

const getCustomerTier = (spent) => {
  if (spent >= TIER_RULES.VANG.minSpent) return TIER_RULES.VANG;
  if (spent >= TIER_RULES.BAC.minSpent) return TIER_RULES.BAC;
  return TIER_RULES.DONG;
};

// DỮ LIỆU ĐÃ ĐƯỢC CẬP NHẬT TỪ SQL SCRIPT CỦA BẠN
const initialDB = {
  khu_vuc: [
    { MaKhuVuc: 'KV01', LoaiKhuVuc: 'Khu Thường', GiaKhuVuc: 6000.00 },
    { MaKhuVuc: 'KV02', LoaiKhuVuc: 'Khu VIP', GiaKhuVuc: 10000.00 },
    { MaKhuVuc: 'KV03', LoaiKhuVuc: 'Khu Thi Đấu', GiaKhuVuc: 15000.00 }
  ],
  khach_hang: [
    { MaKH: 'KH04', MatKhau: '123456', SDT: '0912345604', ThoiGianChoiTichLuy: 350, TenKH: 'Bùi Tuấn Anh (RUSH B)', SoDuTaiKhoan: 250000.00, TongTienChiTieu: 2500000, DiemTichLuy: 310, IsVIP: false, VIPExpiry: null },
    { MaKH: 'KH05', MatKhau: 'vip123', SDT: '0912345605', ThoiGianChoiTichLuy: 800, TenKH: 'Đặng Phương Nam', SoDuTaiKhoan: 1500000.00, TongTienChiTieu: 5000000, DiemTichLuy: 625, IsVIP: true, VIPExpiry: new Date(new Date().getTime() + 60 * 24 * 60 * 60 * 1000) },
    { MaKH: 'KH06', MatKhau: 'pass123', SDT: '0912345606', ThoiGianChoiTichLuy: 15, TenKH: 'Ngô Tùng Dương', SoDuTaiKhoan: 10000.00, TongTienChiTieu: 50000, DiemTichLuy: 5, IsVIP: false, VIPExpiry: null },
    { MaKH: 'KH07', MatKhau: 'qwerty', SDT: '0912345607', ThoiGianChoiTichLuy: 420, TenKH: 'Vũ Thị Hồng', SoDuTaiKhoan: 500000.00, TongTienChiTieu: 1200000, DiemTichLuy: 120, IsVIP: false, VIPExpiry: null },
    { MaKH: 'KH08', MatKhau: 'asdfgh', SDT: '0912345608', ThoiGianChoiTichLuy: 50, TenKH: 'Phạm Quang Huy', SoDuTaiKhoan: 0.00, TongTienChiTieu: 150000, DiemTichLuy: 15, IsVIP: false, VIPExpiry: null },
    { MaKH: 'KH09', MatKhau: 'zxcvbn', SDT: '0912345609', ThoiGianChoiTichLuy: 1200, TenKH: 'Lý Hoàng Hải (Main Jett)', SoDuTaiKhoan: 2000000.00, TongTienChiTieu: 9500000, DiemTichLuy: 1900, IsVIP: true, VIPExpiry: new Date(new Date().getTime() + 120 * 24 * 60 * 60 * 1000) },
    { MaKH: 'KH10', MatKhau: '111222', SDT: '0912345610', ThoiGianChoiTichLuy: 0, TenKH: 'Khách Vãng Lai 01', SoDuTaiKhoan: 0.00, TongTienChiTieu: 0, DiemTichLuy: 0, IsVIP: false, VIPExpiry: null }
  ],
  nhan_vien: [
    { MaNV: 'NV03', TenNV: 'Đoàn Văn Hậu', SDT: '0988111222', GioiTinh: 'Nam', NgaySinh: '2001-02-28', CaLam: 'Ca Đêm', TienLuongTichLuy: 250000 },
    { MaNV: 'NV04', TenNV: 'Trương Mỹ Linh', SDT: '0977333444', GioiTinh: 'Nữ', NgaySinh: '2002-11-11', CaLam: 'Ca Sáng', TienLuongTichLuy: 150000 },
    { MaNV: 'NV05', TenNV: 'Hoàng Trọng Thái', SDT: '0966555666', GioiTinh: 'Nam', NgaySinh: '1999-07-07', CaLam: 'Ca Chiều', TienLuongTichLuy: 0 }
  ],
  may_tinh: [
    { MaMay: 'MAY02', CauHinh: 'Core i5 12400F, RAM 16GB, RTX 3060', TrangThai: 'Đang chơi', MaKhuVuc: 'KV01', MaKH: 'KH07', sessionStart: new Date().getTime() - (2 * 3600000), orders: [] },
    { MaMay: 'MAY04', CauHinh: 'Core i5 12400F, RAM 16GB, RTX 3060', TrangThai: 'Đang rảnh', MaKhuVuc: 'KV01', MaKH: null, sessionStart: null, orders: [] },
    { MaMay: 'MAY05', CauHinh: 'Core i5 12400F, RAM 16GB, RTX 3060', TrangThai: 'Đang chơi', MaKhuVuc: 'KV01', MaKH: 'KH04', sessionStart: new Date().getTime() - (3 * 3600000), orders: [
      { service: { MaDV: 'DV07', TenDV: 'Nước tăng lực Monster', Gia: 35000 }, qty: 1, cost: 35000, time: new Date().toLocaleTimeString() }
    ] },
    { MaMay: 'MAY06', CauHinh: 'Core i5 12400F, RAM 16GB, RTX 3060', TrangThai: 'Đang rảnh', MaKhuVuc: 'KV01', MaKH: null, sessionStart: null, orders: [] },
    { MaMay: 'MAY07', CauHinh: 'Core i5 12400F, RAM 16GB, RTX 3060', TrangThai: 'Đang bảo trì', MaKhuVuc: 'KV01', MaKH: null, sessionStart: null, orders: [] },
    { MaMay: 'MAY08', CauHinh: 'Core i7 13700K, RAM 32GB, RTX 4070', TrangThai: 'Đang chơi', MaKhuVuc: 'KV02', MaKH: 'KH05', sessionStart: new Date().getTime() - (1.5 * 3600000), orders: [] },
    { MaMay: 'MAY09', CauHinh: 'Core i7 13700K, RAM 32GB, RTX 4070', TrangThai: 'Đang chơi', MaKhuVuc: 'KV02', MaKH: 'KH06', sessionStart: new Date().getTime() - (0.5 * 3600000), orders: [] },
    { MaMay: 'MAY10', CauHinh: 'Core i7 13700K, RAM 32GB, RTX 4070', TrangThai: 'Đang rảnh', MaKhuVuc: 'KV02', MaKH: null, sessionStart: null, orders: [] },
    { MaMay: 'MAY11', CauHinh: 'Core i9 14900K, RAM 64GB, RTX 4090', TrangThai: 'Đang rảnh', MaKhuVuc: 'KV03', MaKH: null, sessionStart: null, orders: [] },
    { MaMay: 'MAY12', CauHinh: 'Core i9 14900K, RAM 64GB, RTX 4090', TrangThai: 'Đang chơi', MaKhuVuc: 'KV03', MaKH: 'KH09', sessionStart: new Date().getTime() - (4 * 3600000), orders: [
      { service: { MaDV: 'DV08', TenDV: 'Trà chanh giã tay', Gia: 20000 }, qty: 2, cost: 40000, time: new Date().toLocaleTimeString() }
    ] }
  ],
  dich_vu: [
    { MaDV: 'DV04', TenDV: 'Cơm rang dưa bò', LoaiDV: 'Đồ ăn', Gia: 35000.00, SoLuongNhap: 50, SoLuongDaBan: 20 },
    { MaDV: 'DV05', TenDV: 'Mì tôm 2 trứng', LoaiDV: 'Đồ ăn', Gia: 20000.00, SoLuongNhap: 150, SoLuongDaBan: 80 },
    { MaDV: 'DV06', TenDV: 'Bánh mì xúc xích', LoaiDV: 'Đồ ăn', Gia: 15000.00, SoLuongNhap: 100, SoLuongDaBan: 45 },
    { MaDV: 'DV07', TenDV: 'Nước tăng lực Monster', LoaiDV: 'Nước uống', Gia: 35000.00, SoLuongNhap: 100, SoLuongDaBan: 30 },
    { MaDV: 'DV08', TenDV: 'Trà chanh giã tay', LoaiDV: 'Nước uống', Gia: 20000.00, SoLuongNhap: 200, SoLuongDaBan: 150 },
    { MaDV: 'DV09', TenDV: 'Coca Cola (Lon)', LoaiDV: 'Nước uống', Gia: 15000.00, SoLuongNhap: 240, SoLuongDaBan: 110 },
    { MaDV: 'DV10', TenDV: 'Thẻ Steam Wallet 100K', LoaiDV: 'Thẻ game', Gia: 100000.00, SoLuongNhap: 20, SoLuongDaBan: 5 },
    { MaDV: 'DV11', TenDV: 'Thẻ Zing 50K', LoaiDV: 'Thẻ game', Gia: 50000.00, SoLuongNhap: 50, SoLuongDaBan: 12 },
    { MaDV: 'DV12', TenDV: 'Thẻ Valorant 200K', LoaiDV: 'Thẻ game', Gia: 200000.00, SoLuongNhap: 30, SoLuongDaBan: 8 }
  ],
  hoa_don: [
    { MaHD: 'HD03', Loai: 'Dịch vụ', MaKH: 'KH04', MaNV: 'NV04', MoTa: 'Thanh toán: Cơm rang dưa bò, Monster, Coca', TongTien: 85000, PhuongThuc: 'Tài khoản', DiemNhanDuoc: 8, ThoiGian: '01/05/2026, 12:00:00' },
    { MaHD: 'HD04', Loai: 'Dịch vụ', MaKH: 'KH05', MaNV: 'NV03', MoTa: 'Thanh toán: Mì tôm 2 trứng, Thẻ Zing 50K', TongTien: 70000, PhuongThuc: 'Tài khoản', DiemNhanDuoc: 14, ThoiGian: '01/05/2026, 21:00:00' },
    { MaHD: 'HD05', Loai: 'Dịch vụ', MaKH: 'KH09', MaNV: 'NV04', MoTa: 'Thanh toán: Thẻ Valorant, 2 Trà chanh, Bánh mì', TongTien: 250000, PhuongThuc: 'Tài khoản', DiemNhanDuoc: 50, ThoiGian: '02/05/2026, 10:00:00' }
  ],
  yeu_cau_dich_vu: [
    { Id: 'REQ01', MaMay: 'MAY08', MaKH: 'KH05', DichVu: { MaDV: 'DV05', TenDV: 'Mì tôm 2 trứng', Gia: 20000 }, SoLuong: 1, TongTien: 20000, ThoiGian: new Date().toLocaleTimeString() }
  ]
};

export default function CyberNexusApp() {
  const [db, setDb] = useState(initialDB);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [appMode, setAppMode] = useState('admin'); 
  
  // States Modal Quản lý Máy
  const [isPcModalOpen, setIsPcModalOpen] = useState(false);
  const [selectedPc, setSelectedPc] = useState(null);
  const [selectedKh, setSelectedKh] = useState('');
  
  // States Gọi Dịch Vụ
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [orderQty, setOrderQty] = useState(1);
  const [selectedService, setSelectedService] = useState(null);

  // States Đổi Máy
  const [isChangePcModalOpen, setIsChangePcModalOpen] = useState(false);
  const [targetPcId, setTargetPcId] = useState('');

  // States Thanh toán (Checkout)
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [checkoutData, setCheckoutData] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('TAI_KHOAN'); // TAI_KHOAN hoặc TIEN_MAT
  const [usePoints, setUsePoints] = useState(0);

  // States Khác (Nạp tiền, Thêm KH, Nhân viên...)
  const [isTopUpModalOpen, setIsTopUpModalOpen] = useState(false);
  const [topUpKh, setTopUpKh] = useState(null);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [newMember, setNewMember] = useState({ TenKH: '', SDT: '', MatKhau: '' });
  const [isAddStaffModalOpen, setIsAddStaffModalOpen] = useState(false);
  const [newStaff, setNewStaff] = useState({ TenNV: '', SDT: '', GioiTinh: 'Nam', CaLam: 'Ca Sáng' });
  const [isVipModalOpen, setIsVipModalOpen] = useState(false);
  const [vipKh, setVipKh] = useState(null);
  const [isAddServiceModalOpen, setIsAddServiceModalOpen] = useState(false);
  const [newService, setNewService] = useState({ TenDV: '', LoaiDV: 'Đồ ăn', Gia: '', SoLuongNhap: '' });

  // States Quản lý Ca trực
  const [activeShift, setActiveShift] = useState({
    maNV: 'NV04', // Chuyển sang NV04 (Trương Mỹ Linh) vì danh sách nhân viên đã thay thế
    startTime: new Date().getTime() - (4 * 3600000)
  });
  const [isShiftHandoverModalOpen, setIsShiftHandoverModalOpen] = useState(false);
  const [nextStaffId, setNextStaffId] = useState('');

  const formatMoney = (amount) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  const pendingRequestsCount = db.yeu_cau_dich_vu.length;
  const currentStaff = db.nhan_vien.find(nv => nv.MaNV === activeShift.maNV);

  // ==========================================
  // XỬ LÝ NGHIỆP VỤ: MÁY TÍNH & PHIÊN CHƠI
  // ==========================================
  const handleStartSession = (maMay, maKh) => {
    if (maKh) {
      const khach = db.khach_hang.find(k => k.MaKH === maKh);
      if (khach.SoDuTaiKhoan <= 0) return alert("Tài khoản khách hàng không đủ số dư để mở máy!");
      const mayDangChoi = db.may_tinh.find(m => m.MaKH === maKh && m.TrangThai === 'Đang chơi');
      if (mayDangChoi) return alert(`Khách hàng ${khach.TenKH} hiện đang sử dụng ${mayDangChoi.MaMay}. Mỗi người chỉ được mở 1 máy!`);
    }

    setDb(prev => {
      const newDB = { ...prev };
      const pcIndex = newDB.may_tinh.findIndex(m => m.MaMay === maMay);
      newDB.may_tinh[pcIndex] = { 
        ...newDB.may_tinh[pcIndex], 
        TrangThai: 'Đang chơi', 
        MaKH: maKh || 'GUEST', 
        sessionStart: new Date().getTime(),
        orders: [] 
      };
      return newDB;
    });
    setIsPcModalOpen(false);
  };

  const handleChangePc = () => {
    if (!targetPcId) return alert("Vui lòng chọn máy muốn chuyển đến!");
    setDb(prev => {
      const newDB = { ...prev };
      const sourceIndex = newDB.may_tinh.findIndex(m => m.MaMay === selectedPc.MaMay);
      const targetIndex = newDB.may_tinh.findIndex(m => m.MaMay === targetPcId);
      
      const sessionData = {
        MaKH: newDB.may_tinh[sourceIndex].MaKH,
        sessionStart: newDB.may_tinh[sourceIndex].sessionStart,
        orders: [...newDB.may_tinh[sourceIndex].orders]
      };

      newDB.may_tinh[sourceIndex] = { ...newDB.may_tinh[sourceIndex], TrangThai: 'Đang rảnh', MaKH: null, sessionStart: null, orders: [] };
      newDB.may_tinh[targetIndex] = { ...newDB.may_tinh[targetIndex], TrangThai: 'Đang chơi', ...sessionData };
      return newDB;
    });
    setIsChangePcModalOpen(false);
    setIsPcModalOpen(false);
    alert(`Đã chuyển khách sang ${targetPcId} thành công!`);
  };

  const handleCancelOrder = (pcId, orderIndex) => {
    setDb(prev => {
      const newDB = { ...prev };
      newDB.may_tinh = [...prev.may_tinh];
      newDB.dich_vu = [...prev.dich_vu];

      const pcIndex = newDB.may_tinh.findIndex(m => m.MaMay === pcId);
      if (pcIndex === -1) return prev;

      const currentPc = { ...newDB.may_tinh[pcIndex] };
      currentPc.orders = [...currentPc.orders];
      const orderToCancel = currentPc.orders[orderIndex];

      const svIndex = newDB.dich_vu.findIndex(d => d.MaDV === orderToCancel.service.MaDV);
      if (svIndex !== -1) {
        const currentSv = { ...newDB.dich_vu[svIndex] };
        currentSv.SoLuongNhap += orderToCancel.qty;
        currentSv.SoLuongDaBan -= orderToCancel.qty;
        newDB.dich_vu[svIndex] = currentSv;
      }

      currentPc.orders.splice(orderIndex, 1);
      newDB.may_tinh[pcIndex] = currentPc;
      setTimeout(() => setSelectedPc(currentPc), 0);
      return newDB;
    });
  };

  // ==========================================
  // XỬ LÝ NGHIỆP VỤ: THANH TOÁN (CHECKOUT)
  // ==========================================
  const initiateCheckout = (pc) => {
    const khuVuc = db.khu_vuc.find(kv => kv.MaKhuVuc === pc.MaKhuVuc);
    const khach = pc.MaKH !== 'GUEST' ? db.khach_hang.find(k => k.MaKH === pc.MaKH) : null;
    const endTime = new Date().getTime();
    const playtimeHours = (endTime - pc.sessionStart) / (1000 * 60 * 60);
    const rawCost = playtimeHours * khuVuc.GiaKhuVuc;
    const minCost = khuVuc.GiaKhuVuc / 2; 
    const playtimeCost = Math.round(Math.max(rawCost, minCost)); 

    const servicesCost = pc.orders.reduce((sum, order) => sum + order.cost, 0);
    const totalCost = playtimeCost + servicesCost;

    setCheckoutData({
      pc, khach, khuVuc, startTime: new Date(pc.sessionStart), endTime: new Date(endTime),
      playtimeHours, playtimeCost, servicesCost, totalCost,
    });
    
    setPaymentMethod(khach ? 'TAI_KHOAN' : 'TIEN_MAT');
    setUsePoints(0);
    setIsCheckoutModalOpen(true);
    setIsPcModalOpen(false);
  };

  const confirmCheckout = () => {
    const { pc, khach, totalCost, playtimeCost, servicesCost, playtimeHours } = checkoutData;
    const discount = usePoints * 1000;
    const finalAmount = totalCost - discount;

    if (paymentMethod === 'TAI_KHOAN' && khach && khach.SoDuTaiKhoan < finalAmount) {
      return alert("Tài khoản khách hàng không đủ để thanh toán hóa đơn này. Vui lòng chọn Tiền mặt hoặc nạp thêm tiền!");
    }

    setDb(prev => {
      const newDB = { ...prev };
      let earnedPoints = 0;

      if (khach) {
        const khIndex = newDB.khach_hang.findIndex(k => k.MaKH === khach.MaKH);
        if (paymentMethod === 'TAI_KHOAN') newDB.khach_hang[khIndex].SoDuTaiKhoan -= finalAmount;
        if (usePoints > 0) newDB.khach_hang[khIndex].DiemTichLuy -= usePoints;

        newDB.khach_hang[khIndex].TongTienChiTieu += finalAmount;
        newDB.khach_hang[khIndex].ThoiGianChoiTichLuy += Math.round(playtimeHours * 60);

        const currentTier = getCustomerTier(newDB.khach_hang[khIndex].TongTienChiTieu);
        earnedPoints = Math.floor(finalAmount / currentTier.pointRate);
        newDB.khach_hang[khIndex].DiemTichLuy += earnedPoints;
      }

      newDB.hoa_don.push({
        MaHD: `HD${Date.now()}`, Loai: 'Thanh toán Combo', MaKH: khach ? khach.MaKH : 'Khách vãng lai',
        MaNV: currentStaff.MaNV, MoTa: `Máy: ${pc.MaMay}. Giờ chơi: ${formatMoney(playtimeCost)}. Dịch vụ: ${formatMoney(servicesCost)}. Trừ điểm: ${formatMoney(discount)}`,
        TongTien: finalAmount, PhuongThuc: paymentMethod === 'TAI_KHOAN' ? 'Tài khoản' : 'Tiền mặt',
        DiemNhanDuoc: earnedPoints, ThoiGian: new Date().toLocaleString()
      });

      const pcIndex = newDB.may_tinh.findIndex(m => m.MaMay === pc.MaMay);
      newDB.may_tinh[pcIndex] = { ...newDB.may_tinh[pcIndex], TrangThai: 'Đang rảnh', MaKH: null, sessionStart: null, orders: [] };
      return newDB;
    });

    setIsCheckoutModalOpen(false);
    alert(`Đã thanh toán thành công!\nTổng thu: ${formatMoney(finalAmount)}`);
  };

  // ==========================================
  // XỬ LÝ NGHIỆP VỤ: GỌI DỊCH VỤ (ADMIN & CLIENT)
  // ==========================================
  const handleOrderService = () => {
    if (!selectedPc || !selectedService) return;
    const cost = selectedService.Gia * orderQty;
    
    setDb(prev => {
      const newDB = { ...prev };
      newDB.may_tinh = [...prev.may_tinh];
      newDB.dich_vu = [...prev.dich_vu];
      
      const svIndex = newDB.dich_vu.findIndex(d => d.MaDV === selectedService.MaDV);
      if (svIndex !== -1) {
        const currentSv = { ...newDB.dich_vu[svIndex] };
        currentSv.SoLuongNhap -= orderQty;
        currentSv.SoLuongDaBan += orderQty;
        newDB.dich_vu[svIndex] = currentSv;
      }

      const pcIndex = newDB.may_tinh.findIndex(m => m.MaMay === selectedPc.MaMay);
      if (pcIndex !== -1) {
        const currentPc = { ...newDB.may_tinh[pcIndex] };
        currentPc.orders = [...currentPc.orders, { service: selectedService, qty: orderQty, cost: cost, time: new Date().toLocaleTimeString() }];
        newDB.may_tinh[pcIndex] = currentPc;
        setTimeout(() => setSelectedPc(currentPc), 0);
      }
      return newDB;
    });
    setIsOrderModalOpen(false);
    alert(`Đã thêm ${orderQty} ${selectedService.TenDV} vào hóa đơn máy ${selectedPc.MaMay}!`);
  };

  const handleClientSendOrder = (pc, service, qty) => {
    const cost = service.Gia * qty;
    setDb(prev => {
      const newDB = { ...prev };
      newDB.yeu_cau_dich_vu.push({
        Id: `REQ${Date.now()}`, MaMay: pc.MaMay, MaKH: pc.MaKH,
        DichVu: service, SoLuong: qty, TongTien: cost, ThoiGian: new Date().toLocaleTimeString()
      });
      return newDB;
    });
    alert("Đã gửi yêu cầu tới quầy. Vui lòng đợi nhân viên duyệt!");
  };

  const handleApproveRequest = (req) => {
    setDb(prev => {
      const newDB = { ...prev };
      newDB.may_tinh = [...prev.may_tinh];
      newDB.dich_vu = [...prev.dich_vu];
      
      const svIndex = newDB.dich_vu.findIndex(d => d.MaDV === req.DichVu.MaDV);
      if (svIndex !== -1) {
        const currentSv = { ...newDB.dich_vu[svIndex] };
        currentSv.SoLuongNhap -= req.SoLuong;
        currentSv.SoLuongDaBan += req.SoLuong;
        newDB.dich_vu[svIndex] = currentSv;
      }

      const pcIndex = newDB.may_tinh.findIndex(m => m.MaMay === req.MaMay);
      if(pcIndex !== -1 && newDB.may_tinh[pcIndex].TrangThai === 'Đang chơi') {
         const currentPc = { ...newDB.may_tinh[pcIndex] };
         currentPc.orders = [...currentPc.orders, { service: req.DichVu, qty: req.SoLuong, cost: req.TongTien, time: new Date().toLocaleTimeString() }];
         newDB.may_tinh[pcIndex] = currentPc;
         if (selectedPc && selectedPc.MaMay === req.MaMay) setTimeout(() => setSelectedPc(currentPc), 0);
      }
      newDB.yeu_cau_dich_vu = newDB.yeu_cau_dich_vu.filter(r => r.Id !== req.Id);
      return newDB;
    });
    alert(`Đã duyệt món cho ${req.MaMay}. Tiền sẽ được cộng vào hóa đơn cuối.`);
  };

  const handleRejectRequest = (reqId) => {
    setDb(prev => {
      const newDB = { ...prev };
      newDB.yeu_cau_dich_vu = newDB.yeu_cau_dich_vu.filter(r => r.Id !== reqId);
      return newDB;
    });
  };

  // ==========================================
  // XỬ LÝ NGHIỆP VỤ: KHÁCH HÀNG, VIP, NHÂN VIÊN
  // ==========================================
  const handleBuyVIP = (kh) => {
    if (kh.SoDuTaiKhoan < 50000) return alert("Tài khoản không đủ 50.000đ để đăng ký VIP. Vui lòng nạp thêm!"); 
    setVipKh(kh); setIsVipModalOpen(true);
  };

  const confirmBuyVIP = () => {
    if (!vipKh) return;
    setDb(prev => {
      const newDB = { ...prev };
      newDB.khach_hang = [...prev.khach_hang];
      newDB.hoa_don = [...prev.hoa_don];

      const khIndex = newDB.khach_hang.findIndex(k => k.MaKH === vipKh.MaKH);
      if (khIndex !== -1) {
        const currentKh = { ...newDB.khach_hang[khIndex] };
        currentKh.SoDuTaiKhoan -= 50000;
        currentKh.IsVIP = true;
        currentKh.VIPExpiry = new Date(new Date().getTime() + 90 * 24 * 60 * 60 * 1000);
        newDB.khach_hang[khIndex] = currentKh;
        
        newDB.hoa_don.push({
          MaHD: `HD${Date.now()}`, Loai: 'Dịch vụ', MaKH: currentKh.MaKH, MaNV: currentStaff?.MaNV || 'ADMIN',
          MoTa: `Đăng ký gói VIP 3 tháng`, TongTien: 50000, PhuongThuc: 'Tài khoản', ThoiGian: new Date().toLocaleString()
        });
      }
      return newDB;
    });
    setIsVipModalOpen(false);
    alert("Đăng ký VIP thành công!");
  };

  const openTopUpModal = (kh) => { setTopUpKh(kh); setTopUpAmount(''); setIsTopUpModalOpen(true); };
  const confirmTopUp = () => {
    const amount = parseInt(topUpAmount);
    if (!amount || isNaN(amount) || amount <= 0) return alert("Số tiền không hợp lệ!");
    setDb(prev => {
      const newDB = { ...prev };
      const khIndex = newDB.khach_hang.findIndex(k => k.MaKH === topUpKh.MaKH);
      newDB.khach_hang[khIndex].SoDuTaiKhoan += amount;
      newDB.hoa_don.push({
        MaHD: `HD${Date.now()}`, Loai: 'Nạp tiền', MaKH: topUpKh.MaKH, MaNV: currentStaff.MaNV,
        MoTa: `Nạp tiền tại quầy`, TongTien: amount, PhuongThuc: 'Tiền mặt', ThoiGian: new Date().toLocaleString()
      });
      return newDB;
    });
    setIsTopUpModalOpen(false);
    alert(`Đã nạp thành công ${formatMoney(amount)} cho tài khoản ${topUpKh.TenKH}`);
  };

  const handleAddMember = () => {
    if (!newMember.TenKH.trim() || !newMember.SDT.trim()) return alert("Vui lòng nhập đầy đủ Tên và Số điện thoại!");
    setDb(prev => {
      const newDB = { ...prev };
      const nextIdNum = newDB.khach_hang.length + 1;
      const newMaKH = `KH${nextIdNum.toString().padStart(2, '0')}`;
      newDB.khach_hang.push({
        MaKH: newMaKH, MatKhau: newMember.MatKhau || '123456', 
        SDT: newMember.SDT, ThoiGianChoiTichLuy: 0, TenKH: newMember.TenKH, SoDuTaiKhoan: 0.00,
        TongTienChiTieu: 0, DiemTichLuy: 0, IsVIP: false, VIPExpiry: null
      });
      return newDB;
    });
    setIsAddMemberModalOpen(false);
    setNewMember({ TenKH: '', SDT: '', MatKhau: '' }); 
    alert(`Đã thêm hội viên ${newMember.TenKH} thành công!`);
  };

  const handleAddStaff = () => {
    if (!newStaff.TenNV.trim() || !newStaff.SDT.trim()) return alert("Vui lòng nhập đầy đủ Tên và Số điện thoại!");
    setDb(prev => {
      const newDB = { ...prev };
      const nextIdNum = newDB.nhan_vien.length + 1;
      newDB.nhan_vien.push({
        MaNV: `NV${nextIdNum.toString().padStart(2, '0')}`, TenNV: newStaff.TenNV, SDT: newStaff.SDT,
        GioiTinh: newStaff.GioiTinh, NgaySinh: '2000-01-01', CaLam: newStaff.CaLam, TienLuongTichLuy: 0
      });
      return newDB;
    });
    setIsAddStaffModalOpen(false);
    setNewStaff({ TenNV: '', SDT: '', GioiTinh: 'Nam', CaLam: 'Ca Sáng' }); 
    alert(`Đã thêm nhân viên ${newStaff.TenNV} thành công!`);
  };

  const handleAddService = () => {
    if (!newService.TenDV.trim() || !newService.Gia || !newService.SoLuongNhap) {
      return alert("Vui lòng nhập đầy đủ Tên, Giá và Số lượng!");
    }
    setDb(prev => {
      const newDB = { ...prev };
      const nextIdNum = newDB.dich_vu.length + 1;
      newDB.dich_vu.push({
        MaDV: `DV${nextIdNum.toString().padStart(2, '0')}`,
        TenDV: newService.TenDV, LoaiDV: newService.LoaiDV,
        Gia: parseInt(newService.Gia), SoLuongNhap: parseInt(newService.SoLuongNhap), SoLuongDaBan: 0
      });
      return newDB;
    });
    setIsAddServiceModalOpen(false);
    setNewService({ TenDV: '', LoaiDV: 'Đồ ăn', Gia: '', SoLuongNhap: '' }); 
    alert(`Đã thêm dịch vụ ${newService.TenDV} thành công!`);
  };

  const handleDeleteService = (maDV) => {
    if (!window.confirm("Bạn có chắc muốn xóa dịch vụ này khỏi kho?")) return;
    setDb(prev => {
      const newDB = { ...prev };
      newDB.dich_vu = newDB.dich_vu.filter(dv => dv.MaDV !== maDV);
      return newDB;
    });
  };

  const handleHandoverShift = () => {
    if (!nextStaffId) return alert("Vui lòng chọn nhân viên nhận ca tiếp theo!");
    if (nextStaffId === activeShift.maNV) return alert("Không thể giao ca cho chính mình!");
    const endTime = new Date().getTime();
    const workedHours = (endTime - activeShift.startTime) / (1000 * 60 * 60);
    const earned = Math.round(workedHours * 25000); 

    setDb(prev => {
      const newDB = { ...prev };
      const nvIndex = newDB.nhan_vien.findIndex(nv => nv.MaNV === activeShift.maNV);
      if (nvIndex !== -1) newDB.nhan_vien[nvIndex].TienLuongTichLuy += earned;
      return newDB;
    });
    setActiveShift({ maNV: nextStaffId, startTime: new Date().getTime() });
    setIsShiftHandoverModalOpen(false);
    setNextStaffId('');
    alert(`Đã bàn giao ca thành công!\nTiền lương cộng thêm: ${formatMoney(earned)}`);
  };

  // ==========================================
  // GIAO DIỆN ADMIN VIEWS
  // ==========================================
  const DashboardView = () => (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 rounded-2xl">
            <Map className="text-indigo-600" size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Sơ đồ phòng máy</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Quản lý trạng thái và tính tiền theo khu vực</p>
          </div>
        </div>
      </div>

      {db.khu_vuc.map(kv => {
        const pcsInZone = db.may_tinh.filter(m => m.MaKhuVuc === kv.MaKhuVuc);
        if (pcsInZone.length === 0) return null;

        return (
          <div key={kv.MaKhuVuc} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex flex-wrap items-end gap-4 mb-8 pb-4 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-800 tracking-tight">{kv.LoaiKhuVuc}</h3>
              <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-4 py-1.5 rounded-full border border-indigo-100">
                {formatMoney(kv.GiaKhuVuc)} / giờ
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
              {pcsInZone.map(pc => {
                const isPlaying = pc.TrangThai === 'Đang chơi';
                const khach = isPlaying && pc.MaKH !== 'GUEST' ? db.khach_hang.find(k => k.MaKH === pc.MaKH) : null;
                const totalOrders = isPlaying ? pc.orders.reduce((sum, o) => sum + o.cost, 0) : 0;

                return (
                <div key={pc.MaMay} className={`relative p-5 sm:p-6 rounded-3xl border min-w-[145px] ${!isPlaying ? 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md' : 'bg-rose-50/50 border-rose-200 shadow-sm'} flex flex-col items-center transition-all duration-300 hover:-translate-y-1`}>
                  {isPlaying && (
                    <span className="absolute top-4 right-4 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                    </span>
                  )}
                  <Monitor size={48} strokeWidth={1.5} className={!isPlaying ? 'text-slate-400 shrink-0' : 'text-rose-500 shrink-0'} />
                  <h3 className="text-xl font-black mt-4 text-slate-800 tracking-tight whitespace-nowrap">{pc.MaMay}</h3>
                  
                  {isPlaying ? (
                    <div className="w-full flex flex-col items-center mt-4 bg-white py-2.5 rounded-2xl border border-rose-100 shadow-sm px-2 min-w-0">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-rose-400 whitespace-nowrap text-center">Đang phục vụ</span>
                      <div className="w-full min-w-0 flex justify-center items-center gap-1 mt-0.5">
                        <span className="text-sm font-bold text-slate-800 truncate">
                          {khach ? khach.TenKH : 'Khách vãng lai'} 
                        </span>
                        {khach && khach.IsVIP && <Crown size={14} className="text-yellow-500 shrink-0" />}
                      </div>
                      {totalOrders > 0 && <span className="text-xs font-bold text-emerald-600 mt-1 whitespace-nowrap">+ {formatMoney(totalOrders)} DV</span>}
                    </div>
                  ) : (
                    <div className="w-full text-center mt-4 py-2.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-sm font-bold text-emerald-500 whitespace-nowrap">{pc.TrangThai}</span>
                    </div>
                  )}

                  <button 
                    onClick={() => { setSelectedPc(pc); setIsPcModalOpen(true); }}
                    className={`mt-5 w-full py-3 px-2 rounded-2xl font-bold transition-all duration-200 flex items-center justify-center gap-1.5 whitespace-nowrap ${!isPlaying ? 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-600/20 text-white' : 'bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm'}`}
                  >
                    {!isPlaying ? <><Power size={18} className="shrink-0"/> <span className="whitespace-nowrap leading-none mt-0.5">Mở máy</span></> : <><Settings size={18} className="shrink-0"/> <span className="whitespace-nowrap leading-none mt-0.5">Quản lý</span></>}
                  </button>
                </div>
              )})}
            </div>
          </div>
        );
      })}
    </div>
  );

  const CustomersView = () => ( 
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Danh sách Hội viên</h2>
        <button onClick={() => setIsAddMemberModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-2xl font-bold flex items-center gap-2">
          <UserPlus size={18} /> Thêm hội viên
        </button>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 border-b border-slate-200">
              <tr>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Hội viên</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Hạng / Điểm</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Số dư</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Chi tiêu</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider text-right whitespace-nowrap">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.khach_hang.map(kh => {
                const tier = getCustomerTier(kh.TongTienChiTieu);
                return (
                <tr key={kh.MaKH} className="hover:bg-slate-50 transition-colors group">
                  <td className="p-5">
                    <div className="font-bold text-slate-800 flex items-center gap-1">
                      {kh.TenKH} {kh.IsVIP && <Crown size={16} className="text-yellow-500" title="Tài khoản VIP" />}
                    </div>
                    <div className="text-xs text-indigo-600 font-bold mt-0.5">{kh.MaKH} • {kh.SDT}</div>
                  </td>
                  <td className="p-5">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border inline-block whitespace-nowrap ${tier.bg} ${tier.color} ${tier.border}`}>
                      Hạng {tier.name}
                    </span>
                    <div className="text-xs text-slate-500 font-bold mt-1.5 flex items-center gap-1 inline-block whitespace-nowrap">
                      <Award size={14} className="text-emerald-500 inline-block align-middle"/> {kh.DiemTichLuy} điểm
                    </div>
                  </td>
                  <td className="p-5 text-emerald-600 font-black tracking-tight whitespace-nowrap">{formatMoney(kh.SoDuTaiKhoan)}</td>
                  <td className="p-5 text-slate-600 font-medium whitespace-nowrap">{formatMoney(kh.TongTienChiTieu)}</td>
                  <td className="p-5 text-right space-x-2 whitespace-nowrap">
                    {!kh.IsVIP && (
                      <button onClick={() => handleBuyVIP(kh)} className="text-sm bg-yellow-50 border border-yellow-200 text-yellow-700 font-bold px-4 py-2 rounded-xl hover:bg-yellow-400 hover:text-white transition-all whitespace-nowrap inline-block">
                        Mua VIP (50k)
                      </button>
                    )}
                    <button onClick={() => openTopUpModal(kh)} className="text-sm bg-white border border-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl hover:border-indigo-600 hover:text-indigo-600 transition-all whitespace-nowrap inline-block">
                      + Nạp tiền
                    </button>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const RequestsView = () => (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-3">
            Yêu cầu từ Máy trạm {pendingRequestsCount > 0 && <span className="bg-rose-100 text-rose-600 text-sm py-1 px-3 rounded-full font-black inline-block whitespace-nowrap">{pendingRequestsCount} chờ duyệt</span>}
          </h2>
        </div>
      </div>
      {pendingRequestsCount === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-16 text-center shadow-sm flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4"><Check className="text-slate-300" size={32} /></div>
          <h3 className="text-lg font-bold text-slate-700">Hiện không có yêu cầu nào.</h3>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 border-b border-slate-200">
              <tr>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Máy - Khách</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Món yêu cầu</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Tổng tiền</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider text-right whitespace-nowrap">Xử lý</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.yeu_cau_dich_vu.map(req => (
                <tr key={req.Id} className="hover:bg-slate-50 bg-rose-50/20">
                  <td className="p-5">
                    <div className="font-bold text-indigo-600 whitespace-nowrap">{req.MaMay}</div>
                    <div className="text-xs text-slate-500 font-medium whitespace-nowrap">{db.khach_hang.find(k=>k.MaKH===req.MaKH)?.TenKH || 'Khách'}</div>
                  </td>
                  <td className="p-5">
                    <div className="font-bold text-slate-800 whitespace-nowrap">{req.DichVu.TenDV}</div>
                    <div className="text-xs text-slate-500 whitespace-nowrap">SL: <span className="font-bold">{req.SoLuong}</span></div>
                  </td>
                  <td className="p-5 text-rose-600 font-black whitespace-nowrap">{formatMoney(req.TongTien)}</td>
                  <td className="p-5 text-right whitespace-nowrap">
                    <button onClick={() => handleRejectRequest(req.Id)} className="bg-white border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200 px-3 py-2 rounded-xl transition-all shadow-sm mr-2 inline-flex items-center gap-1 whitespace-nowrap"><X size={16}/> Hủy</button>
                    <button onClick={() => handleApproveRequest(req)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-bold shadow-md inline-flex items-center gap-1 whitespace-nowrap"><Check size={16}/> Duyệt đơn</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const StaffView = () => ( 
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Quản lý Nhân viên</h2>
        <button onClick={() => setIsAddStaffModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-600/20 text-white px-5 py-2.5 rounded-2xl font-bold flex items-center gap-2 transition-all">
          <Plus size={18} /> Thêm nhân viên
        </button>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 border-b border-slate-200">
              <tr>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Mã NV</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Tên Nhân Viên</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Số điện thoại</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Ca làm</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider text-right whitespace-nowrap">Lương tích lũy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.nhan_vien.map(nv => (
                <tr key={nv.MaNV} className="hover:bg-slate-50 transition-colors group">
                  <td className="p-5 font-bold text-indigo-600 whitespace-nowrap">{nv.MaNV}</td>
                  <td className="p-5 text-slate-800 font-semibold whitespace-nowrap">
                    {nv.TenNV} 
                    {activeShift.maNV === nv.MaNV && <span className="ml-2 text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold inline-block whitespace-nowrap align-middle">Đang trực</span>}
                  </td>
                  <td className="p-5 text-slate-500 font-medium whitespace-nowrap">{nv.SDT}</td>
                  <td className="p-5 whitespace-nowrap">
                    <span className={`inline-block whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-bold tracking-tight ${nv.CaLam === 'Ca Sáng' ? 'bg-amber-50 text-amber-600' : nv.CaLam === 'Ca Chiều' ? 'bg-orange-50 text-orange-600' : 'bg-indigo-50 text-indigo-600'}`}>
                      {nv.CaLam}
                    </span>
                  </td>
                  <td className="p-5 text-right font-black text-emerald-600 tracking-tight whitespace-nowrap">
                    {formatMoney(nv.TienLuongTichLuy || 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const ServicesView = () => (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Quản lý Kho Dịch vụ</h2>
        <button onClick={() => setIsAddServiceModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-600/20 text-white px-5 py-2.5 rounded-2xl font-bold flex items-center gap-2 transition-all">
          <Plus size={18} /> Thêm dịch vụ
        </button>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 border-b border-slate-200">
              <tr>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Mã DV</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Tên Dịch vụ</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Phân loại</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Giá bán</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Tồn kho</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider text-right whitespace-nowrap">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.dich_vu.map(dv => (
                <tr key={dv.MaDV} className="hover:bg-slate-50 transition-colors group">
                  <td className="p-5 font-bold text-indigo-600 whitespace-nowrap">{dv.MaDV}</td>
                  <td className="p-5 text-slate-800 font-semibold whitespace-nowrap">{dv.TenDV}</td>
                  <td className="p-5 whitespace-nowrap">
                    <span className={`inline-block whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-bold tracking-tight ${dv.LoaiDV === 'Đồ ăn' ? 'bg-amber-50 text-amber-600' : dv.LoaiDV === 'Nước uống' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                      {dv.LoaiDV}
                    </span>
                  </td>
                  <td className="p-5 text-emerald-600 font-black tracking-tight whitespace-nowrap">{formatMoney(dv.Gia)}</td>
                  <td className="p-5 text-slate-600 font-medium whitespace-nowrap">{dv.SoLuongNhap}</td>
                  <td className="p-5 text-right whitespace-nowrap">
                    <button onClick={() => handleDeleteService(dv.MaDV)} className="text-sm bg-rose-50 border border-rose-200 text-rose-600 font-bold px-4 py-2 rounded-xl hover:bg-rose-600 hover:text-white transition-all whitespace-nowrap inline-block">
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const InvoicesView = () => (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Lịch sử Giao dịch</h2>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 border-b border-slate-200">
              <tr>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Mã HĐ</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Khách hàng</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider whitespace-nowrap">Nội dung</th>
                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-wider text-right whitespace-nowrap">Tổng tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.hoa_don.slice().reverse().map(hd => (
                <tr key={hd.MaHD} className="hover:bg-slate-50 transition-colors">
                  <td className="p-5 text-slate-400 font-medium text-sm whitespace-nowrap">{hd.MaHD}</td>
                  <td className="p-5 text-slate-800 font-bold whitespace-nowrap">{db.khach_hang.find(k=>k.MaKH === hd.MaKH)?.TenKH || hd.MaKH}</td>
                  <td className="p-5 text-slate-600 font-medium min-w-[200px]">{hd.MoTa}</td>
                  <td className={`p-5 font-black tracking-tight text-right whitespace-nowrap ${hd.Loai === 'Nạp tiền' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {hd.Loai === 'Nạp tiền' ? '+' : '-'}{formatMoney(hd.TongTien)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ==========================================
  // GIAO DIỆN CLIENT (KHÁCH HÀNG TẠI MÁY TRẠM)
  // Giao diện Dark Glassmorphism Cao cấp
  // ==========================================
  const ClientOverlayView = () => {
    const clientPc = db.may_tinh.find(m => m.MaMay === 'MAY02' && m.TrangThai === 'Đang chơi');
    const clientKh = clientPc && clientPc.MaKH !== 'GUEST' ? db.khach_hang.find(k => k.MaKH === clientPc.MaKH) : null;
    
    const [clientActiveTab, setClientActiveTab] = useState('store'); // 'store', 'cart'
    const [clientQty, setClientQty] = useState(1);
    const [clientSelectedSrv, setClientSelectedSrv] = useState(null);

    if (!clientPc) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center bg-slate-900 text-white p-10 animate-in fade-in zoom-in duration-500">
          <MonitorPlay size={64} className="text-slate-600 mb-6" />
          <h1 className="text-3xl font-black mb-2 tracking-widest text-slate-400">MÁY TRẠM ĐANG KHÓA</h1>
          <p className="text-slate-500">Vui lòng dùng tài khoản Admin mở máy MAY02 để trải nghiệm tính năng này.</p>
        </div>
      );
    }

    const khuVucInfo = db.khu_vuc.find(k => k.MaKhuVuc === clientPc.MaKhuVuc);
    const zonePrice = khuVucInfo.GiaKhuVuc;
    
    // Tính toán thời gian
    const playedHours = (new Date().getTime() - clientPc.sessionStart) / 3600000;
    const currentServiceCost = clientPc.orders.reduce((sum, o) => sum + o.cost, 0);
    // Thời gian còn lại = (Số dư - Tiền đồ ăn đã gọi chưa thanh toán) / Giá khu vực
    const remainingBalance = clientKh ? (clientKh.SoDuTaiKhoan - currentServiceCost) : 0;
    const remainingHours = clientKh ? Math.max(0, remainingBalance / zonePrice) : 0;
    
    // Lấy thông tin Hạng
    const tier = clientKh ? getCustomerTier(clientKh.TongTienChiTieu) : null;

    // Lấy danh sách đồ ăn đang chờ duyệt
    const pendingOrders = db.yeu_cau_dich_vu.filter(r => r.MaMay === clientPc.MaMay);

    return (
      <div className="flex-1 bg-[url('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center relative animate-in fade-in duration-500 flex items-center justify-center p-4 md:p-10">
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"></div>
        
        {/* Main Glass Panel */}
        <div className="w-full max-w-6xl h-full max-h-[85vh] bg-white/10 border border-white/20 rounded-[3rem] shadow-2xl flex flex-col md:flex-row overflow-hidden backdrop-blur-xl relative z-10">
          
          {/* CỘT TRÁI: THÔNG TIN CÁ NHÂN & THỜI GIAN */}
          <div className="w-full md:w-80 bg-black/40 border-r border-white/10 p-8 flex flex-col">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-12 h-12 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center font-black text-white shadow-lg">CN</div>
              <div>
                <h2 className="text-xl font-black text-white tracking-widest uppercase">NEXUS</h2>
                <p className="text-[10px] text-indigo-400 font-bold tracking-widest">Client Portal</p>
              </div>
            </div>

            <div className="flex flex-col items-center text-center mb-8">
              <div className="w-24 h-24 rounded-full bg-slate-800 border-4 border-white/10 mb-4 flex items-center justify-center shadow-2xl">
                <Users size={40} className="text-white/50" />
              </div>
              <h3 className="text-2xl font-black text-white flex items-center gap-2">
                {clientKh ? clientKh.TenKH : 'Khách vãng lai'}
                {clientKh && clientKh.IsVIP && <Crown size={20} className="text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]" title="VIP Member" />}
              </h3>
              {clientKh && (
                <div className="flex items-center justify-center gap-2 mt-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${tier.bg} ${tier.color} border-transparent bg-opacity-80`}>
                    Hạng {tier.name}
                  </span>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/20 px-3 py-1 rounded-full flex items-center gap-1">
                    <Award size={14}/> {clientKh.DiemTichLuy} điểm
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-4 flex-1">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Tài khoản chính</p>
                <p className="text-3xl font-black text-emerald-400 tracking-tight">
                  {clientKh ? formatMoney(clientKh.SoDuTaiKhoan) : 'Khách lẻ'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Đã chơi</p>
                  <p className="text-xl font-bold text-white">{(Math.floor(playedHours * 60))} <span className="text-sm font-medium text-slate-400">phút</span></p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Còn lại</p>
                  <p className="text-xl font-bold text-indigo-400">{clientKh ? Math.floor(remainingHours * 60) : '---'} <span className="text-sm font-medium text-indigo-400/50">phút</span></p>
                </div>
              </div>

              <div className="bg-indigo-600/20 border border-indigo-500/30 rounded-2xl p-4 flex justify-between items-center">
                <div>
                  <p className="text-xs text-indigo-300 font-bold uppercase tracking-wider">Vị trí máy</p>
                  <p className="font-bold text-white">{clientPc.MaMay} <span className="text-indigo-400 text-sm font-normal">({khuVucInfo.LoaiKhuVuc})</span></p>
                </div>
                <MonitorPlay size={24} className="text-indigo-400" />
              </div>
            </div>

            <button className="w-full bg-rose-600/20 hover:bg-rose-600/40 border border-rose-500/50 text-rose-400 font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 mt-4">
              <Power size={18} /> Gửi yêu cầu tắt máy
            </button>
          </div>

          {/* CỘT PHẢI: DỊCH VỤ & GIỎ HÀNG */}
          <div className="flex-1 bg-black/20 flex flex-col overflow-hidden relative">
            
            {/* Nav Tabs */}
            <div className="flex border-b border-white/10 bg-black/20 shrink-0">
              <button onClick={() => setClientActiveTab('store')} className={`flex-1 py-5 font-bold text-sm tracking-wider uppercase transition-all flex items-center justify-center gap-2 ${clientActiveTab === 'store' ? 'text-white border-b-2 border-indigo-500 bg-white/5' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
                <ShoppingBag size={18} /> Cửa hàng Dịch vụ
              </button>
              <button onClick={() => setClientActiveTab('cart')} className={`flex-1 py-5 font-bold text-sm tracking-wider uppercase transition-all flex items-center justify-center gap-2 relative ${clientActiveTab === 'cart' ? 'text-white border-b-2 border-indigo-500 bg-white/5' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
                <History size={18} /> Lịch sử gọi món
                {pendingOrders.length > 0 && <span className="absolute top-3 right-[25%] w-2 h-2 bg-rose-500 rounded-full animate-ping"></span>}
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8">
              {clientActiveTab === 'store' ? (
                <div className="animate-in fade-in zoom-in-95 duration-300">
                  <h3 className="text-white font-bold mb-6 text-lg">Menu Khuyên dùng</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                    {db.dich_vu.map(dv => (
                      <div key={dv.MaDV} onClick={() => {setClientSelectedSrv(dv); setClientQty(1);}} className={`bg-white/5 border hover:bg-white/10 hover:border-indigo-500/50 rounded-2xl p-5 cursor-pointer transition-all flex flex-col h-full ${clientSelectedSrv?.MaDV === dv.MaDV ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'border-white/10'}`}>
                        <div className="w-12 h-12 bg-black/30 rounded-xl flex items-center justify-center mb-4">
                          <Coffee size={24} className={dv.LoaiDV === 'Đồ ăn' ? 'text-amber-400' : dv.LoaiDV === 'Nước uống' ? 'text-blue-400' : 'text-purple-400'} />
                        </div>
                        <h4 className="font-bold text-white mb-1 flex-1">{dv.TenDV}</h4>
                        <p className="text-emerald-400 font-black tracking-tight mt-auto">{formatMoney(dv.Gia)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="animate-in fade-in zoom-in-95 duration-300 space-y-8">
                  {/* Đã phục vụ */}
                  <div>
                    <h3 className="text-white font-bold mb-4 text-lg flex items-center gap-2"><Check className="text-emerald-400"/> Đã phục vụ (Ghi vào hóa đơn)</h3>
                    {clientPc.orders.length === 0 ? (
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center text-slate-400 font-medium">Chưa có dịch vụ nào.</div>
                    ) : (
                      <div className="space-y-3">
                        {clientPc.orders.map((o, idx) => (
                          <div key={idx} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex justify-between items-center">
                            <div>
                              <p className="font-bold text-white">{o.service.TenDV} <span className="text-slate-400 text-sm ml-2">x{o.qty}</span></p>
                              <p className="text-xs text-slate-500 mt-1">{o.time}</p>
                            </div>
                            <p className="text-emerald-400 font-black">{formatMoney(o.cost)}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Đang chờ duyệt */}
                  <div>
                    <h3 className="text-white font-bold mb-4 text-lg flex items-center gap-2"><Clock className="text-amber-400"/> Đang chuẩn bị (Chờ quầy duyệt)</h3>
                    {pendingOrders.length === 0 ? (
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center text-slate-400 font-medium">Không có yêu cầu nào đang chờ.</div>
                    ) : (
                      <div className="space-y-3">
                        {pendingOrders.map(req => (
                          <div key={req.Id} className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-2xl flex justify-between items-center">
                            <div>
                              <p className="font-bold text-amber-100">{req.DichVu.TenDV} <span className="text-amber-400/50 text-sm ml-2">x{req.SoLuong}</span></p>
                              <p className="text-xs text-amber-400/50 mt-1">Đang chờ nhân viên mang ra...</p>
                            </div>
                            <p className="text-amber-400 font-black">{formatMoney(req.TongTien)}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Order Action Bar (Floats at bottom if Store is active) */}
            {clientActiveTab === 'store' && clientSelectedSrv && (
              <div className="bg-black/60 backdrop-blur-xl border-t border-white/10 p-6 shrink-0 flex items-center gap-6 animate-in slide-in-from-bottom-8 duration-300">
                <div className="flex-1">
                  <p className="text-sm text-slate-400 font-bold mb-1">Đang chọn</p>
                  <p className="text-xl font-bold text-white truncate">{clientSelectedSrv.TenDV}</p>
                </div>
                
                <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/10">
                  <button onClick={() => setClientQty(Math.max(1, clientQty - 1))} className="w-10 h-10 rounded-xl bg-white/10 text-white font-bold hover:bg-white/20">-</button>
                  <span className="w-8 text-center font-black text-white text-lg">{clientQty}</span>
                  <button onClick={() => setClientQty(clientQty + 1)} className="w-10 h-10 rounded-xl bg-white/10 text-white font-bold hover:bg-white/20">+</button>
                </div>

                <div className="text-right w-32">
                  <p className="text-sm text-slate-400 font-bold mb-1">Tổng cộng</p>
                  <p className="text-xl font-black text-emerald-400">{formatMoney(clientSelectedSrv.Gia * clientQty)}</p>
                </div>

                <button 
                  onClick={() => { handleClientSendOrder(clientPc, clientSelectedSrv, clientQty); setClientSelectedSrv(null); setClientActiveTab('cart'); }}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black tracking-widest uppercase shadow-[0_0_20px_rgba(79,70,229,0.4)] transition-all"
                >
                  Xác nhận gọi
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    );
  };

  // ==========================================
  // RENDER MAIN STRUCTURE
  // ==========================================
  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900 overflow-hidden relative">
      
      <div className="absolute bottom-6 right-6 z-50">
        <button onClick={() => setAppMode(appMode === 'admin' ? 'client' : 'admin')} className={`px-6 py-3 rounded-full font-black shadow-2xl flex items-center gap-3 transition-transform hover:scale-105 ${appMode === 'admin' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900 border border-slate-200'}`}>
          {appMode === 'admin' ? <Gamepad2 size={20} /> : <Settings size={20} />}
          {appMode === 'admin' ? 'Đóng vai Khách Hàng (MAY02)' : 'Quay lại Admin Dashboard'}
        </button>
      </div>

      {appMode === 'admin' ? (
        <>
          <aside className="w-72 bg-white border-r border-slate-200 flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10 shrink-0">
            <div className="p-6 pt-8">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg text-white"><Activity strokeWidth={2.5} size={24} /></div>
                <div><h1 className="text-xl font-black text-slate-900 tracking-tight">CYBER NEXUS</h1><p className="text-[10px] text-indigo-600 uppercase font-bold">Manager Pro</p></div>
              </div>
            </div>
            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
              <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl font-semibold ${activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500'}`}><Map size={20} /> Tổng quan</button>
              <button onClick={() => setActiveTab('requests')} className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl font-semibold ${activeTab === 'requests' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500'}`}>
                <div className="flex items-center gap-3.5"><Bell size={20} /> Yêu cầu & Gọi đồ</div>
                {pendingRequestsCount > 0 && <span className="bg-rose-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">{pendingRequestsCount}</span>}
              </button>
              <button onClick={() => setActiveTab('customers')} className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl font-semibold ${activeTab === 'customers' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500'}`}><Users size={20} /> Hội viên & VIP</button>
              <button onClick={() => setActiveTab('staff')} className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl font-semibold ${activeTab === 'staff' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500'}`}><Briefcase size={20} /> Nhân viên</button>
              <button onClick={() => setActiveTab('services')} className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl font-semibold ${activeTab === 'services' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500'}`}><Coffee size={20} /> Kho Dịch vụ</button>
              <button onClick={() => setActiveTab('invoices')} className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl font-semibold ${activeTab === 'invoices' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500'}`}><FileText size={20} /> Giao dịch</button>
            </nav>
            <div className="p-6 border-t border-slate-100 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center font-bold text-indigo-600">{currentStaff?.TenNV.charAt(0)}</div>
                  <div><p className="font-bold text-sm text-slate-800">{currentStaff?.TenNV}</p><p className="text-xs text-slate-500 font-medium whitespace-nowrap">Đang trực</p></div>
                </div>
                <button onClick={() => setIsShiftHandoverModalOpen(true)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors tooltip" title="Giao ca"><Clock size={18} strokeWidth={2.5} /></button>
              </div>
            </div>
          </aside>

          <main className="flex-1 overflow-y-auto p-6 md:p-10">
            <div className="max-w-7xl mx-auto pb-20">
              {activeTab === 'dashboard' && <DashboardView />}
              {activeTab === 'requests' && <RequestsView />}
              {activeTab === 'customers' && <CustomersView />}
              {activeTab === 'staff' && <StaffView />}
              {activeTab === 'services' && <ServicesView />}
              {activeTab === 'invoices' && <InvoicesView />}
            </div>
          </main>
        </>
      ) : (
        <ClientOverlayView />
      )}

      {/* ========================================== */}
      {/* MODALS CỐT LÕI */}
      {/* ========================================== */}

      {/* 1. Modal Quản lý máy (Nâng cấp) */}
      {isPcModalOpen && selectedPc && appMode === 'admin' && (() => {
        const zoneInfo = db.khu_vuc.find(k => k.MaKhuVuc === selectedPc.MaKhuVuc);
        const isPlaying = selectedPc.TrangThai === 'Đang chơi';
        const khach = isPlaying && selectedPc.MaKH !== 'GUEST' ? db.khach_hang.find(k => k.MaKH === selectedPc.MaKH) : null;
        const currentTotalService = isPlaying ? selectedPc.orders.reduce((sum, o) => sum + o.cost, 0) : 0;

        return (
          <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden transform transition-all">
              <div className="bg-slate-50 p-6 md:p-8 border-b border-slate-100 flex justify-between items-start">
                <div>
                  <h3 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2"><Monitor className="text-indigo-600" size={32} /> {selectedPc.MaMay}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 bg-white px-2 py-1 rounded-md border border-slate-200">{zoneInfo?.LoaiKhuVuc}</span>
                    <span className="text-sm font-bold text-indigo-600">{formatMoney(zoneInfo?.GiaKhuVuc)}/h</span>
                  </div>
                </div>
                <button onClick={() => setIsPcModalOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-500 hover:bg-slate-100">&times;</button>
              </div>
              
              <div className="p-6 md:p-8">
                {!isPlaying ? (
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Chọn khách hàng mở máy</label>
                      <select className="w-full bg-white border-2 border-slate-200 rounded-2xl p-4 text-slate-800 font-semibold outline-none" value={selectedKh} onChange={e => setSelectedKh(e.target.value)}>
                        <option value="">-- Khách vãng lai (Tiền mặt) --</option>
                        {db.khach_hang.map(k => {
                          const isBusy = db.may_tinh.some(m => m.MaKH === k.MaKH && m.TrangThai === 'Đang chơi');
                          return <option key={k.MaKH} value={k.MaKH} disabled={isBusy}>{k.TenKH} (Dư: {formatMoney(k.SoDuTaiKhoan)}) {isBusy ? '- Đang chơi' : ''}</option>
                        })}
                      </select>
                    </div>
                    <button onClick={() => handleStartSession(selectedPc.MaMay, selectedKh)} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg whitespace-nowrap">Bắt đầu Phiên chơi</button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-white border-2 border-indigo-50 rounded-2xl p-5 text-center shadow-sm">
                      <p className="text-slate-500 font-medium text-sm whitespace-nowrap">Khách hàng đang dùng</p>
                      <p className="text-2xl font-black text-indigo-600 mt-1 flex items-center justify-center gap-2 whitespace-nowrap">
                        {khach ? khach.TenKH : 'Khách vãng lai'}
                        {khach && khach.IsVIP && <Crown size={20} className="text-yellow-500" />}
                      </p>
                      {khach && <p className="text-xs text-slate-400 mt-1">Hạng {getCustomerTier(khach.TongTienChiTieu).name} • {khach.DiemTichLuy} Điểm</p>}
                      <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 text-sm">
                        <div>
                           <p className="text-slate-400 font-medium whitespace-nowrap">Thời gian chơi</p>
                           <p className="font-bold text-slate-800">{((new Date().getTime() - selectedPc.sessionStart)/3600000).toFixed(1)} giờ</p>
                        </div>
                        <div>
                           <p className="text-slate-400 font-medium whitespace-nowrap">Dịch vụ đang gọi</p>
                           <p className="font-bold text-emerald-600">{formatMoney(currentTotalService)}</p>
                        </div>
                      </div>
                    </div>

                    {/* HIỂN THỊ DANH SÁCH DỊCH VỤ TRONG PHIÊN & NÚT HỦY DỊCH VỤ */}
                    {selectedPc.orders && selectedPc.orders.length > 0 && (
                      <div className="mt-2 text-left w-full max-h-32 overflow-y-auto custom-scrollbar border border-slate-200 rounded-xl p-2 bg-slate-50/50">
                        <p className="text-[10px] font-bold text-slate-500 mb-1 ml-1 uppercase">Chi tiết dịch vụ:</p>
                        {selectedPc.orders.map((o, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-white p-2 rounded-lg mb-1 shadow-sm border border-slate-100">
                            <div className="text-sm">
                              <span className="font-bold text-slate-700">{o.service.TenDV}</span> <span className="text-xs text-slate-500 font-medium ml-1">x{o.qty}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-emerald-600 text-xs">{formatMoney(o.cost)}</span>
                              <button onClick={() => handleCancelOrder(selectedPc.MaMay, idx)} className="text-rose-500 hover:bg-rose-100 p-1.5 rounded-md transition-colors" title="Hủy món & Hoàn kho"><X size={14}/></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <button onClick={() => { setIsPcModalOpen(false); setIsOrderModalOpen(true); }} className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 py-3 rounded-xl font-bold flex items-center justify-center gap-2 whitespace-nowrap"><ShoppingCart size={18} /> Thêm D.vụ</button>
                      <button onClick={() => setIsChangePcModalOpen(true)} className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 py-3 rounded-xl font-bold flex items-center justify-center gap-2 whitespace-nowrap"><ArrowRightLeft size={18} /> Đổi máy</button>
                    </div>
                    <button onClick={() => initiateCheckout(selectedPc)} className="w-full bg-rose-600 hover:bg-rose-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg mt-2 whitespace-nowrap"><Receipt size={20} /> Thanh toán & Tắt máy</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* 2. Modal Thanh Toán (Checkout) - RẤT QUAN TRỌNG */}
      {isCheckoutModalOpen && checkoutData && appMode === 'admin' && (() => {
        const { pc, khach, khuVuc, playtimeHours, playtimeCost, servicesCost, totalCost } = checkoutData;
        const maxPointsToUse = khach ? Math.min(khach.DiemTichLuy, Math.floor(totalCost / 1000)) : 0;
        const discountAmount = usePoints * 1000;
        const finalToPay = totalCost - discountAmount;
        const earningTier = khach ? getCustomerTier(khach.TongTienChiTieu) : null;
        const estimatedEarnedPoints = khach ? Math.floor(finalToPay / earningTier.pointRate) : 0;

        return (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center z-[60] p-4 animate-in fade-in zoom-in duration-200">
            <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              {/* Header */}
              <div className="bg-slate-800 text-white p-6 text-center relative shrink-0">
                <Receipt className="mx-auto text-slate-400 mb-2" size={32}/>
                <h3 className="text-xl font-black tracking-widest uppercase">Hóa Đơn Dịch Vụ</h3>
                <p className="text-slate-400 text-sm mt-1">{new Date().toLocaleString()}</p>
              </div>

              {/* Body Hóa Đơn (Scrollable) */}
              <div className="p-6 md:p-8 overflow-y-auto bg-slate-50/50 flex-1 space-y-6 custom-scrollbar">
                
                {/* HIỂN THỊ RÕ RÀNG THÔNG TIN HÓA ĐƠN NHƯ YÊU CẦU */}
                <div className="flex justify-between items-center text-sm border-b border-slate-200 pb-4 border-dashed">
                   <div>
                      <p className="text-slate-500">Mã máy: <span className="font-bold text-slate-800">{pc.MaMay}</span></p>
                      <p className="text-slate-500">Khách hàng: <span className="font-bold text-indigo-600">{khach ? khach.TenKH : 'Khách vãng lai'}</span></p>
                   </div>
                   <div className="text-right">
                      <p className="text-slate-500">Nhân viên: <span className="font-bold text-slate-800">{currentStaff.TenNV}</span></p>
                      <p className="text-slate-500">Khu vực: <span className="font-bold text-slate-800">{khuVuc.LoaiKhuVuc}</span></p>
                   </div>
                </div>

                <div className="py-2 text-xs text-slate-500 border-b border-slate-200 border-dashed space-y-1">
                    <p>Bắt đầu: <span className="font-semibold text-slate-700">{checkoutData.startTime.toLocaleString()}</span></p>
                    <p>Kết thúc: <span className="font-semibold text-slate-700">{checkoutData.endTime.toLocaleString()}</span></p>
                    <p>Tổng thời gian: <span className="font-semibold text-slate-700">{playtimeHours.toFixed(2)} giờ</span></p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Danh sách chi tiết</h4>
                  {/* Dòng tiền giờ */}
                  <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                    <div>
                      <p className="font-bold text-slate-700">Tiền giờ máy</p>
                      <p className="text-xs text-slate-500">{playtimeHours.toFixed(1)} giờ x {formatMoney(khuVuc.GiaKhuVuc)}/h</p>
                    </div>
                    <div className="font-black text-slate-800">{formatMoney(playtimeCost)}</div>
                  </div>
                  {/* Các dòng dịch vụ */}
                  {pc.orders.map((o, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                      <div>
                        <p className="font-bold text-slate-700">{o.service.TenDV}</p>
                        <p className="text-xs text-slate-500">Số lượng: {o.qty} x {formatMoney(o.service.Gia)}</p>
                      </div>
                      <div className="font-black text-slate-800">{formatMoney(o.cost)}</div>
                    </div>
                  ))}
                </div>

                {khach && (
                  <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-indigo-800 flex items-center gap-1"><Award size={16}/> Sử dụng điểm (1đ = 1.000đ)</span>
                      <span className="text-xs font-bold bg-indigo-200 text-indigo-800 px-2 py-1 rounded">Đang có: {khach.DiemTichLuy} đ</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <input type="range" min="0" max={maxPointsToUse} value={usePoints} onChange={(e) => setUsePoints(Number(e.target.value))} className="flex-1 accent-indigo-600"/>
                      <span className="font-black text-indigo-600 w-16 text-right whitespace-nowrap">-{usePoints}đ</span>
                    </div>
                  </div>
                )}

                <div className="border-t-2 border-slate-800 pt-4 space-y-2">
                  <div className="flex justify-between text-slate-500 font-bold">
                    <span>Tổng cộng:</span><span>{formatMoney(totalCost)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-bold">
                      <span>Giảm trừ điểm:</span><span>-{formatMoney(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-2xl font-black text-rose-600 pt-2">
                    <span className="whitespace-nowrap">CẦN THANH TOÁN:</span><span>{formatMoney(finalToPay)}</span>
                  </div>
                  {khach && (
                    <p className="text-center text-xs text-emerald-600 font-bold mt-2 bg-emerald-50 py-1.5 rounded-lg border border-emerald-100">
                      Tích lũy thêm +{estimatedEarnedPoints} điểm sau khi thanh toán hóa đơn này
                    </p>
                  )}
                </div>

                <div>
                   <label className="block text-sm font-bold text-slate-700 mb-2">Phương thức thanh toán</label>
                   <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => setPaymentMethod('TIEN_MAT')} className={`py-3 rounded-xl font-bold border-2 transition-all ${paymentMethod === 'TIEN_MAT' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'}`}>Tiền mặt</button>
                      <button onClick={() => setPaymentMethod('TAI_KHOAN')} disabled={!khach} className={`py-3 rounded-xl font-bold border-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${paymentMethod === 'TAI_KHOAN' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'}`}>
                        Trừ Tài khoản {khach && <span className="block text-xs font-medium whitespace-nowrap">Dư: {formatMoney(khach.SoDuTaiKhoan)}</span>}
                      </button>
                   </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="p-4 bg-white border-t border-slate-200 flex gap-3 shrink-0">
                 <button onClick={() => setIsCheckoutModalOpen(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-4 rounded-xl transition-all whitespace-nowrap">Quay lại</button>
                 <button onClick={confirmCheckout} className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 whitespace-nowrap"><Check size={20}/> Thanh toán & In</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 3. Modal Đổi máy */}
      {isChangePcModalOpen && selectedPc && (
         <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center z-[70] p-4">
            <div className="bg-white p-6 rounded-2xl w-full max-w-sm shadow-2xl">
               <h3 className="text-xl font-black text-slate-800 mb-4 whitespace-nowrap">Đổi máy cho {selectedPc.MaMay}</h3>
               <select value={targetPcId} onChange={e => setTargetPcId(e.target.value)} className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl font-bold outline-none mb-4">
                  <option value="">-- Chọn máy rảnh --</option>
                  {db.may_tinh.filter(m => m.TrangThai === 'Đang rảnh').map(m => (
                     <option key={m.MaMay} value={m.MaMay}>{m.MaMay} ({db.khu_vuc.find(k=>k.MaKhuVuc===m.MaKhuVuc)?.LoaiKhuVuc})</option>
                  ))}
               </select>
               <div className="flex gap-2">
                 <button onClick={() => setIsChangePcModalOpen(false)} className="flex-1 bg-slate-100 font-bold py-3 rounded-xl">Hủy</button>
                 <button onClick={handleChangePc} className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl">Xác nhận đổi</button>
               </div>
            </div>
         </div>
      )}

      {/* MODAL GỌI MÓN */}
      {isOrderModalOpen && selectedPc && appMode === 'admin' && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-50 p-6 md:p-8 border-b border-slate-100">
              <h3 className="text-2xl font-black text-slate-800 tracking-tight whitespace-nowrap">Gọi Menu (Admin)</h3>
              <p className="text-sm text-slate-500 mt-1">Dịch vụ sẽ cộng vào hóa đơn của máy {selectedPc.MaMay}</p>
            </div>
            
            <div className="p-6 md:p-8 space-y-6">
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {db.dich_vu.map(dv => (
                  <div key={dv.MaDV} onClick={() => setSelectedService(dv)} className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex justify-between items-center ${selectedService?.MaDV === dv.MaDV ? 'bg-indigo-50 border-indigo-600' : 'bg-white border-slate-100 hover:border-slate-300 shadow-sm'}`}>
                    <div>
                      <div className={`font-bold whitespace-nowrap ${selectedService?.MaDV === dv.MaDV ? 'text-indigo-700' : 'text-slate-800'}`}>{dv.TenDV}</div>
                    </div>
                    <div className="text-emerald-600 font-black tracking-tight whitespace-nowrap">{formatMoney(dv.Gia)}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                <input type="number" min="1" value={orderQty} onChange={e => setOrderQty(parseInt(e.target.value) || 1)} className="w-24 bg-white border border-slate-200 rounded-xl p-3 text-slate-800 text-center font-black outline-none shadow-sm"/>
              </div>
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button onClick={() => setIsOrderModalOpen(false)} className="flex-1 bg-white border border-slate-200 text-slate-600 py-4 rounded-2xl font-bold shadow-sm whitespace-nowrap">Hủy</button>
                <button onClick={handleOrderService} disabled={!selectedService} className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-600/20 whitespace-nowrap">Thêm vào Hóa đơn</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL MUA VIP */}
      {isVipModalOpen && vipKh && appMode === 'admin' && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-md flex items-center justify-center z-[80] p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-50 p-6 md:p-8 border-b border-slate-100">
              <h3 className="text-2xl font-black text-slate-800 tracking-tight whitespace-nowrap">Nâng cấp VIP</h3>
              <p className="text-sm font-medium text-slate-500 mt-1">Khách hàng: <span className="text-indigo-600 font-bold whitespace-nowrap">{vipKh.TenKH}</span></p>
            </div>

            <div className="p-6 md:p-8 space-y-5">
              <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 text-center shadow-sm">
                <Crown size={40} className="mx-auto text-yellow-500 mb-3" />
                <p className="text-sm text-indigo-800 font-bold mb-1">Gói Hội Viên VIP</p>
                <p className="text-slate-500 text-xs font-medium">Hạn sử dụng: 3 tháng</p>
                <p className="text-3xl font-black text-indigo-600 tracking-tight mt-3">50.000 đ</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-sm">
                 <div className="flex justify-between mb-2">
                    <span className="text-slate-500 font-medium">Số dư hiện tại:</span>
                    <span className="font-bold text-slate-800">{formatMoney(vipKh.SoDuTaiKhoan)}</span>
                 </div>
                 <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Sau khi trừ:</span>
                    <span className="font-black text-emerald-600">{formatMoney(vipKh.SoDuTaiKhoan - 50000)}</span>
                 </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button onClick={() => setIsVipModalOpen(false)} className="flex-1 bg-white border border-slate-200 text-slate-600 py-4 rounded-2xl font-bold shadow-sm whitespace-nowrap">Hủy</button>
                <button onClick={confirmBuyVIP} className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-600/20 transition-all whitespace-nowrap">Xác nhận Nâng cấp</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CÁC MODALS KHÁC (NẠP TIỀN, THÊM KH, NV, CA) ĐÃ CÓ VÀ ĐƯỢC GIỮ NGUYÊN... */}
      {isTopUpModalOpen && topUpKh && appMode === 'admin' && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-50 p-6 md:p-8 border-b border-slate-100">
              <h3 className="text-2xl font-black text-slate-800 tracking-tight whitespace-nowrap">Nạp tiền Hội viên</h3>
              <p className="text-sm font-medium text-slate-500 mt-1">Khách hàng: <span className="text-indigo-600 font-bold whitespace-nowrap">{topUpKh.TenKH}</span></p>
            </div>
            
            <div className="p-6 md:p-8 space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-3">Nhập số tiền nạp (VNĐ)</label>
                <input 
                  type="number" min="0" step="1000" value={topUpAmount} onChange={e => setTopUpAmount(e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 font-black text-xl outline-none shadow-sm focus:border-indigo-600 focus:ring-0 transition-all"
                  placeholder="Ví dụ: 50000" autoFocus
                />
              </div>
              <div className="flex gap-2">
                 {[10000, 20000, 50000, 100000].map(amt => (
                   <button key={amt} onClick={() => setTopUpAmount(amt.toString())} className="flex-1 py-2 text-sm font-bold rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-indigo-500 hover:text-indigo-600 transition-all shadow-sm">
                     {amt/1000}k
                   </button>
                 ))}
              </div>
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button onClick={() => setIsTopUpModalOpen(false)} className="flex-1 bg-white border border-slate-200 text-slate-600 py-4 rounded-2xl font-bold shadow-sm whitespace-nowrap">Hủy</button>
                <button onClick={confirmTopUp} disabled={!topUpAmount || parseInt(topUpAmount) <= 0} className="flex-[2] bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/20 transition-all whitespace-nowrap">Xác nhận nạp</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAddMemberModalOpen && appMode === 'admin' && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-50 p-6 md:p-8 border-b border-slate-100">
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Thêm Hội viên mới</h3>
            </div>
            
            <div className="p-6 md:p-8 space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Tên khách hàng (*)</label>
                <input 
                  type="text" value={newMember.TenKH} onChange={e => setNewMember({...newMember, TenKH: e.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 font-semibold outline-none shadow-sm focus:border-indigo-600 focus:ring-0 transition-all"
                  placeholder="VD: Nguyễn Văn A" autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Số điện thoại (*)</label>
                <input 
                  type="tel" value={newMember.SDT} onChange={e => setNewMember({...newMember, SDT: e.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 font-semibold outline-none shadow-sm focus:border-indigo-600 focus:ring-0 transition-all"
                  placeholder="VD: 0912345678"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Mật khẩu</label>
                <input 
                  type="text" value={newMember.MatKhau} onChange={e => setNewMember({...newMember, MatKhau: e.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 font-semibold outline-none shadow-sm focus:border-indigo-600 focus:ring-0 transition-all"
                  placeholder="Mặc định: 123456"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button onClick={() => setIsAddMemberModalOpen(false)} className="flex-1 bg-white border border-slate-200 text-slate-600 py-4 rounded-2xl font-bold shadow-sm whitespace-nowrap">Hủy</button>
                <button onClick={handleAddMember} className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-600/20 transition-all whitespace-nowrap">Tạo tài khoản</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAddStaffModalOpen && appMode === 'admin' && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-50 p-6 md:p-8 border-b border-slate-100">
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Thêm Nhân viên mới</h3>
            </div>
            
            <div className="p-6 md:p-8 space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Tên nhân viên (*)</label>
                <input 
                  type="text" value={newStaff.TenNV} onChange={e => setNewStaff({...newStaff, TenNV: e.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 font-semibold outline-none shadow-sm focus:border-indigo-600 focus:ring-0 transition-all"
                  placeholder="VD: Trần Văn B" autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Số điện thoại (*)</label>
                <input 
                  type="tel" value={newStaff.SDT} onChange={e => setNewStaff({...newStaff, SDT: e.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 font-semibold outline-none shadow-sm focus:border-indigo-600 focus:ring-0 transition-all"
                  placeholder="VD: 0988111222"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Giới tính</label>
                  <select 
                    value={newStaff.GioiTinh} onChange={e => setNewStaff({...newStaff, GioiTinh: e.target.value})} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 font-semibold outline-none shadow-sm focus:border-indigo-600 focus:ring-0 transition-all"
                  >
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Ca làm việc</label>
                  <select 
                    value={newStaff.CaLam} onChange={e => setNewStaff({...newStaff, CaLam: e.target.value})} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 font-semibold outline-none shadow-sm focus:border-indigo-600 focus:ring-0 transition-all"
                  >
                    <option value="Ca Sáng">Ca Sáng</option>
                    <option value="Ca Chiều">Ca Chiều</option>
                    <option value="Ca Đêm">Ca Đêm</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button onClick={() => setIsAddStaffModalOpen(false)} className="flex-1 bg-white border border-slate-200 text-slate-600 py-4 rounded-2xl font-bold shadow-sm whitespace-nowrap">Hủy</button>
                <button onClick={handleAddStaff} className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-600/20 transition-all whitespace-nowrap">Tạo hồ sơ</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Admin: Thêm Dịch Vụ */}
      {isAddServiceModalOpen && appMode === 'admin' && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-50 p-6 md:p-8 border-b border-slate-100">
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Thêm Dịch vụ mới</h3>
            </div>
            
            <div className="p-6 md:p-8 space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Tên dịch vụ (*)</label>
                <input 
                  type="text" value={newService.TenDV} onChange={e => setNewService({...newService, TenDV: e.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 font-semibold outline-none shadow-sm focus:border-indigo-600 focus:ring-0 transition-all"
                  placeholder="VD: Mì xào trứng" autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Phân loại</label>
                <select 
                  value={newService.LoaiDV} onChange={e => setNewService({...newService, LoaiDV: e.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 font-semibold outline-none shadow-sm focus:border-indigo-600 focus:ring-0 transition-all"
                >
                  <option value="Đồ ăn">Đồ ăn</option>
                  <option value="Nước uống">Nước uống</option>
                  <option value="Thẻ game">Thẻ game</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Giá bán (*)</label>
                  <input 
                    type="number" min="0" step="1000" value={newService.Gia} onChange={e => setNewService({...newService, Gia: e.target.value})} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 font-semibold outline-none shadow-sm focus:border-indigo-600 focus:ring-0 transition-all"
                    placeholder="VD: 25000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Tồn kho (*)</label>
                  <input 
                    type="number" min="1" value={newService.SoLuongNhap} onChange={e => setNewService({...newService, SoLuongNhap: e.target.value})} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 font-semibold outline-none shadow-sm focus:border-indigo-600 focus:ring-0 transition-all"
                    placeholder="VD: 100"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button onClick={() => setIsAddServiceModalOpen(false)} className="flex-1 bg-white border border-slate-200 text-slate-600 py-4 rounded-2xl font-bold shadow-sm whitespace-nowrap">Hủy</button>
                <button onClick={handleAddService} className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-600/20 transition-all whitespace-nowrap">Thêm dịch vụ</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isShiftHandoverModalOpen && appMode === 'admin' && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-50 p-6 md:p-8 border-b border-slate-100">
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Giao ca & Chốt lương</h3>
              <p className="text-sm font-medium text-slate-500 mt-1">
                Nhân viên đang trực: <span className="text-indigo-600 font-bold whitespace-nowrap">{db.nhan_vien.find(nv => nv.MaNV === activeShift.maNV)?.TenNV}</span>
              </p>
            </div>
            
            <div className="p-6 md:p-8 space-y-5">
              <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 text-center">
                <p className="text-sm text-indigo-600/80 font-bold mb-1 whitespace-nowrap">Thời gian đã trực ca này</p>
                <p className="text-3xl font-black text-indigo-600 tracking-tight whitespace-nowrap">
                  {((new Date().getTime() - activeShift.startTime) / 3600000).toFixed(1)} <span className="text-lg">giờ</span>
                </p>
                <p className="text-sm text-slate-500 mt-2 font-medium whitespace-nowrap">Lương cộng thêm (25k/h): <span className="font-bold text-emerald-600">+{formatMoney(Math.round(((new Date().getTime() - activeShift.startTime) / 3600000) * 25000))}</span></p>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Chọn người nhận ca tiếp theo</label>
                <select 
                  value={nextStaffId} onChange={e => setNextStaffId(e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 font-semibold outline-none shadow-sm focus:border-indigo-600 focus:ring-0 transition-all"
                >
                  <option value="">-- Chọn nhân viên --</option>
                  {db.nhan_vien.filter(nv => nv.MaNV !== activeShift.maNV).map(nv => (
                    <option key={nv.MaNV} value={nv.MaNV}>{nv.TenNV} ({nv.CaLam})</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button onClick={() => setIsShiftHandoverModalOpen(false)} className="flex-1 bg-white border border-slate-200 text-slate-600 py-4 rounded-2xl font-bold shadow-sm whitespace-nowrap">Hủy</button>
                <button onClick={handleHandoverShift} className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-600/20 transition-all whitespace-nowrap">Giao ca & Tính lương</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}