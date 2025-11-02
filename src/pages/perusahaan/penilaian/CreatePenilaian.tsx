// src/pages/perusahaan/penilaian/CreatePenilaian.tsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Sidebar from '../../../components/Sidebar';
import { api } from '../../../contexts/AuthContext';

interface SiswaProfile {
  id: number;
  nisn: string;
  user: {
    name: string;
  };
}

interface Lowongan {
  id: number;
  judul: string;
}

interface Penempatan {
  id: number;
  siswa: SiswaProfile;
  lowongan: Lowongan | null;
  penilaian_perusahaan?: any;
}

interface FormData {
  penempatan_id: number;
  nilai_disiplin: number;
  nilai_kerjasama: number;
  nilai_inisiatif: number;
  nilai_teknis: number;
  nilai_komunikasi: number;
  komentar: string;
}

const CreatePenilaian = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const penempatanIdFromUrl = searchParams.get('penempatan_id');

  const [siswaList, setSiswaList] = useState<Penempatan[]>([]);
  const [selectedPenempatan, setSelectedPenempatan] = useState<Penempatan | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<FormData>({
    penempatan_id: 0,
    nilai_disiplin: 0,
    nilai_kerjasama: 0,
    nilai_inisiatif: 0,
    nilai_teknis: 0,
    nilai_komunikasi: 0,
    komentar: ''
  });

  useEffect(() => {
    fetchSiswaList();
  }, []);

  useEffect(() => {
    if (penempatanIdFromUrl && siswaList.length > 0) {
      const penempatan = siswaList.find(p => p.id === parseInt(penempatanIdFromUrl));
      if (penempatan) {
        handlePenempatanChange(penempatan.id.toString());
      }
    }
  }, [penempatanIdFromUrl, siswaList]);

  const fetchSiswaList = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/perusahaan/penilaian/siswa-list');
      
      if (response.data.success) {
        setSiswaList(response.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memuat data siswa');
    } finally {
      setLoading(false);
    }
  };

  const handlePenempatanChange = async (penempatanId: string) => {
    const id = parseInt(penempatanId);
    const penempatan = siswaList.find(p => p.id === id);
    
    if (penempatan) {
      setSelectedPenempatan(penempatan);
      setFormData(prev => ({ ...prev, penempatan_id: id }));

      // Jika sudah ada penilaian, load data
      if (penempatan.penilaian_perusahaan) {
        const p = penempatan.penilaian_perusahaan;
        setFormData({
          penempatan_id: id,
          nilai_disiplin: p.nilai_disiplin,
          nilai_kerjasama: p.nilai_kerjasama,
          nilai_inisiatif: p.nilai_inisiatif,
          nilai_teknis: p.nilai_teknis,
          nilai_komunikasi: p.nilai_komunikasi,
          komentar: p.komentar || ''
        });
      }
    }
  };

  const handleSliderChange = (field: keyof FormData, value: number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const calculateAverage = () => {
    const { nilai_disiplin, nilai_kerjasama, nilai_inisiatif, nilai_teknis, nilai_komunikasi } = formData;
    return ((nilai_disiplin + nilai_kerjasama + nilai_inisiatif + nilai_teknis + nilai_komunikasi) / 5).toFixed(1);
  };

  const getGrade = (avg: number) => {
    if (avg >= 90) return 'A';
    if (avg >= 80) return 'B';
    if (avg >= 70) return 'C';
    if (avg >= 60) return 'D';
    return 'E';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.penempatan_id === 0) {
      alert('Pilih siswa terlebih dahulu');
      return;
    }

    if (formData.nilai_disiplin === 0 || formData.nilai_kerjasama === 0 || 
        formData.nilai_inisiatif === 0 || formData.nilai_teknis === 0 || 
        formData.nilai_komunikasi === 0) {
      alert('Semua nilai harus diisi (tidak boleh 0)');
      return;
    }

    try {
      setSubmitting(true);
      const response = await api.post('/api/perusahaan/penilaian', formData);

      if (response.data.success) {
        alert(response.data.message);
        navigate('/perusahaan/penilaian');
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menyimpan penilaian');
    } finally {
      setSubmitting(false);
    }
  };

  const renderSlider = (
    label: string,
    field: keyof FormData,
    value: number,
    description: string
  ) => (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <span className="text-lg font-semibold text-blue-600">{value}</span>
      </div>
      <p className="text-xs text-gray-500 mb-2">{description}</p>
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(e) => handleSliderChange(field, parseInt(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
      />
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>0</span>
        <span>50</span>
        <span>100</span>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar role="perusahaan" />
        <main className="flex-1 ml-64 p-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Memuat data...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const avgValue = parseFloat(calculateAverage());
  const grade = getGrade(avgValue);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="perusahaan" />
      
      <main className="flex-1 ml-64 p-8">
        <div className="mb-8">
          <Link
            to="/perusahaan/penilaian"
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Kembali
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            {selectedPenempatan?.penilaian_perusahaan ? 'Edit Penilaian' : 'Buat Penilaian Baru'}
          </h1>
          <p className="text-gray-600 mt-2">
            Berikan penilaian untuk siswa magang
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form Penilaian */}
            <div className="lg:col-span-2 space-y-6">
              {/* Pilih Siswa */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Pilih Siswa</h2>
                <select
                  value={formData.penempatan_id}
                  onChange={(e) => handlePenempatanChange(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="0">-- Pilih Siswa --</option>
                  {siswaList.map((penempatan) => (
                    <option key={penempatan.id} value={penempatan.id}>
                      {penempatan.siswa?.user?.name || 'N/A'} - {penempatan.lowongan?.judul || 'Lowongan tidak tersedia'}
                      {penempatan.penilaian_perusahaan && ' (Sudah dinilai)'}
                    </option>
                  ))}
                </select>

                {selectedPenempatan && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">Nama Siswa</p>
                        <p className="font-medium text-gray-900">{selectedPenempatan.siswa?.user?.name || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">NISN</p>
                        <p className="font-medium text-gray-900">{selectedPenempatan.siswa?.nisn || 'N/A'}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs text-gray-500">Lowongan</p>
                        <p className="font-medium text-gray-900">{selectedPenempatan.lowongan?.judul || 'Lowongan tidak tersedia'}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Komponen Penilaian */}
              {selectedPenempatan && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Komponen Penilaian</h2>
                  
                  {renderSlider(
                    'Disiplin',
                    'nilai_disiplin',
                    formData.nilai_disiplin,
                    'Ketepatan waktu, kehadiran, dan kepatuhan terhadap peraturan'
                  )}

                  {renderSlider(
                    'Kerjasama',
                    'nilai_kerjasama',
                    formData.nilai_kerjasama,
                    'Kemampuan bekerja dalam tim dan berkomunikasi dengan rekan kerja'
                  )}

                  {renderSlider(
                    'Inisiatif',
                    'nilai_inisiatif',
                    formData.nilai_inisiatif,
                    'Proaktif dalam mengambil tugas dan memberikan ide'
                  )}

                  {renderSlider(
                    'Kemampuan Teknis',
                    'nilai_teknis',
                    formData.nilai_teknis,
                    'Penguasaan skill teknis yang dibutuhkan dalam pekerjaan'
                  )}

                  {renderSlider(
                    'Komunikasi',
                    'nilai_komunikasi',
                    formData.nilai_komunikasi,
                    'Kemampuan menyampaikan informasi dengan jelas dan efektif'
                  )}
                </div>
              )}

              {/* Komentar */}
              {selectedPenempatan && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Komentar & Catatan</h2>
                  <textarea
                    value={formData.komentar}
                    onChange={(e) => setFormData(prev => ({ ...prev, komentar: e.target.value }))}
                    rows={5}
                    placeholder="Berikan komentar atau catatan untuk siswa..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              )}
            </div>

            {/* Preview Nilai */}
            {selectedPenempatan && (
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Preview Nilai</h2>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Disiplin</span>
                      <span className="font-medium">{formData.nilai_disiplin}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Kerjasama</span>
                      <span className="font-medium">{formData.nilai_kerjasama}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Inisiatif</span>
                      <span className="font-medium">{formData.nilai_inisiatif}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Kemampuan Teknis</span>
                      <span className="font-medium">{formData.nilai_teknis}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Komunikasi</span>
                      <span className="font-medium">{formData.nilai_komunikasi}</span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-600">Nilai Akhir</span>
                      <span className="text-3xl font-bold text-blue-600">{calculateAverage()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600">Grade</span>
                      <span className={`text-2xl font-bold ${
                        grade === 'A' ? 'text-green-600' :
                        grade === 'B' ? 'text-blue-600' :
                        grade === 'C' ? 'text-yellow-600' :
                        grade === 'D' ? 'text-orange-600' : 'text-red-600'
                      }`}>
                        {grade}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600 mb-2">Keterangan Grade:</p>
                    <div className="space-y-1 text-xs">
                      <p><span className="font-medium">A:</span> 90-100 (Sangat Baik)</p>
                      <p><span className="font-medium">B:</span> 80-89 (Baik)</p>
                      <p><span className="font-medium">C:</span> 70-79 (Cukup)</p>
                      <p><span className="font-medium">D:</span> 60-69 (Kurang)</p>
                      <p><span className="font-medium">E:</span> 0-59 (Sangat Kurang)</p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || formData.penempatan_id === 0}
                    className="w-full mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {submitting ? 'Menyimpan...' : 'Simpan Penilaian'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>
      </main>
    </div>
  );
};

export default CreatePenilaian;