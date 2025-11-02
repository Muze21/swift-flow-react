// src/pages/lowongan/LowonganDetail.tsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../../../contexts/AuthContext"; // ✅ ../../../ ke contexts/
import Sidebar from "../../../components/Sidebar"; // ✅ ../../../ ke components/

interface Lamaran {
  id: number;
  siswa_id: number;
  status: string;
  surat_lamaran: string;
  cv_file: string | null;
  portofolio_file: string | null;
  catatan_siswa: string | null;
  catatan_perusahaan: string | null;
  tanggal_apply: string;
  tanggal_interview: string | null;
  created_at: string;
  siswa: {
    id: number;
    user_id: number;
    nisn: string;
    nis: string;
    jurusan: string;
    kelas: string;
    user: {
      id: number;
      name: string;
      email: string;
    };
  };
}

interface Lowongan {
  id: number;
  judul: string;
  deskripsi: string;
  persyaratan: string;
  jumlah_posisi: number;
  lokasi: string;
  tipe_lowongan: string;
  gaji: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  status: string;
  status_approval: string;
  lamarans: Lamaran[];
}

const LowonganDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lowongan, setLowongan] = useState<Lowongan | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("detail");
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchLowonganDetail();
  }, [id]);

  const fetchLowonganDetail = async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching lowongan detail...');
      
      const res = await api.get(`/api/perusahaan/lowongan/${id}`);
      console.log('📊 Lowongan detail response:', res.data);
      
      if (res.data.success) {
        setLowongan(res.data.data);
      }
    } catch (err: any) {
      console.error("❌ Error fetching lowongan detail:", err);
      console.error("❌ Error response:", err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: { [key: string]: { color: string; text: string } } = {
      pending: { color: "bg-yellow-100 text-yellow-800", text: "Menunggu" },
      diterima: { color: "bg-green-100 text-green-800", text: "Diterima" },
      ditolak: { color: "bg-red-100 text-red-800", text: "Ditolak" },
      interview: { color: "bg-blue-100 text-blue-800", text: "Interview" },
      diproses: { color: "bg-purple-100 text-purple-800", text: "Diproses" }, // ✅ FIX: ganti 'proses' -> 'diproses'
    };

    const config = statusConfig[status] || { color: "bg-gray-100 text-gray-800", text: status };
    return <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.color}`}>{config.text}</span>;
  };

  const handleStatusUpdate = async (lamaranId: number, newStatus: string) => {
    try {
      setActionLoading(lamaranId);
      console.log('🔄 Updating status:', { lamaranId, newStatus });
      
      await api.put(`/api/perusahaan/pelamar/${lamaranId}/status`, { // ✅ FIX: pakai route yang benar
        status: newStatus,
      });
      
      fetchLowonganDetail(); // Refresh data
    } catch (err: any) {
      console.error("❌ Error updating status:", err);
      console.error("❌ Error response:", err.response?.data);
      alert("Gagal mengupdate status lamaran");
    } finally {
      setActionLoading(null);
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

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar role="perusahaan" />
        <main className="flex-1 ml-64 p-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Memuat detail lowongan...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!lowongan) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar role="perusahaan" />
        <main className="flex-1 ml-64 p-8">
          <div className="text-center py-12">
            <p className="text-gray-500">Lowongan tidak ditemukan</p>
            <button
              onClick={() => navigate("/perusahaan/lowongan")}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Kembali ke List Lowongan
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="perusahaan" />
      
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="mb-6 flex justify-between items-start">
          <div>
            <button
              onClick={() => navigate("/perusahaan/lowongan")}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
            >
              <span>←</span>
              Kembali ke List Lowongan
            </button>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-gray-900">{lowongan.judul}</h1>
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                lowongan.status === "buka" 
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}>
                {lowongan.status === "buka" ? "Buka" : "Tutup"}
              </span>
            </div>
            <p className="text-gray-600 mt-2">{lowongan.lokasi} • {lowongan.tipe_lowongan}</p>
          </div>
          <button
            onClick={() => navigate(`/perusahaan/lowongan/${id}/edit`)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Edit Lowongan
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab("detail")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "detail"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Detail Lowongan
            </button>
            <button
              onClick={() => setActiveTab("lamaran")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "lamaran"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Lamaran Masuk ({lowongan.lamarans?.length || 0})
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === "detail" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Deskripsi Lowongan</h2>
                <p className="text-gray-700 whitespace-pre-line">{lowongan.deskripsi}</p>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Persyaratan</h2>
                <div className="text-gray-700 whitespace-pre-line">{lowongan.persyaratan}</div>
              </div>
            </div>

            {/* Sidebar Info */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Informasi</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Posisi Tersedia</span>
                    <span className="font-medium">{lowongan.jumlah_posisi}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Gaji</span>
                    <span className="font-medium">{lowongan.gaji ? formatCurrency(lowongan.gaji) : 'Negosiasi'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Lokasi</span>
                    <span className="font-medium">{lowongan.lokasi}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tanggal Mulai</span>
                    <span className="font-medium">{formatDate(lowongan.tanggal_mulai)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tanggal Selesai</span>
                    <span className="font-medium">{formatDate(lowongan.tanggal_selesai)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status</span>
                    <span className="font-medium capitalize">{lowongan.status}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Statistik</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Lamaran</span>
                    <span className="font-medium">{lowongan.lamarans?.length || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Lamaran Diterima</span>
                    <span className="font-medium">
                      {lowongan.lamarans?.filter(l => l.status === 'diterima').length || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Menunggu Review</span>
                    <span className="font-medium">
                      {lowongan.lamarans?.filter(l => l.status === 'pending').length || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Lamaran Tab */
          <div className="bg-white rounded-lg shadow-md">
            {!lowongan.lamarans || lowongan.lamarans.length === 0 ? (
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
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p className="text-gray-500">Belum ada lamaran masuk</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {lowongan.lamarans.map((lamaran) => (
                  <div key={lamaran.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {lamaran.siswa?.user?.name || 'N/A'}
                          </h3>
                          {getStatusBadge(lamaran.status)}
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                          <div>
                            <span className="font-medium">NIS:</span> {lamaran.siswa?.nis || 'N/A'}
                          </div>
                          <div>
                            <span className="font-medium">NISN:</span> {lamaran.siswa?.nisn || 'N/A'}
                          </div>
                          <div>
                            <span className="font-medium">Jurusan:</span> {lamaran.siswa?.jurusan || 'N/A'}
                          </div>
                          <div>
                            <span className="font-medium">Kelas:</span> {lamaran.siswa?.kelas || 'N/A'}
                          </div>
                        </div>

                        {lamaran.catatan_siswa && (
                          <p className="text-gray-700 bg-gray-50 p-3 rounded-lg mb-3">
                            <span className="font-medium">Catatan Siswa:</span> {lamaran.catatan_siswa}
                          </p>
                        )}

                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <span>Apply: {formatDate(lamaran.tanggal_apply)}</span>
                          {lamaran.tanggal_interview && (
                            <>
                              <span>•</span>
                              <span>Interview: {formatDate(lamaran.tanggal_interview)}</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 ml-4">
                        {lamaran.status === "pending" && (
                          <>
                            <button
                              onClick={() => handleStatusUpdate(lamaran.id, "diterima")}
                              disabled={actionLoading === lamaran.id}
                              className="px-3 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors text-sm disabled:opacity-50"
                            >
                              {actionLoading === lamaran.id ? "Loading..." : "Terima"}
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(lamaran.id, "ditolak")}
                              disabled={actionLoading === lamaran.id}
                              className="px-3 py-1 bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-colors text-sm disabled:opacity-50"
                            >
                              {actionLoading === lamaran.id ? "Loading..." : "Tolak"}
                            </button>
                          </>
                        )}
                        {lamaran.status === "diterima" && (
                          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-md text-sm font-medium">
                            ✅ Diterima
                          </span>
                        )}
                        {lamaran.status === "ditolak" && (
                          <span className="px-3 py-1 bg-red-100 text-red-700 rounded-md text-sm font-medium">
                            ❌ Ditolak
                          </span>
                        )}
                        <button
                          onClick={() => navigate(`/perusahaan/pelamar/${lamaran.id}`)}
                          className="px-3 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors text-sm"
                        >
                          Detail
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

export default LowonganDetail;