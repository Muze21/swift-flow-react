// src/pages/perusahaan/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Sidebar from '../../components/Sidebar';
import { api } from '../../contexts/AuthContext';

interface DashboardStats {
  total_lowongan: number;
  lowongan_aktif: number;
  lowongan_non_aktif: number;
}

interface PelamarStats {
  total: number;
  pending: number;
  diproses: number;
  interview: number;
  diterima: number;
  ditolak: number;
}

interface ProfileData {
  id: number;
  nama_perusahaan: string;
  alamat: string;
  telepon: string;
  website: string;
  deskripsi: string;
  bidang_industri: string;
  jumlah_karyawan: number;
  logo?: string;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [lowonganStats, setLowonganStats] = useState<DashboardStats>({
    total_lowongan: 0,
    lowongan_aktif: 0,
    lowongan_non_aktif: 0
  });
  const [pelamarStats, setPelamarStats] = useState<PelamarStats>({
    total: 0,
    pending: 0,
    diproses: 0,
    interview: 0,
    diterima: 0,
    ditolak: 0
  });
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      console.log('🔄 Fetching dashboard data...');
      console.log('🔑 Token:', localStorage.getItem('auth_token'));

      // Fetch data secara parallel
      const [profileRes, statsRes, pelamarRes] = await Promise.all([
        api.get('/api/perusahaan/profile'),
        api.get('/api/perusahaan/lowongan/statistics'),
        api.get('/api/perusahaan/pelamar/statistics')
      ]);

      console.log('📊 Profile response:', profileRes.data);
      console.log('📈 Stats response:', statsRes.data);
      console.log('👥 Pelamar response:', pelamarRes.data);

      if (profileRes.data.success) {
        setProfile(profileRes.data.data);
      }

      if (statsRes.data.success) {
        setLowonganStats(statsRes.data.data);
      }

      if (pelamarRes.data.success) {
        setPelamarStats(pelamarRes.data.data);
      }

    } catch (err: any) {
      console.error('❌ Dashboard error:', err);
      setError(err.response?.data?.message || 'Gagal memuat data dashboard');
    } finally {
      setLoading(false);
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
              <p className="text-gray-500">Memuat dashboard...</p>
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
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Dashboard Perusahaan
          </h1>
          <p className="text-gray-600 mt-2">
            Selamat datang, {profile?.nama_perusahaan || user?.name}
          </p>
        </div>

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

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Lowongan */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Lowongan</p>
                <p className="text-2xl font-semibold text-gray-900">{lowonganStats.total_lowongan}</p>
              </div>
            </div>
          </div>

          {/* Lowongan Aktif */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Lowongan Aktif</p>
                <p className="text-2xl font-semibold text-gray-900">{lowonganStats.lowongan_aktif}</p>
              </div>
            </div>
          </div>

          {/* Total Pelamar */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 text-purple-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Pelamar</p>
                <p className="text-2xl font-semibold text-gray-900">{pelamarStats.total}</p>
              </div>
            </div>
          </div>

          {/* Perlu Tindakan */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Perlu Tindakan</p>
                <p className="text-2xl font-semibold text-gray-900">{pelamarStats.pending + pelamarStats.diproses}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions & Status Pelamar */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-4">
              <Link
                to="/perusahaan/lowongan"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="p-2 rounded-full bg-blue-100 text-blue-600 mr-4">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Buat Lowongan Baru</p>
                  <p className="text-sm text-gray-500">Posting lowongan magang baru</p>
                </div>
              </Link>

              <Link
                to="/perusahaan/pelamar"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="p-2 rounded-full bg-green-100 text-green-600 mr-4">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Kelola Pelamar</p>
                  <p className="text-sm text-gray-500">Lihat dan proses lamaran</p>
                </div>
              </Link>

              <Link
                to="/perusahaan/profile"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="p-2 rounded-full bg-purple-100 text-purple-600 mr-4">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Edit Profil</p>
                  <p className="text-sm text-gray-500">Perbarui informasi perusahaan</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Status Pelamar */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Status Pelamar</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Pending</span>
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                  {pelamarStats.pending}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Diproses</span>
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  {pelamarStats.diproses}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Interview</span>
                <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                  {pelamarStats.interview}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Diterima</span>
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                  {pelamarStats.diterima}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Ditolak</span>
                <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">
                  {pelamarStats.ditolak}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Company Info */}
        {profile && (
          <div className="mt-8 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Informasi Perusahaan</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Nama Perusahaan</p>
                <p className="font-medium text-gray-900">{profile.nama_perusahaan}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Bidang Industri</p>
                <p className="font-medium text-gray-900">{profile.bidang_industri || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Jumlah Karyawan</p>
                <p className="font-medium text-gray-900">{profile.jumlah_karyawan || 0} orang</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Website</p>
                <p className="font-medium text-gray-900">{profile.website || '-'}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm text-gray-600">Alamat</p>
                <p className="font-medium text-gray-900">{profile.alamat || '-'}</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;