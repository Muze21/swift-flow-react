// src/pages/perusahaan/pelamar/PelamarDetail.tsx
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../../contexts/AuthContext";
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
  alamat: string;
  tanggal_lahir?: string;
  no_telepon?: string;
  foto?: string;
  user: User;
}

interface Lowongan {
  id: number;
  judul: string;
  lokasi: string;
  tipe_lowongan: string;
}

interface LamaranDetail {
  id: number;
  status: string;
  surat_lamaran: string;
  cv_file?: string;
  portofolio_file?: string;
  catatan_siswa?: string;
  catatan_perusahaan?: string;
  tanggal_apply: string;
  tanggal_interview?: string;
  tanggal_konfirmasi?: string;
  siswa: SiswaProfile;
  lowongan: Lowongan;
}

const PelamarDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [lamaran, setLamaran] = useState<LamaranDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [catatanPerusahaan, setCatatanPerusahaan] = useState("");
  const [tanggalInterview, setTanggalInterview] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (id) {
      fetchLamaranDetail();
    }
  }, [id]);

  const fetchLamaranDetail = async () => {
    try {
      setLoading(true);
      setError("");
      
      console.log('🔄 Fetching pelamar detail for ID:', id);
      
      const response = await api.get(`/api/perusahaan/pelamar/${id}`);
      console.log('📋 Pelamar detail response:', response.data);
      
      if (response.data.success) {
        setLamaran(response.data.data);
        setSelectedStatus(response.data.data.status);
        setCatatanPerusahaan(response.data.data.catatan_perusahaan || "");
        setTanggalInterview(response.data.data.tanggal_interview || "");
      } else {
        setError(response.data.message || "Gagal memuat detail pelamar");
      }
    } catch (err: any) {
      console.error("❌ Error fetching detail:", err);
      console.error("❌ Error response:", err.response?.data);
      setError(err.response?.data?.message || "Gagal memuat detail pelamar");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedStatus) {
      alert("Pilih status terlebih dahulu");
      return;
    }

    try {
      setUpdating(true);
      const data: any = {
        status: selectedStatus,
        catatan_perusahaan: catatanPerusahaan,
      };

      if (selectedStatus === "interview" && tanggalInterview) {
        data.tanggal_interview = tanggalInterview;
      }

      console.log('🔄 Updating status with data:', data);
      
      const response = await api.put(
        `/api/perusahaan/pelamar/${id}/status`,
        data
      );

      if (response.data.success) {
        alert("Status berhasil diperbarui!");
        setShowStatusModal(false);
        fetchLamaranDetail();
      }
    } catch (err: any) {
      console.error("❌ Error updating status:", err);
      alert(err.response?.data?.message || "Gagal memperbarui status");
    } finally {
      setUpdating(false);
    }
  };

  const handleDownload = async (type: "cv" | "portfolio") => {
    try {
      const response = await api.get(
        `/api/perusahaan/pelamar/${id}/download/${type}`,
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${type}_${lamaran?.siswa.user.name}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error("❌ Error downloading file:", err);
      alert("Gagal mengunduh file");
    }
  };

  const getStatusBadge = (status: string) => {
    const badges: { [key: string]: string } = {
      pending: "bg-yellow-100 text-yellow-800",
      diproses: "bg-blue-100 text-blue-800",
      interview: "bg-purple-100 text-purple-800",
      diterima: "bg-green-100 text-green-800",
      ditolak: "bg-red-100 text-red-800",
    };
    
    const labels: { [key: string]: string } = {
      pending: "Pending",
      diproses: "Diproses",
      interview: "Interview",
      diterima: "Diterima",
      ditolak: "Ditolak",
    };
    
    return (
      <span className={`px-4 py-2 rounded-full text-sm font-medium ${badges[status] || 'bg-gray-100 text-gray-800'}`}>
        {labels[status] || status}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch (error) {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar role="perusahaan" />
        <main className="flex-1 ml-64 p-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Memuat detail pelamar...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !lamaran) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar role="perusahaan" />
        <main className="flex-1 ml-64 p-8">
          <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
            <p className="text-red-700">{error || "Data tidak ditemukan"}</p>
            <button
              onClick={() => navigate("/perusahaan/pelamar")}
              className="mt-2 text-red-800 underline"
            >
              Kembali ke daftar pelamar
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
        <div className="mb-8 flex justify-between items-center">
          <div>
            <button
              onClick={() => navigate("/perusahaan/pelamar")}
              className="text-blue-600 hover:text-blue-800 mb-2 flex items-center"
            >
              <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Kembali ke Daftar Pelamar
            </button>
            <h1 className="text-3xl font-bold text-gray-900">Detail Pelamar</h1>
            <p className="text-gray-600 mt-1">Informasi lengkap pelamar magang</p>
          </div>
          <button
            onClick={() => setShowStatusModal(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Ubah Status
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informasi Pribadi */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Informasi Pribadi
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Nama Lengkap</p>
                  <p className="font-medium text-gray-900">{lamaran.siswa.user.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium text-gray-900">{lamaran.siswa.user.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">NISN</p>
                  <p className="font-medium text-gray-900">{lamaran.siswa.nisn}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">NIS</p>
                  <p className="font-medium text-gray-900">{lamaran.siswa.nis}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Jurusan</p>
                  <p className="font-medium text-gray-900">{lamaran.siswa.jurusan}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Kelas</p>
                  <p className="font-medium text-gray-900">{lamaran.siswa.kelas}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-600">Sekolah</p>
                  <p className="font-medium text-gray-900">{lamaran.siswa.sekolah}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-600">Alamat</p>
                  <p className="font-medium text-gray-900">{lamaran.siswa.alamat}</p>
                </div>
                {lamaran.siswa.no_telepon && (
                  <div>
                    <p className="text-sm text-gray-600">No. Telepon</p>
                    <p className="font-medium text-gray-900">{lamaran.siswa.no_telepon}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Informasi Lowongan */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Informasi Lowongan
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Posisi</p>
                  <p className="font-medium text-gray-900">{lamaran.lowongan.judul}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Tipe</p>
                  <p className="font-medium text-gray-900">{lamaran.lowongan.tipe_lowongan}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Lokasi</p>
                  <p className="font-medium text-gray-900">{lamaran.lowongan.lokasi}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Tanggal Melamar</p>
                  <p className="font-medium text-gray-900">{formatDate(lamaran.tanggal_apply)}</p>
                </div>
              </div>
            </div>

            {/* Surat Lamaran */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Surat Lamaran
              </h2>
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap">{lamaran.surat_lamaran}</p>
              </div>
            </div>

            {/* Catatan Siswa */}
            {lamaran.catatan_siswa && (
              <div className="bg-blue-50 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">
                  Catatan dari Siswa
                </h2>
                <p className="text-gray-700">{lamaran.catatan_siswa}</p>
              </div>
            )}

            {/* Catatan Perusahaan */}
            {lamaran.catatan_perusahaan && (
              <div className="bg-green-50 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">
                  Catatan Perusahaan
                </h2>
                <p className="text-gray-700">{lamaran.catatan_perusahaan}</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Card */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Lamaran</h3>
              <div className="flex justify-center mb-4">
                {getStatusBadge(lamaran.status)}
              </div>
              {lamaran.tanggal_interview && (
                <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                  <p className="text-sm text-gray-600">Jadwal Interview</p>
                  <p className="font-medium text-gray-900 mt-1">
                    {formatDate(lamaran.tanggal_interview)}
                  </p>
                </div>
              )}
              {lamaran.tanggal_konfirmasi && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Tanggal Konfirmasi</p>
                  <p className="font-medium text-gray-900 mt-1">
                    {formatDate(lamaran.tanggal_konfirmasi)}
                  </p>
                </div>
              )}
            </div>

            {/* Dokumen */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Dokumen</h3>
              <div className="space-y-3">
                {lamaran.cv_file && (
                  <button
                    onClick={() => handleDownload("cv")}
                    className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center">
                      <svg className="w-8 h-8 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Curriculum Vitae</p>
                        <p className="text-sm text-gray-500">PDF Document</p>
                      </div>
                    </div>
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>
                )}

                {lamaran.portofolio_file && (
                  <button
                    onClick={() => handleDownload("portfolio")}
                    className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center">
                      <svg className="w-8 h-8 text-blue-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Portfolio</p>
                        <p className="text-sm text-gray-500">PDF Document</p>
                      </div>
                    </div>
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>
                )}

                {!lamaran.cv_file && !lamaran.portofolio_file && (
                  <p className="text-gray-500 text-sm text-center py-4">
                    Tidak ada dokumen
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Status Update Modal */}
        {showStatusModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Ubah Status Lamaran
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="diproses">Diproses</option>
                    <option value="interview">Interview</option>
                    <option value="diterima">Diterima</option>
                    <option value="ditolak">Ditolak</option>
                  </select>
                </div>

                {selectedStatus === "interview" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tanggal Interview
                    </label>
                    <input
                      type="date"
                      value={tanggalInterview}
                      onChange={(e) => setTanggalInterview(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Catatan Perusahaan
                  </label>
                  <textarea
                    value={catatanPerusahaan}
                    onChange={(e) => setCatatanPerusahaan(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Tambahkan catatan untuk pelamar..."
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowStatusModal(false)}
                  disabled={updating}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleUpdateStatus}
                  disabled={updating}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {updating ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PelamarDetail;