import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';

interface LamaranDetail {
  id: number;
  lowongan_id: number;
  pelamar_id: number;
  status: string;
  tanggal_lamaran: string;
  created_at: string;
  lowongan?: {
    judul: string;
    deskripsi: string;
  };
  pelamar?: {
    nama_lengkap: string;
    email: string;
    telepon: string;
    alamat: string;
    cv_path?: string;
    dokumen_pendukung?: string;
  };
}

const LamaranDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [lamaran, setLamaran] = useState<LamaranDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchLamaranDetail(parseInt(id));
    }
  }, [id]);

  const fetchLamaranDetail = async (lamaranId: number) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/perusahaan/lamaran/${lamaranId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setLamaran(data.data);
      }
    } catch (error) {
      console.error('Error fetching lamaran detail:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (type: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/perusahaan/lamaran/${id}/download/${type}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}_${lamaran?.pelamar?.nama_lengkap || 'document'}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Error downloading document:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  if (!lamaran) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Lamaran tidak ditemukan</p>
          <Link to="/perusahaan/lamaran" className="text-blue-600 hover:text-blue-800 mt-4 inline-block">
            Kembali ke daftar lamaran
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/perusahaan/lamaran')}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Kembali ke Daftar Lamaran
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Detail Lamaran</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informasi Lowongan */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Informasi Lowongan</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Posisi</label>
                  <p className="text-gray-900">{lamaran.lowongan?.judul || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Deskripsi</label>
                  <p className="text-gray-900">{lamaran.lowongan?.deskripsi || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Informasi Pelamar */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Informasi Pelamar</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Nama Lengkap</label>
                  <p className="text-gray-900">{lamaran.pelamar?.nama_lengkap || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Email</label>
                  <p className="text-gray-900">{lamaran.pelamar?.email || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Telepon</label>
                  <p className="text-gray-900">{lamaran.pelamar?.telepon || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Alamat</label>
                  <p className="text-gray-900">{lamaran.pelamar?.alamat || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status & Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Status Lamaran</h2>
              <div className="space-y-4">
                <div>
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                    lamaran.status === 'diterima' ? 'bg-green-100 text-green-800' :
                    lamaran.status === 'ditolak' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {lamaran.status}
                  </span>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Tanggal Lamar</label>
                  <p className="text-gray-900">
                    {new Date(lamaran.tanggal_lamaran).toLocaleDateString('id-ID', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Dokumen */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Dokumen</h2>
              <div className="space-y-3">
                {lamaran.pelamar?.cv_path && (
                  <button
                    onClick={() => handleDownload('cv')}
                    className="w-full flex items-center justify-between p-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <span className="text-sm text-gray-700">CV Pelamar</span>
                    <ArrowDownTrayIcon className="w-4 h-4 text-gray-400" />
                  </button>
                )}
                {lamaran.pelamar?.dokumen_pendukung && (
                  <button
                    onClick={() => handleDownload('dokumen')}
                    className="w-full flex items-center justify-between p-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <span className="text-sm text-gray-700">Dokumen Pendukung</span>
                    <ArrowDownTrayIcon className="w-4 h-4 text-gray-400" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LamaranDetail;