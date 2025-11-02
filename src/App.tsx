import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";

import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Unauthorized from "./pages/Unauthorized";
import Users from "./pages/admin/Users";

// Dashboard per role
import SiswaDashboard from "./pages/siswa/Dashboard";
import SiswaProfile from "./pages/siswa/Profile";
import PerusahaanProfile from "./pages/perusahaan/Profile";
import AdminLowongan from "./pages/admin/AdminLowonganMagang";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminPenempatan from "./pages/admin/Penempatan";
import AdminLamaran from "./pages/admin/AdminLamaranMagang";
import PerusahaanDashboard from "./pages/perusahaan/Dashboard";
import GuruDashboard from "./pages/guru/Dashboard";
import AdminPenilaian from "./pages/admin/Penilaian";
import SiswaProfiles from "./pages/admin/SiswaProfiles";
import PerusahaanProfiles from "./pages/admin/PerusahaanProfiles";

// IMPORT LOWONGAN PERUSAHAAN
import LowonganList from "./pages/perusahaan/lowongan/LowonganList";
import CreateLowongan from "./pages/perusahaan/lowongan/CreateLowongan";
import LowonganDetail from "./pages/perusahaan/lowongan/LowonganDetail";
import EditLowongan from "./pages/perusahaan/lowongan/EditLowongan_OLD";

// IMPORT LAMARAN PERUSAHAAN
import LamaranList from "./pages/perusahaan/lamaran/LamaranList";
import LamaranDetail from "./pages/perusahaan/lamaran/LamaranDetail";

// IMPORT PELAMAR PERUSAHAAN - TAMBAHAN BARU
import PelamarList from "./pages/perusahaan/pelamar/PelamarList";
import PelamarDetail from "./pages/perusahaan/pelamar/PelamarDetail";

import SiswaMagangList from '@/pages/perusahaan/siswa-magang/SiswaMagangList';
import SiswaMagangDetail from '@/pages/perusahaan/siswa-magang/SiswaMagangDetail';

// ✅ IMPORT PENILAIAN PERUSAHAAN - TAMBAHKAN INI
import PenilaianList from "./pages/perusahaan/penilaian/PenilaianList";
import CreatePenilaian from "./pages/perusahaan/penilaian/CreatePenilaian";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Protected */}
          {/* Siswa Routes */}
          <Route
            path="/siswa/dashboard"
            element={
              <ProtectedRoute allowedRoles={["siswa"]}>
                <SiswaDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/siswa/profile"
            element={
              <ProtectedRoute allowedRoles={["siswa"]}>
                <SiswaProfile />
              </ProtectedRoute>
            }
          />

          {/* Perusahaan Routes */}
          <Route
            path="/perusahaan/dashboard"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <PerusahaanDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perusahaan/profile"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <PerusahaanProfile />
              </ProtectedRoute>
            }
          />
          
          {/* ROUTES LOWONGAN PERUSAHAAN */}
          <Route
            path="/perusahaan/lowongan"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <LowonganList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perusahaan/lowongan/create"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <CreateLowongan />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perusahaan/lowongan/:id"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <LowonganDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perusahaan/lowongan/:id/edit"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <EditLowongan />
              </ProtectedRoute>
            }
          />

          {/* ROUTES LAMARAN PERUSAHAAN */}
          <Route
            path="/perusahaan/lamaran"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <LamaranList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perusahaan/lamaran/:id"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <LamaranDetail />
              </ProtectedRoute>
            }
          />

          {/* ROUTES SISWA MAGANG PERUSAHAAN */}
          <Route
            path="/perusahaan/siswa-magang"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <SiswaMagangList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perusahaan/siswa-magang/:id"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <SiswaMagangDetail />
              </ProtectedRoute>
            }
          />

          {/* ROUTES PELAMAR PERUSAHAAN */}
          <Route
            path="/perusahaan/pelamar"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <PelamarList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perusahaan/pelamar/:id"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <PelamarDetail />
              </ProtectedRoute>
            }
          />

          {/* ✅ ROUTES PENILAIAN PERUSAHAAN - TAMBAHKAN DI SINI */}
          <Route
            path="/perusahaan/penilaian"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <PenilaianList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perusahaan/penilaian/create"
            element={
              <ProtectedRoute allowedRoles={["perusahaan"]}>
                <CreatePenilaian />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/siswa-profiles"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <SiswaProfiles />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/penilaian"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminPenilaian />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/perusahaan-profiles"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <PerusahaanProfiles />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Users />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/lowongan"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminLowongan />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/lamaran"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminLamaran />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/penempatan"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminPenempatan />
              </ProtectedRoute>
            }
          />

          {/* Guru Routes */}
          <Route
            path="/guru/dashboard"
            element={
              <ProtectedRoute allowedRoles={["guru"]}>
                <GuruDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;