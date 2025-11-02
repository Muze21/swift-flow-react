import { useEffect, useState, FormEvent, ChangeEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

// Temporary Sidebar
const Sidebar = ({ role }: { role: string }) => {
  const navigate = useNavigate();
  
  return (
    <div className="w-64 bg-white shadow-lg fixed h-full">
      <div className="p-4">
        <h2 className="text-lg font-bold">Perusahaan</h2>
        <nav className="mt-4 space-y-2">
          <button 
            onClick={() => navigate("/perusahaan/dashboard")}
            className="block w-full text-left py-2 px-4 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
          >
            Dashboard
          </button>
          <button 
            onClick={() => navigate("/perusahaan/lowongan")}
            className="block w-full text-left py-2 px-4 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
          >
            Lowongan
          </button>
          <button 
            onClick={() => navigate("/perusahaan/profile")}
            className="block w-full text-left py-2 px-4 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
          >
            Profile
          </button>
        </nav>
      </div>
    </div>
  );
};

interface LowonganData {
  judul: string;
  deskripsi: string;
  persyaratan: string;
  jumlah_posisi: number;
  lokasi: string;
  tipe_lowongan: string;
  gaji: string;
  durasi_magang: number;
  tanggal_mulai: string;
  tanggal_selesai: string;
}

const EditLowongan = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<LowonganData>({
    judul: "",
    deskripsi: "",
    persyaratan: "",
    jumlah_posisi: 1,
    lokasi: "",
    tipe_lowongan: "magang",
    gaji: "",
    durasi_magang: 3,
    tanggal_mulai: "",
    tanggal_selesai: "",
  });

  useEffect(() => {
    fetchLowongan();
  }, [id]);

  const fetchLowongan = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:8000/api/perusahaan/lowongan/${id}`);
      
      if (res.data.success) {
        const data = res.data.data;
        setFormData({
          judul: data.judul || "",
          deskripsi: data.deskripsi || "",
          persyaratan: data.persyaratan || "",
          jumlah_posisi: data.jumlah_posisi || 1,
          lokasi: data.lokasi || "",
          tipe_lowongan: data.tipe_lowongan || "magang",
          gaji: data.gaji || "",
          durasi_magang: data.durasi_magang || 3,
          tanggal_mulai: data.tanggal_mulai ? data.tanggal_mulai.split('T')[0] : "",
          tanggal_selesai: data.tanggal_selesai ? data.tanggal_selesai.split('T')[0] : "",
        });
      }
    } catch (err) {
      console.error("Error fetching lowongan:", err);
      alert("Gagal memuat data lowongan");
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
        [name]: value === '' ? '' : parseInt(value)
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

    try {
      const res = await axios.put(
        `http://localhost:8000/api/perusahaan/lowongan/${id}`,
        formData
      );

      if (res.data.success) {
        alert("Lowongan berhasil diupdate");
        navigate(`/perusahaan/lowongan/${id}`);
      }
    } catch (err: any) {
      console.error("Error updating lowongan:", err);
      alert(err.response?.data?.message || "Gagal mengupdate lowongan");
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
              <span>←</span>
              Kembali ke Detail Lowongan
            </button>
            <h1 className="text-3xl font-bold text-gray-800">Edit Lowongan</h1>
            <p className="text-gray-600 mt-1">Update informasi lowongan magang</p>
          </div>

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
                  <option value="kerja">Kerja</option>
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
                  max="20"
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

            {/* Gaji & Durasi */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gaji
                </label>
                <input
                  type="number"
                  name="gaji"
                  min="0"
                  value={formData.gaji}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0 (jika negotiable)"
                />
                <p className="mt-1 text-xs text-gray-500">Kosongkan jika negotiable</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Durasi Magang (bulan) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="durasi_magang"
                  required
                  min="1"
                  max="12"
                  value={formData.durasi_magang}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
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
                rows={4}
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
                rows={4}
                value={formData.persyaratan}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Sebutkan kualifikasi dan skill yang dibutuhkan..."
              />
              <p className="mt-1 text-xs text-gray-500">
                Gunakan bullet points ( - ) untuk list persyaratan
              </p>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => navigate(`/perusahaan/lowongan/${id}`)}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors font-medium"
              >
                {saving ? "Menyimpan..." : "Update Lowongan"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default EditLowongan;