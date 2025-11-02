// src/pages/lowongan/LowonganList.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../../contexts/AuthContext"; // ✅ FIXED PATH
import Sidebar from "../../../components/Sidebar";

interface Lowongan {
  id: number;111
  judul: string;
  deskripsi: string;
  status: string;
  lokasi: string;
  tipe_lowongan: string;
  gaji: string;
  kuota: number; // ✅ FIX: ganti jumlah_posisi -> kuota
  tanggal_mulai: string;
  tanggal_selesai: string;
  created_at: string;
  // ❌ HAPUS: status_approval, lamarans_count (tidak ada di backend kita)
}

const LowonganList = () => {
  const navigate = useNavigate();
  const [lowongan, setLowongan] = useState<Lowongan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    fetchLowongan();
  }, []);

  const fetchLowongan = async () => {
    try {
      setLoading(true);
      setError("");
      console.log('🔄 Fetching lowongan data...');
      
      const res = await api.get("/api/perusahaan/lowongan");
      console.log('📊 Lowongan API response:', res.data);
      
      if (res.data.success) {
        setLowongan(res.data.data); // ✅ FIX: langsung res.data.data, bukan res.data.data.data
      } else {
        setError(res.data.message || 'Gagal memuat data lowongan');
      }
    } catch (err: any) {
      console.error("❌ Error fetching lowongan:", err);
      setError(err.response?.data?.message || "Gagal memuat data lowongan");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "buka":
        return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">Buka</span>;
      case "tutup":
        return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">Tutup</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full">{status}</span>;
    }
  };

  const formatCurrency = (amount: string) => {
    if (!amount) return 'Negosiasi';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(parseFloat(amount));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const filteredLowongan = lowongan.filter(item => {
    const matchesSearch = item.judul.toLowerCase().includes(search.toLowerCase()) ||
                         item.deskripsi.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = async (id: number) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus lowongan ini?')) return;
    
    try {
      await api.delete(`/api/perusahaan/lowongan/${id}`);
      fetchLowongan(); // Refresh list
    } catch (err: any) {
      console.error("Error deleting lowongan:", err);
      alert(err.response?.data?.message || 'Gagal menghapus lowongan');
    }
  };

  const handleEdit = (id: number) => {
    console.log("🖱️ Klik Edit - ID:", id);
    navigate(`/perusahaan/lowongan/${id}/edit`);
  };

  const handleDetail = (id: number) => {
    console.log("🖱️ Klik Detail - ID:", id);
    navigate(`/perusahaan/lowongan/${id}`);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="perusahaan" />
      
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Kelola Lowongan</h1>
            <p className="text-gray-600 mt-1">Manage lowongan magang perusahaan Anda</p>
          </div>
          <button
            onClick={() => navigate("/perusahaan/lowongan/create")}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            + Buat Lowongan Baru
          </button>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cari Lowongan
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari berdasarkan judul atau deskripsi..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Semua Status</option>
                <option value="buka">Buka</option>
                <option value="tutup">Tutup</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Memuat data lowongan...</p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {filteredLowongan.length === 0 ? (
              <div className="text-center py-12">
                <svg
                  className="w-16 h-16 mx-auto mb-4 text-gray-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
                <p className="text-gray-500 mb-4">Belum ada lowongan</p>
                <button
                  onClick={() => navigate("/perusahaan/lowongan/create")}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Buat Lowongan Pertama
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredLowongan.map((item) => (
                  <div key={item.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {item.judul}
                          </h3>
                          {getStatusBadge(item.status)}
                        </div>
                        
                        <p className="text-gray-600 mb-3 line-clamp-2">
                          {item.deskripsi}
                        </p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <span>📍</span>
                            <span>{item.lokasi}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>👥</span>
                            <span>{item.kuota} kuota</span> {/* ✅ FIX: kuota bukan jumlah_posisi */}
                          </div>
                          <div className="flex items-center gap-1">
                            <span>💰</span>
                            <span>{formatCurrency(item.gaji)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>📋</span>
                            <span>{item.tipe_lowongan}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                          <span>Dibuat: {formatDate(item.created_at)}</span>
                          <span>•</span>
                          <span>Periode: {formatDate(item.tanggal_mulai)} - {formatDate(item.tanggal_selesai)}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={() => handleDetail(item.id)}
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                        >
                          Detail
                        </button>
                        
                        <button
                          onClick={() => handleEdit(item.id)}
                          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
                        >
                          Edit
                        </button>
                        
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default LowonganList;