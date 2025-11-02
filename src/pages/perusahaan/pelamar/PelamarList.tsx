import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../../contexts/AuthContext"; // ✅ Import api instance dari AuthContext
import Sidebar from "../../../components/Sidebar";

interface User {
  name: string;
  email: string;
}

interface SiswaProfile {
  id: number;
  nisn: string;
  nis: string;
  jurusan: string;
  kelas: string;
  sekolah: string;
  user: User;
}

interface Lowongan {
  id: number;
  judul: string;
  lokasi: string;
  tipe_lowongan: string;
}

interface Pelamar {
  id: number;
  status: string;
  tanggal_apply: string;
  tanggal_interview?: string;
  siswa: SiswaProfile;
  lowongan: Lowongan;
}

interface Stats {
  total: number;
  pending: number;
  diproses: number;
  interview: number;
  diterima: number;
  ditolak: number;
}

interface LowonganOption {
  id: number;
  judul: string;
}

const PelamarList = () => {
  const navigate = useNavigate();
  const [pelamar, setPelamar] = useState<Pelamar[]>([]);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    pending: 0,
    diproses: 0,
    interview: 0,
    diterima: 0,
    ditolak: 0,
  });
  const [lowonganList, setLowonganList] = useState<LowonganOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [lowonganFilter, setLowonganFilter] = useState("");

  useEffect(() => {
    fetchData();
  }, [searchQuery, statusFilter, lowonganFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      console.log('🟡 Mulai fetch data pelamar...');

      // ✅ Gunakan api instance untuk semua request
      const params: any = {};
      if (searchQuery) params.search = searchQuery;
      if (statusFilter !== "all") params.status = statusFilter;
      if (lowonganFilter) params.lowongan_id = lowonganFilter;

      console.log('🟡 Fetching dengan params:', params);

      // ✅ Jalankan semua request secara parallel
      const [statsRes, lowonganRes, pelamarRes] = await Promise.all([
        api.get("/api/perusahaan/pelamar/statistics"),
        api.get("/api/perusahaan/pelamar/lowongan-list"),
        api.get("/api/perusahaan/pelamar", { params })
      ]);

      console.log('📊 Stats response:', statsRes.data);
      console.log('📋 Lowongan list response:', lowonganRes.data);
      console.log('👥 Pelamar response:', pelamarRes.data);

      // Handle responses
      if (statsRes.data.success) {
        setStats(statsRes.data.data);
      }

      if (lowonganRes.data.success) {
        setLowonganList(lowonganRes.data.data);
      }

      if (pelamarRes.data.success) {
        setPelamar(pelamarRes.data.data);
        console.log('✅ Data pelamar berhasil dimuat:', pelamarRes.data.data.length, 'items');
      } else {
        console.log('❌ Response success false:', pelamarRes.data);
        setError(pelamarRes.data.message || 'Gagal memuat data pelamar');
      }

    } catch (err: any) {
      console.error('🔴 Error fetching data:', err);
      console.error('🔴 Error response:', err.response);
      
      if (err.response) {
        // Server responded with error status
        const errorMessage = err.response.data?.message || 
                            err.response.data?.error ||
                            `Error ${err.response.status}: ${err.response.statusText}`;
        setError(errorMessage);
        
        // Jika unauthorized, redirect ke login
        if (err.response.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
        }
      } else if (err.request) {
        // Request dibuat tapi tidak ada response
        setError('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
      } else {
        // Error lainnya
        setError('Terjadi kesalahan: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    console.log('🔄 Retry fetching data...');
    fetchData();
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: "bg-yellow-100 text-yellow-800",
      diproses: "bg-blue-100 text-blue-800",
      interview: "bg-purple-100 text-purple-800",
      diterima: "bg-green-100 text-green-800",
      ditolak: "bg-red-100 text-red-800",
    };
    const labels = {
      pending: "Pending",
      diproses: "Diproses",
      interview: "Interview",
      diterima: "Diterima",
      ditolak: "Ditolak",
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${badges[status as keyof typeof badges]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="perusahaan" />

      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Management Pelamar</h1>
          <p className="text-gray-600 mt-1">
            Kelola semua pelamar magang untuk lowongan Anda
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <svg className="h-5 w-5 text-red-400 mr-3" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="text-sm text-red-700 font-medium">{error}</p>
                  <p className="text-xs text-red-600 mt-1">
                    Periksa console browser untuk detail error (F12 → Console)
                  </p>
                </div>
              </div>
              <button
                onClick={handleRetry}
                className="bg-red-100 text-red-700 px-3 py-1 rounded text-sm font-medium hover:bg-red-200 transition-colors"
              >
                Coba Lagi
              </button>
            </div>
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <p className="text-sm text-gray-600 font-medium">Total Pelamar</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <p className="text-sm text-gray-600 font-medium">Pending</p>
            <p className="text-2xl font-bold text-yellow-600 mt-1">{stats.pending}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <p className="text-sm text-gray-600 font-medium">Diproses</p>
            <p className="text-2xl font-bold text-blue-600 mt-1">{stats.diproses}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <p className="text-sm text-gray-600 font-medium">Interview</p>
            <p className="text-2xl font-bold text-purple-600 mt-1">{stats.interview}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <p className="text-sm text-gray-600 font-medium">Diterima</p>
            <p className="text-2xl font-bold text-green-600 mt-1">{stats.diterima}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <p className="text-sm text-gray-600 font-medium">Ditolak</p>
            <p className="text-2xl font-bold text-red-600 mt-1">{stats.ditolak}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cari Pelamar
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama atau email..."
                  className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <svg className="absolute left-3 top-3 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">Semua Status</option>
                <option value="pending">Pending</option>
                <option value="diproses">Diproses</option>
                <option value="interview">Interview</option>
                <option value="diterima">Diterima</option>
                <option value="ditolak">Ditolak</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter Lowongan
              </label>
              <select
                value={lowonganFilter}
                onChange={(e) => setLowonganFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Semua Lowongan</option>
                {lowonganList.map((lowongan) => (
                  <option key={lowongan.id} value={lowongan.id}>
                    {lowongan.judul}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Pelamar List */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-500">Memuat data pelamar...</p>
              </div>
            </div>
          ) : pelamar.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <p className="text-gray-500 text-lg">Belum ada pelamar</p>
              <p className="text-gray-400 text-sm mt-1">Pelamar akan muncul di sini ketika ada yang melamar</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Pelamar
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Pendidikan
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Lowongan
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tanggal Melamar
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {pelamar.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {item.siswa?.user?.name || 'N/A'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {item.siswa?.user?.email || 'N/A'}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{item.siswa?.jurusan || 'N/A'}</div>
                        <div className="text-sm text-gray-500">{item.siswa?.sekolah || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{item.lowongan?.judul || 'N/A'}</div>
                        <div className="text-sm text-gray-500">{item.lowongan?.lokasi || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(item.tanggal_apply)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(item.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => navigate(`/perusahaan/pelamar/${item.id}`)}
                          className="text-blue-600 hover:text-blue-900 font-medium"
                        >
                          Lihat Detail →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default PelamarList;