// src/pages/perusahaan/profile/Profile.tsx
import { useEffect, useState, FormEvent, ChangeEvent } from "react";
import { useAuth, api } from "../../contexts/AuthContext";
import Sidebar from "../../components/Sidebar";

interface ProfileData {
  id?: number;
  nama_perusahaan: string;
  bidang_industri: string; // ✅ FIX: ganti bidang_usaha -> bidang_industri
  alamat: string;
  telepon: string;
  website?: string;
  deskripsi?: string;
  jumlah_karyawan: number; // ✅ ADD: field baru
  logo?: string;
}

const Profile = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<ProfileData>({
    nama_perusahaan: "",
    bidang_industri: "", // ✅ FIX
    alamat: "",
    telepon: "",
    website: "",
    deskripsi: "",
    jumlah_karyawan: 0, // ✅ ADD
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching profile data...');
      
      const res = await api.get("/api/perusahaan/profile");
      console.log('📊 Profile API response:', res.data);
      
      if (res.data.success) {
        const profile = res.data.data;
        console.log('📋 Profile data:', profile);
        
        setFormData({
          nama_perusahaan: profile.nama_perusahaan || "",
          bidang_industri: profile.bidang_industri || "", // ✅ FIX
          alamat: profile.alamat || "",
          telepon: profile.telepon || "",
          website: profile.website || "",
          deskripsi: profile.deskripsi || "",
          jumlah_karyawan: profile.jumlah_karyawan || 0, // ✅ ADD
        });
        
        if (profile.logo) {
          setLogoPreview(`http://localhost:8000/storage/${profile.logo}`);
        }
      }
    } catch (err: any) {
      console.error("❌ Error fetching profile:", err);
      console.error("❌ Error response:", err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    
    setFormData({
      ...formData,
      [name]: type === 'number' ? parseInt(value) || 0 : value,
    });
  };

  const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);

    try {
      console.log('💾 Saving profile data:', formData);
      
      // Convert form data to base64 for logo
      const submitData = { ...formData };
      
      if (logoFile) {
        const base64Logo = await convertToBase64(logoFile);
        submitData.logo = base64Logo;
      }

      const res = await api.put("/api/perusahaan/profile", submitData);
      
      console.log('✅ Save response:', res.data);
      
      if (res.data.success) {
        alert('Profile berhasil disimpan!');
        fetchProfile(); // Refresh data
      }
    } catch (err: any) {
      console.error("❌ Error saving profile:", err);
      alert(err.response?.data?.message || "Gagal menyimpan profile");
    } finally {
      setSaving(false);
    }
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar role="perusahaan" />
        <main className="flex-1 p-8 ml-64">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Memuat profile...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="perusahaan" />

      <main className="flex-1 p-8 ml-64">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Profile Perusahaan</h1>
            <p className="text-gray-600 mt-1">
              Kelola informasi profile perusahaan Anda
            </p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-6">
            {/* Logo */}
            <div className="flex items-center space-x-6">
              <div className="flex-shrink-0">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo Perusahaan"
                    className="w-32 h-32 rounded-lg object-cover border-4 border-gray-200"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-lg bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400 text-4xl">🏢</span>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Logo Perusahaan
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={handleLogoChange}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-lg file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100"
                />
                <p className="mt-1 text-xs text-gray-500">
                  JPG, PNG (Max. 2MB)
                </p>
              </div>
            </div>

            {/* Nama Perusahaan & Bidang Industri */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Perusahaan <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nama_perusahaan"
                  required
                  value={formData.nama_perusahaan}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Masukkan nama perusahaan"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bidang Industri <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="bidang_industri"
                  required
                  value={formData.bidang_industri}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Teknologi, Manufaktur, dll"
                />
              </div>
            </div>

            {/* Telepon & Jumlah Karyawan */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Telepon <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="telepon"
                  required
                  value={formData.telepon}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="021xxxxxxxxx"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jumlah Karyawan
                </label>
                <input
                  type="number"
                  name="jumlah_karyawan"
                  min="0"
                  value={formData.jumlah_karyawan}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>
            </div>

            {/* Website */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Website
              </label>
              <input
                type="url"
                name="website"
                value={formData.website}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://www.example.com"
              />
            </div>

            {/* Alamat */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Alamat <span className="text-red-500">*</span>
              </label>
              <textarea
                name="alamat"
                required
                rows={3}
                value={formData.alamat}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Alamat lengkap perusahaan"
              />
            </div>

            {/* Deskripsi */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deskripsi Perusahaan
              </label>
              <textarea
                name="deskripsi"
                rows={4}
                value={formData.deskripsi}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Deskripsi singkat tentang perusahaan, visi misi, dll."
              />
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors font-medium"
              >
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Profile;