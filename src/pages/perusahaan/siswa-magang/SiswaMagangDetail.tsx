// src/pages/perusahaan/siswa-magang/SiswaMagangDetail.tsx
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Sidebar from '../../../components/Sidebar';
import { api } from '../../../contexts/AuthContext';

interface SiswaDetail {
  id: number;
  siswa: {
    id: number;
    nisn: string;
    user: {
      name: string;
      email: string;
    };
    jurusan?: string;
    angkatan?: string;
  };
  lowongan: {
    id: number;
    judul: string;
    deskripsi: string;
    lokasi: string;
  } | null;
  tanggal_mulai: string;
  tanggal_selesai: string;
  status: string;
  penilaian_perusahaan?: {
    nilai_disiplin: number;
    nilai_kerjasama: number;
    nilai_inisiatif: number;
    nilai_teknis: number;
    nilai_komunikasi: number;
    komentar: string;
    nilai_akhir: number;
    grade: string;
  };
  created_at: string;
}

const SiswaMagangDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<SiswaDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/perusahaan/penempatan/${id}`);
      
      if (response.data.success) {
        setDetail(response.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memuat detail siswa');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString('id-ID', options);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
      aktif: { bg: 'bg-green-100', text: 'text-green-800', label: 'Aktif' },
      selesai: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Selesai' },
      dibatalkan: { bg: 'bg-red-100', text: 'text-red-800', label: 'Dibatalkan' },
    };

    const config = statusConfig[status] || statusConfig.aktif;
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'text-green-600 bg-green-100';
      case 'B': return 'text-blue-600 bg-blue-100';
      case 'C': return 'text-yellow-600 bg-yellow-100';
      case 'D': return 'text-orange-600 bg-orange-100';
      case 'E': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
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
              <p className="text-gray-500">Memuat data...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar role="perusahaan" />
        <main className="flex-1 ml-64 p-8">
          <Link
            to="/perusahaan/siswa-magang"
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Kembali
          </Link>
          <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded">
            <p className="text-sm text-red-700">{error || 'Data tidak ditemukan'}</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="perusahaan" />
      
      <main className="flex-1 ml-64 p-8">
        <Link
          to="/perusahaan/siswa-magang"
          className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Kembali
        </Link>
        
        <div className="mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Detail Siswa Magang</h1>
              <p className="text-gray-600 mt-2">{detail.siswa.user.name}</p>
            </div>
            {getStatusBadge(detail.status)}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informasi Siswa */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Informasi Siswa</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Nama Lengkap</p>
                  <p className="font-medium text-gray-900">{detail.siswa.user.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">NISN</p>
                  <p className="font-medium text-gray-900">{detail.siswa.nisn}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium text-gray-900">{detail.siswa.user.email}</p>
                </div>
                {detail.siswa.jurusan && (
                  <div>
                    <p className="text-sm text-gray-500">Jurusan</p>
                    <p className="font-medium text-gray-900">{detail.siswa.jurusan}</p>
                  </div>
                )}
                {detail.siswa.angkatan && (
                  <div>
                    <p className="text-sm text-gray-500">Angkatan</p>
                    <p className="font-medium text-gray-900">{detail.siswa.angkatan}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Informasi Penempatan */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Informasi Penempatan</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Posisi Magang</p>
                  <p className="font-medium text-gray-900">{detail.lowongan?.judul || 'Tidak tersedia'}</p>
                </div>
                {detail.lowongan?.lokasi && (
                  <div>
                    <p className="text-sm text-gray-500">Lokasi</p>
                    <p className="font-medium text-gray-900">{detail.lowongan.lokasi}</p>
                  </div>
                )}
                {detail.lowongan?.deskripsi && (
                  <div>
                    <p className="text-sm text-gray-500">Deskripsi</p>
                    <p className="font-medium text-gray-900">{detail.lowongan.deskripsi}</p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <p className="text-sm text-gray-500">Tanggal Mulai</p>
                    <p className="font-medium text-gray-900">{formatDate(detail.tanggal_mulai)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tanggal Selesai</p>
                    <p className="font-medium text-gray-900">{formatDate(detail.tanggal_selesai)}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <div className="mt-1">{getStatusBadge(detail.status)}</div>
                </div>
              </div>
            </div>

            {/* Penilaian */}
            {detail.penilaian_perusahaan ? (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Penilaian</h2>
                  <button
                    onClick={() => navigate(`/perusahaan/penilaian/create?penempatan_id=${detail.id}`)}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    Edit Penilaian
                  </button>
                </div>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Disiplin</span>
                    <div className="flex items-center gap-2">
                      <div className="w-48 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${detail.penilaian_perusahaan.nilai_disiplin}%` }}
                        ></div>
                      </div>
                      <span className="font-medium w-8 text-right">{detail.penilaian_perusahaan.nilai_disiplin}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Kerjasama</span>
                    <div className="flex items-center gap-2">
                      <div className="w-48 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${detail.penilaian_perusahaan.nilai_kerjasama}%` }}
                        ></div>
                      </div>
                      <span className="font-medium w-8 text-right">{detail.penilaian_perusahaan.nilai_kerjasama}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Inisiatif</span>
                    <div className="flex items-center gap-2">
                      <div className="w-48 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${detail.penilaian_perusahaan.nilai_inisiatif}%` }}
                        ></div>
                      </div>
                      <span className="font-medium w-8 text-right">{detail.penilaian_perusahaan.nilai_inisiatif}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Kemampuan Teknis</span>
                    <div className="flex items-center gap-2">
                      <div className="w-48 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${detail.penilaian_perusahaan.nilai_teknis}%` }}
                        ></div>
                      </div>
                      <span className="font-medium w-8 text-right">{detail.penilaian_perusahaan.nilai_teknis}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Komunikasi</span>
                    <div className="flex items-center gap-2">
                      <div className="w-48 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${detail.penilaian_perusahaan.nilai_komunikasi}%` }}
                        ></div>
                      </div>
                      <span className="font-medium w-8 text-right">{detail.penilaian_perusahaan.nilai_komunikasi}</span>
                    </div>
                  </div>
                </div>

                {detail.penilaian_perusahaan.komentar && (
                  <div className="border-t pt-4">
                    <p className="text-sm text-gray-500 mb-2">Komentar</p>
                    <p className="text-gray-900">{detail.penilaian_perusahaan.komentar}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Penilaian</h2>
                <div className="text-center py-8">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="mt-2 text-sm text-gray-500">Belum ada penilaian</p>
                  <button
                    onClick={() => navigate(`/perusahaan/penilaian/create?penempatan_id=${detail.id}`)}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Buat Penilaian
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Kanan */}
          <div className="space-y-6">
            {/* Nilai Akhir */}
            {detail.penilaian_perusahaan && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Nilai Akhir</h3>
                <div className="text-center">
                  <div className="text-5xl font-bold text-blue-600 mb-2">
                    {detail.penilaian_perusahaan.nilai_akhir.toFixed(1)}
                  </div>
                  <div className={`inline-block px-4 py-2 rounded-full text-2xl font-bold ${getGradeColor(detail.penilaian_perusahaan.grade)}`}>
                    {detail.penilaian_perusahaan.grade}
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
              </div>
            )}

            {/* Informasi Tambahan */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Informasi Tambahan</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <div>
                    <p className="text-gray-500">Terdaftar sejak</p>
                    <p className="font-medium text-gray-900">{formatDate(detail.created_at)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-gray-500">Durasi Magang</p>
                    <p className="font-medium text-gray-900">
                      {Math.ceil((new Date(detail.tanggal_selesai).getTime() - new Date(detail.tanggal_mulai).getTime()) / (1000 * 60 * 60 * 24))} hari
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Aksi</h3>
              <div className="space-y-2">
                <button
                  onClick={() => navigate(`/perusahaan/penilaian/create?penempatan_id=${detail.id}`)}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {detail.penilaian_perusahaan ? 'Edit Penilaian' : 'Buat Penilaian'}
                </button>
                <button
                  onClick={() => window.print()}
                  className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cetak Laporan
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SiswaMagangDetail;