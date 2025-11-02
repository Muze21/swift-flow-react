// src/pages/perusahaan/lowongan/EditLowongan.tsx
import { useEffect, useState, FormEvent, ChangeEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth, api } from "../../../contexts/AuthContext";
import Sidebar from "../../../components/Sidebar";

interface LowonganData {
  judul: string;
  deskripsi: string;
  persyaratan: string; // ✅ Sesuaikan dengan backend
  lokasi: string;
  tipe_lowongan: string;
  gaji: string;
  jumlah_posisi: number; // ✅ Sesuaikan dengan backend
  tanggal_mulai: string;
  tanggal_selesai: string;
  status?: string;
}

const EditLowongan = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState<LowonganData>({
    judul: "",
    deskripsi: "",
    persyaratan: "",
    lokasi: "",
    tipe_lowongan: "magang",
    gaji: "",
    jumlah_posisi: 1,
    tanggal_mulai: "",
    tanggal_selesai: "",
  });

  useEffect(() => {
    if (id) {
      fetchLowongan();
    }
  }, [id]);

  const fetchLowongan = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('🔄 Fetching lowongan data for ID:', id);
      
      const res = await api.get(`/api/perusahaan/lowongan/${id}`);
      console.log('📋 Lowongan API response:', res.data);
      
      if (res.data.success) {
        const data = res.data.data;
        console.log('📝 Lowongan data:', data);
        
        setFormData({
          judul: data.judul || "",
          deskripsi: data.deskripsi || "",
          persyaratan: data.persyaratan || "",
          lokasi: data.lokasi || "",
          tipe_lowongan: data.tipe_lowongan || "magang",
          gaji: data.gaji || "",
          jumlah_posisi: data.jumlah_posisi || 1,
          tanggal_mulai: data.tanggal_mulai ? data.tanggal_mulai.split('T')[0] : "",
          tanggal_selesai: data.tanggal_selesai ? data.tanggal_selesai.split('T')[0] : "",
        });
      } else {
        setError('Gagal memuat data lowongan');
      }
    } catch (err: any) {
      console.error("❌ Error fetching lowongan:", err);
      console.error("❌ Error response:", err.response?.data);
      
      if (err.code === 'ERR_NETWORK') {
        setError('Tidak dapat terhubung ke server. Pastikan backend sudah running.');
      } else {
        setError(err.response?.data?.message || 'Gagal memuat data lowongan');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    
    if (type === 'number') {
      setFormData(prev => ({
        ...prev,
        [name]: value === '' ? 0 : parseInt(value)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      console.log('💾 Saving lowongan data:', formData);
      
      const res = await api.put(
        `/api/perusahaan/lowongan/${id}`,
        formData
      );

      console.log('✅ Update response:', res.data);

      if (res.data.success) {
        alert("Lowongan berhasil diupdate!");
        navigate(`/perusahaan/lowongan/${id}`);
      }
    } catch (err: any) {
      console.error("❌ Error updating lowongan:", err);
      console.error("❌ Error response:", err.response?.data);
      
      const errorMsg = err.response?.data?.message || "Gagal mengupdate lowongan";
      setError(errorMsg);
      alert(errorMsg);
    } finally {
      setSaving(false);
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
              <p className="text-gray-500">Memuat data lowongan...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="perusahaan" />

      <main className="flex-1 ml-64 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <button
              onClick={() => navigate(`/perusahaan/lowongan/${id}`)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Kembali ke Detail Lowongan
            </button>
            <h1 className="text-3xl font-bold text-gray-800">Edit Lowongan</h1>
            <p className="text-gray-600 mt-1">Update informasi lowongan magang</p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-6">
            {/* Judul */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Judul Lowongan <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="judul"
                required
                maxLength={255}
                value={formData.judul}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Contoh: Frontend Developer Intern"
              />
            </div>

            {/* Tipe Lowongan & Jumlah Posisi */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipe Lowongan <span className="text-red-500">*</span>
                </label>
                <select
                  name="tipe_lowongan"
                  required
                  value={formData.tipe_lowongan}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="magang">Magang</option>
                  <option value="fulltime">Full Time</option>
                  <option value="parttime">Part Time</option>
                  <option value="kontrak">Kontrak</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jumlah Posisi <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="jumlah_posisi"
                  required
                  min="1"
                  max="50"
                  value={formData.jumlah_posisi}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Lokasi */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lokasi <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="lokasi"
                required
                maxLength={255}
                value={formData.lokasi}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Kota tempat magang"
              />
            </div>

            {/* Gaji */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gaji / Kompensasi
              </label>
              <input
                type="text"
                name="gaji"
                value={formData.gaji}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Contoh: Rp 2.000.000 - 3.000.000 atau Negotiable"
              />
              <p className="mt-1 text-xs text-gray-500">Isi dengan range gaji atau "Negotiable"</p>
            </div>

            {/* Tanggal Mulai & Selesai */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tanggal Mulai <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="tanggal_mulai"
                  required
                  value={formData.tanggal_mulai}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tanggal Selesai <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="tanggal_selesai"
                  required
                  value={formData.tanggal_selesai}
                  onChange={handleChange}
                  min={formData.tanggal_mulai}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Deskripsi */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deskripsi Lowongan <span className="text-red-500">*</span>
              </label>
              <textarea
                name="deskripsi"
                required
                rows={6}
                value={formData.deskripsi}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Jelaskan tentang lowongan, tugas, dan lingkungan kerja..."
              />
            </div>

            {/* Persyaratan */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Persyaratan <span className="text-red-500">*</span>
              </label>
              <textarea
                name="persyaratan"
                required
                rows={6}
                value={formData.persyaratan}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Sebutkan kualifikasi dan skill yang dibutuhkan..."
              />
              <p className="mt-1 text-xs text-gray-500">
                Tips: Gunakan bullet points untuk list persyaratan
              </p>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-4 border-t">
              <button
                type="button"
                onClick={() => navigate(`/perusahaan/lowongan/${id}`)}
                disabled={saving}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors font-medium flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Update Lowongan</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default EditLowongan;