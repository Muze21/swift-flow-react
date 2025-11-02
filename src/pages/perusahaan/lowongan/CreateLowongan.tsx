// src/pages/lowongan/CreateLowongan.tsx
// src/pages/perusahaan/lowongan/CreateLowongan.tsx
import { useState, FormEvent, ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../../contexts/AuthContext"; // ✅ ../../../ ke contexts/
import Sidebar from "../../../components/Sidebar"; // ✅ ../../../ ke components/

// ... rest of your code

// ... rest of the code

interface LowonganData {
  judul: string;
  deskripsi: string;
  requirement: string; // ✅ FIX: persyaratan -> requirement
  lokasi: string;
  tipe_lowongan: string;
  gaji?: string;
  kuota: number; // ✅ FIX: jumlah_posisi -> kuota
  tanggal_mulai: string;
  tanggal_selesai: string;
}

const CreateLowongan = () => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<LowonganData>({
    judul: "",
    deskripsi: "",
    requirement: "", // ✅ FIX
    lokasi: "",
    tipe_lowongan: "fulltime", // ✅ FIX: default value
    gaji: "",
    kuota: 1, // ✅ FIX
    tanggal_mulai: "",
    tanggal_selesai: "",
  });

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) : value
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);

    try {
      console.log('📤 Creating lowongan:', formData);
      
      const res = await api.post("/api/perusahaan/lowongan", formData);
      
      console.log('✅ Create response:', res.data);
      
      if (res.data.success) {
        alert("Lowongan berhasil dibuat!");
        navigate("/perusahaan/lowongan");
      }
    } catch (err: any) {
      console.error("❌ Error creating lowongan:", err);
      alert(err.response?.data?.message || "Gagal membuat lowongan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="perusahaan" />

      <main className="flex-1 ml-64 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <button
              onClick={() => navigate("/perusahaan/lowongan")}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
            >
              <span>←</span>
              Kembali ke List Lowongan
            </button>
            <h1 className="text-3xl font-bold text-gray-800">Buat Lowongan Baru</h1>
            <p className="text-gray-600 mt-1">Buat lowongan magang untuk perusahaan Anda</p>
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

            {/* Tipe Lowongan & Kuota */}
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
                  <option value="fulltime">Full Time</option>
                  <option value="parttime">Part Time</option>
                  <option value="remote">Remote</option>
                  <option value="internship">Internship</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kuota <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="kuota" // ✅ FIX
                  required
                  min="1"
                  max="20"
                  value={formData.kuota}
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

            {/* Gaji & Tanggal */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gaji
                </label>
                <input
                  type="text" // ✅ FIX: string, bukan number
                  name="gaji"
                  value={formData.gaji}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Rp 2.000.000 - 3.000.000"
                />
                <p className="mt-1 text-xs text-gray-500">Contoh: Rp 2.000.000 - 3.000.000</p>
              </div>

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
            </div>

            {/* Tanggal Selesai */}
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

            {/* Requirement */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Requirement <span className="text-red-500">*</span>
              </label>
              <textarea
                name="requirement" // ✅ FIX
                required
                rows={4}
                value={formData.requirement}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Sebutkan kualifikasi dan skill yang dibutuhkan..."
              />
              <p className="mt-1 text-xs text-gray-500">
                Gunakan bullet points ( - ) untuk list requirement
              </p>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => navigate("/perusahaan/lowongan")}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors font-medium"
              >
                {saving ? "Menyimpan..." : "Buat Lowongan"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default CreateLowongan;