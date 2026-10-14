'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import {
  Shield,
  LayoutDashboard,
  Calendar,
  Users,
  CreditCard,
  MessageSquare,
  Settings,
  Sparkles,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  Download,
  Trash2,
  Edit,
  Save,
  Plus,
  RefreshCw,
  LogOut,
  Building2,
  DollarSign,
  TrendingUp,
  FileSpreadsheet,
  Lock,
  Camera,
  Image as ImageIcon,
  ExternalLink,
  Upload,
  HardDrive,
  FolderUp,
  Check,
  AlertTriangle,
} from 'lucide-react';
import {
  Booking,
  Enquiry,
  Hall,
  Package,
  SiteSettings,
  TimeSlot,
  User,
  GalleryItem,
} from '@/types';
import { AuditLog } from '@/lib/db';

function AdminDashboardContent() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [emailInput, setEmailInput] = useState('admin@cvrconvention.com');
  const [passwordInput, setPasswordInput] = useState('admin123');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState<
    'OVERVIEW' | 'BOOKINGS' | 'BLOCKER' | 'ENQUIRIES' | 'PACKAGES' | 'HALLS' | 'GALLERY' | 'SETTINGS' | 'LOGS'
  >('OVERVIEW');

  // Master Data State
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [halls, setHalls] = useState<Hall[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  // Gallery Management State
  const [galleryList, setGalleryList] = useState<GalleryItem[]>([]);
  const [selectedGalleryCategory, setSelectedGalleryCategory] = useState<string | null>(null);
  const [editingPhoto, setEditingPhoto] = useState<GalleryItem | null>(null);
  const [photoForm, setPhotoForm] = useState({
    title: '',
    category: 'MANDAPAM',
    imageUrl: '',
    caption: '',
  });
  const [photoActionLoading, setPhotoActionLoading] = useState(false);
  const [photoSuccessMsg, setPhotoSuccessMsg] = useState('');

  // Device File Upload & Local Storage States
  const [photoSourceMode, setPhotoSourceMode] = useState<'upload' | 'local_storage' | 'url'>('upload');
  const [deviceUploading, setDeviceUploading] = useState(false);
  const [deviceUploadError, setDeviceUploadError] = useState('');
  const [deviceUploadedFileName, setDeviceUploadedFileName] = useState('');
  const [localStoragePhotos, setLocalStoragePhotos] = useState<
    Array<{ id: string; name: string; url: string; dataUrl?: string; date: string; size?: string }>
  >([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Filters & Search
  const [bookingSearch, setBookingSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Maintenance Blocker Form
  const [blockHallId, setBlockHallId] = useState('hall-grand-kalyana');
  const [blockDate, setBlockDate] = useState('2026-10-25');
  const [blockSlot, setBlockSlot] = useState<TimeSlot>('FULL_DAY');
  const [blockReason, setBlockReason] = useState('Annual Chiller & Flooring Maintenance');
  const [blocking, setBlocking] = useState(false);

  // Settings Form State
  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  // Fetch admin data
  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [bookRes, enqRes, hallRes, pkgRes, setRes, galRes] = await Promise.all([
        fetch('/api/bookings'),
        fetch('/api/enquiries'),
        fetch('/api/halls'),
        fetch('/api/packages'),
        fetch('/api/settings'),
        fetch('/api/gallery'),
      ]);

      if (bookRes.ok) setBookings(await bookRes.json());
      if (enqRes.ok) setEnquiries(await enqRes.json());
      if (hallRes.ok) setHalls(await hallRes.json());
      if (pkgRes.ok) setPackages(await pkgRes.json());
      if (setRes.ok) {
        const s = await setRes.json();
        setSettings(s);
        setSettingsForm(s);
      }
      if (galRes.ok) {
        const gData = await galRes.json();
        if (gData.success && Array.isArray(gData.gallery)) {
          setGalleryList(gData.gallery);
        }
      }
    } catch (err) {
      console.error('Failed to load admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check if previously logged in this session
    const stored = sessionStorage.getItem('cvr_admin_auth');
    if (stored) {
      setIsAuthenticated(true);
      setCurrentUser(JSON.parse(stored));
      loadAdminData();
    }

    // Load device local storage photo library
    try {
      const savedPhotos = localStorage.getItem('cvr_device_gallery_photos');
      if (savedPhotos) {
        setLocalStoragePhotos(JSON.parse(savedPhotos));
      }
    } catch (e) {
      console.error('Error reading photos from localStorage', e);
    }
  }, []);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoggingIn(true);
    setLoginError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput, password: passwordInput }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        setCurrentUser(data.user);
        sessionStorage.setItem('cvr_admin_auth', JSON.stringify(data.user));
        loadAdminData();
      } else {
        setLoginError(data.error || 'Invalid credentials');
      }
    } catch {
      setLoginError('Login server unreachable');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('cvr_admin_auth');
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  // Status updates
  const handleUpdateBookingStatus = async (id: string, status: string, paymentStatus?: string) => {
    try {
      const payload: any = { bookingStatus: status };
      if (paymentStatus) payload.paymentStatus = paymentStatus;

      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        loadAdminData();
      }
    } catch (err) {
      console.error('Failed to update booking status', err);
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this booking?')) return;
    try {
      const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
      if (res.ok) {
        loadAdminData();
      }
    } catch (err) {
      console.error('Failed to delete booking', err);
    }
  };

  // Block Maintenance Date
  const handleBlockMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    setBlocking(true);
    try {
      const payload = {
        hallId: blockHallId,
        hallName: halls.find((h) => h.id === blockHallId)?.name || 'Grand Kalyana Mandapam',
        customerName: 'MAINTENANCE / BLOCKED',
        customerEmail: 'admin@cvrconvention.com',
        customerPhone: '+91 94402 58592',
        eventType: 'Maintenance / Admin Hold',
        eventDate: blockDate,
        timeSlot: blockSlot,
        guestCount: 0,
        selectedServices: [],
        pricing: {
          hallBasePrice: 0,
          packagePrice: 0,
          servicesTotal: 0,
          subtotal: 0,
          discountAmount: 0,
          taxableAmount: 0,
          gstPercent: 0,
          gstAmount: 0,
          grandTotal: 0,
          advanceRequired: 0,
          advancePaid: 0,
          balanceRemaining: 0,
        },
        bookingStatus: 'BLOCKED' as const,
        paymentStatus: 'PAID' as const,
        customerNotes: blockReason,
      };

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        alert('Date slot successfully blocked for maintenance!');
        loadAdminData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to block slot');
      }
    } catch (err: any) {
      alert('Error blocking date: ' + err.message);
    } finally {
      setBlocking(false);
    }
  };

  // Update Enquiry Status
  const handleUpdateEnquiry = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/enquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) loadAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  // Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    setSavingSettings(true);
    setSettingsSavedMsg(false);

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsForm),
      });

      if (res.ok) {
        const updated = await res.json();
        setSettings(updated);
        setSettingsSavedMsg(true);
        setTimeout(() => setSettingsSavedMsg(false), 2500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingSettings(false);
    }
  };

  // CSV Report Export
  const exportBookingsToCSV = () => {
    const headers = [
      'Booking Number',
      'Customer Name',
      'Phone',
      'Email',
      'Event Type',
      'Hall Name',
      'Event Date',
      'Time Slot',
      'Guests',
      'Grand Total (INR)',
      'Advance Paid',
      'Balance Due',
      'Status',
      'Payment Status',
    ];

    const rows = bookings.map((b) => [
      b.bookingNumber,
      `"${b.customerName}"`,
      b.customerPhone,
      b.customerEmail,
      `"${b.eventType}"`,
      `"${b.hallName}"`,
      b.eventDate,
      b.timeSlot,
      b.guestCount,
      b.pricing.grandTotal,
      b.pricing.advancePaid,
      b.pricing.balanceRemaining,
      b.bookingStatus,
      b.paymentStatus,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `CVR_Convention_Bookings_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Metrics Calculations
  const totalBookings = bookings.length;
  const confirmedBookings = bookings.filter((b) => b.bookingStatus === 'CONFIRMED');
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + (b.pricing?.advancePaid || 0), 0);
  const potentialRevenue = confirmedBookings.reduce((sum, b) => sum + (b.pricing?.grandTotal || 0), 0);
  const pendingEnquiries = enquiries.filter((e) => e.status === 'NEW').length;

  // Filtered Bookings
  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== 'ALL' && b.bookingStatus !== statusFilter) return false;
    if (bookingSearch.trim()) {
      const q = bookingSearch.toLowerCase();
      return (
        b.bookingNumber.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerPhone.includes(q) ||
        b.eventType.toLowerCase().includes(q)
      );
    }
    return true;
  });


  // Unified Add & Replace Photo Studio Handlers
  const openEditPhotoInStudio = (photo: GalleryItem) => {
    setEditingPhoto(photo);
    setPhotoForm({
      title: photo.title,
      category: photo.category,
      imageUrl: photo.imageUrl,
      caption: photo.caption || '',
    });
    setPhotoSourceMode('upload');
    setPhotoSuccessMsg('');
    setDeviceUploadError('');
    setDeviceUploadedFileName('');
    const studio = document.getElementById('gallery-add-replace-studio');
    if (studio) {
      studio.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const cancelStudioEdit = () => {
    setEditingPhoto(null);
    setPhotoForm({
      title: '',
      category: selectedGalleryCategory && selectedGalleryCategory !== 'ALL' ? selectedGalleryCategory : 'MANDAPAM',
      imageUrl: '',
      caption: '',
    });
    setPhotoSuccessMsg('');
    setDeviceUploadError('');
    setDeviceUploadedFileName('');
  };

  const handleDeviceFileUpload = async (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setDeviceUploadError('Please choose a valid image file (JPG, PNG, WEBP, GIF).');
      return;
    }

    setDeviceUploading(true);
    setDeviceUploadError('');
    setDeviceUploadedFileName(file.name);

    // Instant local preview via FileReader
    const reader = new FileReader();
    reader.onload = async (event) => {
      const previewDataUrl = event.target?.result as string;

      // Auto-populate title if empty
      if (!photoForm.title) {
        const cleanTitle = file.name
          .replace(/\.[^/.]+$/, '')
          .replace(/[_-]/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
        setPhotoForm((prev) => ({ ...prev, title: cleanTitle }));
      }

      // Immediately display image in preview & form
      setPhotoForm((prev) => ({ ...prev, imageUrl: previewDataUrl }));

      // Send to /api/upload
      try {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();

        let finalUrl = previewDataUrl;
        if (res.ok && data.success && data.url) {
          finalUrl = data.url;
          setPhotoForm((prev) => ({ ...prev, imageUrl: data.url }));
        }

        // Save to browser localStorage library
        const newLocalItem = {
          id: 'dev-' + Date.now(),
          name: file.name,
          url: finalUrl,
          dataUrl: previewDataUrl,
          date: new Date().toLocaleDateString(),
          size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        };

        const updatedLocal = [newLocalItem, ...localStoragePhotos.filter((p) => p.name !== file.name)].slice(0, 20);
        setLocalStoragePhotos(updatedLocal);
        try {
          localStorage.setItem('cvr_device_gallery_photos', JSON.stringify(updatedLocal));
        } catch {
          // If storage quota exceeded for base64 data, store without dataUrl
          const leanLocal = updatedLocal.map((item) => ({ ...item, dataUrl: undefined }));
          localStorage.setItem('cvr_device_gallery_photos', JSON.stringify(leanLocal));
        }

        setPhotoSuccessMsg('Photo uploaded from device successfully!');
        setTimeout(() => setPhotoSuccessMsg(''), 3000);
      } catch {
        setDeviceUploadError('Server upload failed, using high-resolution local preview.');
      } finally {
        setDeviceUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectFromLocalStorage = (item: { name: string; url: string; dataUrl?: string }) => {
    const targetUrl = item.url || item.dataUrl || '';
    setPhotoForm((prev) => ({
      ...prev,
      imageUrl: targetUrl,
      title: prev.title || item.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '),
    }));
    setDeviceUploadedFileName(item.name);
    setPhotoSuccessMsg(`Selected "${item.name}" from device local storage`);
    setTimeout(() => setPhotoSuccessMsg(''), 2500);
  };

  const handleDeleteFromLocalStorage = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = localStoragePhotos.filter((p) => p.id !== id);
    setLocalStoragePhotos(updated);
    try {
      localStorage.setItem('cvr_device_gallery_photos', JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearLocalStorage = () => {
    if (!window.confirm('Clear all photos stored in device local storage?')) return;
    setLocalStoragePhotos([]);
    localStorage.removeItem('cvr_device_gallery_photos');
  };

  const handleSavePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhotoActionLoading(true);
    setPhotoSuccessMsg('');

    try {
      if (editingPhoto) {
        const res = await fetch(`/api/gallery/${editingPhoto.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(photoForm),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setPhotoSuccessMsg('Photo updated & replaced successfully!');
          setTimeout(() => {
            setEditingPhoto(null);
            setPhotoForm({
              title: '',
              category: selectedGalleryCategory || 'MANDAPAM',
              imageUrl: '',
              caption: '',
            });
            setPhotoSuccessMsg('');
            loadAdminData();
          }, 1000);
        } else {
          alert(data.error || 'Failed to update photo');
        }
      } else {
        const res = await fetch('/api/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(photoForm),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setPhotoSuccessMsg('New photo published to gallery successfully!');
          setTimeout(() => {
            setPhotoForm({
              title: '',
              category: selectedGalleryCategory || 'MANDAPAM',
              imageUrl: '',
              caption: '',
            });
            setPhotoSuccessMsg('');
            loadAdminData();
          }, 1000);
        } else {
          alert(data.error || 'Failed to add photo');
        }
      }
    } catch (err) {
      console.error('Gallery save error:', err);
      alert('Error connecting to gallery service');
    } finally {
      setPhotoActionLoading(false);
    }
  };

  const handleDeletePhoto = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete "${title}" from the website gallery?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/gallery/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        setGalleryList((prev) => prev.filter((p) => p.id !== id));
      } else {
        alert(data.error || 'Failed to delete photo');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting photo');
    }
  };

  const handleResetGallery = async () => {
    if (
      !window.confirm(
        'Reset all gallery photos to original seed photos? Any custom photos will be replaced.'
      )
    ) {
      return;
    }

    try {
      const res = await fetch('/api/gallery/reset', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setGalleryList(data.gallery || []);
        alert('Gallery photos restored to default seed catalog!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Login Screen if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-white">
        <div className="max-w-md w-full bg-slate-900 border border-amber-500/30 rounded-3xl p-8 shadow-2xl relative space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20 text-slate-950 font-bold">
              <Shield className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-serif font-bold text-white">CVR Admin Portal</h1>
            <p className="text-xs text-slate-400">
              Executive Management & Booking Operations
            </p>
          </div>

          {/* Quick Demo 1-Click Credentials Banner */}
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-2">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Demo Quick Login Available</span>
            </div>
            <p className="text-[11px] text-slate-300">
              For today&apos;s presentation, tap below to authenticate immediately:
            </p>
            <button
              type="button"
              onClick={() => {
                setEmailInput('admin@cvrconvention.com');
                setPasswordInput('admin123');
                setTimeout(() => handleLogin(), 50);
              }}
              className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all"
            >
              1-Click Instant Demo Login
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-400 font-medium">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all"
            >
              {loggingIn ? 'Authenticating...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="text-center pt-2">
            <Link href="/" className="text-xs text-slate-400 hover:text-white transition-colors">
              ← Return to Main Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      {/* Top Admin Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center font-bold text-slate-950 text-xs">
            CVR
          </div>
          <div>
            <h2 className="font-serif font-bold text-white text-base">
              {settings?.name || 'CVR Convention Hall'} Admin
            </h2>
            <p className="text-[10px] text-amber-400 uppercase tracking-widest">
              Executive Console • Tangutur
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 hover:text-white"
          >
            <span>View Public Site</span>
          </Link>

          <button
            onClick={loadAdminData}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
            title="Refresh Database"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-900/60 text-xs text-rose-300"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Admin Workspace with Sidebar Navigation */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Navigation Sidebar */}
        <aside className="w-full md:w-64 bg-slate-900/60 border-r border-slate-800 p-4 space-y-1 shrink-0">
          {[
            { id: 'OVERVIEW', label: 'KPI Overview', icon: LayoutDashboard },
            { id: 'BOOKINGS', label: 'Manage Bookings', icon: Calendar, badge: bookings.length },
            { id: 'BLOCKER', label: 'Slot Blocker / Maint.', icon: Lock },
            { id: 'ENQUIRIES', label: 'Enquiries & Leads', icon: MessageSquare, badge: pendingEnquiries },
            { id: 'PACKAGES', label: 'Packages & Rates', icon: Sparkles },
            { id: 'HALLS', label: 'Halls & Spaces', icon: Building2 },
            { id: 'GALLERY', label: 'Photo & Media Gallery', icon: Camera, badge: galleryList.length },
            { id: 'SETTINGS', label: 'Business Settings', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-slate-950 text-amber-400' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-6 mt-6 border-t border-slate-800/80">
            <button
              onClick={exportBookingsToCSV}
              className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold flex items-center justify-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export CSV Report</span>
            </button>
          </div>
        </aside>

        {/* Content Pane */}
        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-8 animate-in fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl font-serif font-bold text-white">Business Intelligence & KPIs</h1>
                  <p className="text-xs text-slate-400">Real-time performance metrics for CVR Convention Hall</p>
                </div>
                <button
                  onClick={exportBookingsToCSV}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase flex items-center gap-1.5 shadow"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Revenue CSV</span>
                </button>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs uppercase font-semibold">Total Bookings</span>
                    <Calendar className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-3xl font-serif font-bold text-white">{totalBookings}</div>
                  <div className="text-[11px] text-emerald-400 mt-1">
                    {confirmedBookings.length} Confirmed Events
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs uppercase font-semibold">Advance Collected</span>
                    <DollarSign className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-3xl font-serif font-bold text-white">
                    ₹{totalRevenue.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Verified online & bank receipts</div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs uppercase font-semibold">Contracted Value</span>
                    <TrendingUp className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="text-3xl font-serif font-bold text-white">
                    ₹{potentialRevenue.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Full booked pipeline revenue</div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs uppercase font-semibold">New Enquiries</span>
                    <MessageSquare className="w-4 h-4 text-rose-400" />
                  </div>
                  <div className="text-3xl font-serif font-bold text-white">{pendingEnquiries}</div>
                  <div className="text-[11px] text-rose-300 mt-1">Awaiting manager callback</div>
                </div>
              </div>

              {/* Upcoming Bookings Quick Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-serif font-bold text-lg text-white">Upcoming Events Schedule</h3>
                  <button
                    onClick={() => setActiveTab('BOOKINGS')}
                    className="text-xs text-amber-400 hover:text-amber-300 font-semibold"
                  >
                    View All →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 uppercase">
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Customer</th>
                        <th className="py-2.5 px-3">Event</th>
                        <th className="py-2.5 px-3">Hall</th>
                        <th className="py-2.5 px-3">Amount</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {bookings.slice(0, 5).map((b) => (
                        <tr key={b.id} className="hover:bg-slate-800/40">
                          <td className="py-3 px-3 font-mono font-bold text-amber-300">
                            {b.eventDate} ({b.timeSlot})
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-semibold text-white">{b.customerName}</div>
                            <div className="text-[10px] text-slate-500">{b.customerPhone}</div>
                          </td>
                          <td className="py-3 px-3">{b.eventType}</td>
                          <td className="py-3 px-3 text-slate-400">{b.hallName.split('(')[0]}</td>
                          <td className="py-3 px-3 font-mono font-semibold text-white">
                            ₹{b.pricing.grandTotal.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                b.bookingStatus === 'CONFIRMED'
                                  ? 'bg-emerald-950 text-emerald-400'
                                  : b.bookingStatus === 'PENDING'
                                  ? 'bg-amber-950 text-amber-400'
                                  : 'bg-rose-950 text-rose-400'
                              }`}
                            >
                              {b.bookingStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: BOOKINGS MANAGEMENT */}
          {activeTab === 'BOOKINGS' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl font-serif font-bold text-white">Booking Management</h1>
                  <p className="text-xs text-slate-400">Approve, confirm, reschedule, or cancel reservations</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={exportBookingsToCSV}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV Export</span>
                  </button>
                  <Link
                    href="/book"
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase"
                  >
                    + Add Booking
                  </Link>
                </div>
              </div>

              {/* Search & Filter Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-slate-900 p-4 rounded-2xl border border-slate-800">
                <div className="sm:col-span-8 relative">
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search by customer name, phone, booking ID..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white pl-9 focus:outline-none focus:border-amber-400"
                  />
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                </div>

                <div className="sm:col-span-4 flex gap-1">
                  {['ALL', 'CONFIRMED', 'PENDING', 'CANCELLED'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                        statusFilter === st
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-950 text-slate-400 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bookings Full Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase">
                        <th className="py-3 px-4">Ref #</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Event & Hall</th>
                        <th className="py-3 px-4">Date & Slot</th>
                        <th className="py-3 px-4">Total & Paid</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-300">
                      {filteredBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-800/30">
                          <td className="py-3 px-4 font-mono font-bold text-amber-400">
                            {b.bookingNumber}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-white">{b.customerName}</div>
                            <div className="text-[10px] text-slate-400">{b.customerPhone}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-slate-200">{b.eventType}</div>
                            <div className="text-[10px] text-slate-500">{b.hallName}</div>
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-200">
                            <div>{b.eventDate}</div>
                            <div className="text-[10px] text-amber-400">{b.timeSlot}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-white">
                              ₹{b.pricing.grandTotal.toLocaleString('en-IN')}
                            </div>
                            <div className="text-[10px] text-emerald-400">
                              Paid: ₹{b.pricing.advancePaid.toLocaleString('en-IN')}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="space-y-1">
                              <span
                                className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                                  b.bookingStatus === 'CONFIRMED'
                                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                                    : b.bookingStatus === 'PENDING'
                                    ? 'bg-amber-950 text-amber-400 border border-amber-500/30'
                                    : 'bg-rose-950 text-rose-400 border border-rose-500/30'
                                }`}
                              >
                                {b.bookingStatus}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {b.bookingStatus === 'PENDING' && (
                                <button
                                  onClick={() => handleUpdateBookingStatus(b.id, 'CONFIRMED', 'PAID')}
                                  title="Approve & Confirm"
                                  className="p-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-400"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                              )}
                              {b.bookingStatus === 'CONFIRMED' && (
                                <button
                                  onClick={() => handleUpdateBookingStatus(b.id, 'CANCELLED')}
                                  title="Cancel Booking"
                                  className="p-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 text-rose-400"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteBooking(b.id)}
                                title="Delete"
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SLOT BLOCKER / MAINTENANCE */}
          {activeTab === 'BLOCKER' && (
            <div className="space-y-6 max-w-2xl animate-in fade-in">
              <div>
                <h1 className="text-2xl font-serif font-bold text-white">Date Slot Blocker & Maintenance Hold</h1>
                <p className="text-xs text-slate-400">
                  Block dates for electrical work, deep cleaning, private owner events, or renovation. Prevents public online bookings.
                </p>
              </div>

              <form
                onSubmit={handleBlockMaintenance}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Select Hall / Venue Space
                  </label>
                  <select
                    value={blockHallId}
                    onChange={(e) => setBlockHallId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                  >
                    {halls.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Date to Block
                    </label>
                    <input
                      type="date"
                      required
                      value={blockDate}
                      onChange={(e) => setBlockDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none [color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Time Slot
                    </label>
                    <select
                      value={blockSlot}
                      onChange={(e) => setBlockSlot(e.target.value as TimeSlot)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    >
                      <option value="FULL_DAY">Full Day (24 hrs hold)</option>
                      <option value="MORNING">Morning Only (6 AM - 2 PM)</option>
                      <option value="EVENING">Evening Only (4 PM - 11 PM)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Reason for Hold
                  </label>
                  <input
                    type="text"
                    required
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    placeholder="e.g. Generator AMC inspection & hall sanitation"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={blocking}
                  className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg transition-all"
                >
                  {blocking ? 'Applying Hold...' : 'Lock Date Slot as Blocked'}
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: ENQUIRIES CRM */}
          {activeTab === 'ENQUIRIES' && (
            <div className="space-y-6 animate-in fade-in">
              <div>
                <h1 className="text-2xl font-serif font-bold text-white">Customer Enquiries & Lead Pipeline</h1>
                <p className="text-xs text-slate-400">Incoming inquiries from website visitors for quotation</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            enq.status === 'NEW'
                              ? 'bg-rose-950 text-rose-300'
                              : enq.status === 'CONTACTED'
                              ? 'bg-amber-950 text-amber-300'
                              : 'bg-emerald-950 text-emerald-300'
                          }`}
                        >
                          {enq.status}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {new Date(enq.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <h3 className="font-serif font-bold text-base text-white">{enq.name}</h3>
                      <div className="text-xs text-amber-400 font-medium mt-0.5">{enq.phone}</div>
                      <div className="text-xs text-slate-400">{enq.email}</div>

                      <div className="mt-3 p-3 rounded-xl bg-slate-950 text-xs text-slate-300 italic border border-slate-800">
                        &ldquo;{enq.message}&rdquo;
                      </div>

                      <div className="mt-2 text-[11px] text-slate-400 space-y-0.5">
                        <div>
                          Event: <strong className="text-white">{enq.eventType}</strong>
                        </div>
                        {enq.tentativeDate && <div>Tentative Date: {enq.tentativeDate}</div>}
                        {enq.guestCount && <div>Guests: {enq.guestCount}</div>}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                      <a
                        href={`tel:${enq.phone}`}
                        className="flex-1 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-center text-xs font-semibold text-slate-200"
                      >
                        Call
                      </a>
                      <a
                        href={`https://wa.me/${enq.phone.replace(/\D/g, '')}?text=Hello%20${encodeURIComponent(enq.name)},%20regarding%20your%20inquiry%20for%20CVR%20Convention%20Hall`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-center text-xs font-bold text-white"
                      >
                        WhatsApp
                      </a>
                      <button
                        onClick={() => handleUpdateEnquiry(enq.id, 'CONVERTED')}
                        title="Mark Converted"
                        className="p-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: PACKAGES */}
          {activeTab === 'PACKAGES' && (
            <div className="space-y-6 animate-in fade-in">
              <div>
                <h1 className="text-2xl font-serif font-bold text-white">Event Packages & Inclusions</h1>
                <p className="text-xs text-slate-400">Configure base pricing and package bundles</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {packages.map((pkg) => (
                  <div key={pkg.id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                          {pkg.badge || 'Package'}
                        </span>
                        <h3 className="font-serif font-bold text-lg text-white">{pkg.name}</h3>
                      </div>
                      <div className="text-xl font-serif font-bold text-amber-400">
                        ₹{pkg.price.toLocaleString('en-IN')}
                      </div>
                    </div>

                    <p className="text-xs text-slate-400">{pkg.description}</p>

                    <div className="space-y-1.5 pt-2 border-t border-slate-800">
                      <span className="text-[10px] uppercase font-bold text-slate-400">Included Services:</span>
                      {pkg.includedServices.map((s, idx) => (
                        <div key={idx} className="text-xs text-slate-300 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                          <span>{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: HALLS */}
          {activeTab === 'HALLS' && (
            <div className="space-y-6 animate-in fade-in">
              <div>
                <h1 className="text-2xl font-serif font-bold text-white">Convention Halls & Venues</h1>
                <p className="text-xs text-slate-400">Manage seating capacities, dining areas, and base rental slabs</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {halls.map((h) => (
                  <div key={h.id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                    <h3 className="font-serif font-bold text-lg text-white">{h.name}</h3>
                    <p className="text-xs text-slate-400">{h.tagline}</p>
                    <div className="space-y-1 text-xs text-slate-300">
                      <div>Area: {h.areaSqFt.toLocaleString('en-IN')} sq.ft ({h.dimensions})</div>
                      <div>Seating: {h.capacitySeated} | Floating: {h.capacityFloating}</div>
                      <div>Dining: {h.diningCapacity} Seated</div>
                      <div className="text-amber-400 font-bold pt-1">
                        Morning: ₹{h.basePriceMorning.toLocaleString('en-IN')} | Full Day: ₹{h.basePriceFullDay.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: SETTINGS */}
          {activeTab === 'SETTINGS' && settingsForm && (
            <form onSubmit={handleSaveSettings} className="space-y-6 max-w-3xl animate-in fade-in">
              <div>
                <h1 className="text-2xl font-serif font-bold text-white">Platform & Business Settings</h1>
                <p className="text-xs text-slate-400">
                  Update convention hall name, contact numbers, address, and booking tax rates
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Website / Hall Name
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.name}
                      onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Tagline
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.tagline}
                      onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Primary Phone
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.phone}
                      onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      WhatsApp Number
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.whatsapp}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Complete Address
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Advance Token Required (%)
                    </label>
                    <input
                      type="number"
                      required
                      min="5"
                      max="100"
                      value={settingsForm.advancePercentage}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, advancePercentage: parseInt(e.target.value, 10) })
                      }
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      GST Rate (%)
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      max="28"
                      value={settingsForm.gstPercentage}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, gstPercentage: parseInt(e.target.value, 10) })
                      }
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>

                {settingsSavedMsg && (
                  <div className="p-3 rounded-xl bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Business settings updated successfully!</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg transition-all"
                >
                  {savingSettings ? 'Saving Settings...' : 'Save Configuration Changes'}
                </button>
              </div>
            </form>
          )}

          {/* TAB 8: PHOTOS & MEDIA GALLERY MANAGER */}
          {activeTab === 'GALLERY' && (
            <div className="space-y-8">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-serif font-bold text-white">
                      Visual Showcase & Gallery Manager
                    </h1>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold">
                      {galleryList.length} Photos Live
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Manage all photographs displayed on the website gallery. Add new photos or select and replace any photo in real-time.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleResetGallery}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-400/50 text-xs font-semibold text-slate-300 hover:text-white transition-all"
                    title="Restore default photos"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                    <span>Reset Defaults</span>
                  </button>
                </div>
              </div>

              {/* SECTION 1: UNIFIED ADD & REPLACE STUDIO (AT THE SAME LOCATION) */}
              <div
                id="gallery-add-replace-studio"
                className={`rounded-3xl border p-6 sm:p-8 shadow-2xl transition-all ${
                  editingPhoto
                    ? 'bg-amber-950/20 border-amber-400 ring-2 ring-amber-400/30'
                    : 'bg-slate-900/90 border-slate-800'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold shadow-lg ${
                        editingPhoto
                          ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950'
                          : 'bg-gradient-to-br from-emerald-400 to-emerald-600 text-slate-950'
                      }`}
                    >
                      {editingPhoto ? <Edit className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-serif font-bold text-white">
                          {editingPhoto
                            ? `Replace / Edit Photo: "${editingPhoto.title}"`
                            : 'Add New Photo to Website Gallery'}
                        </h2>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            editingPhoto
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          }`}
                        >
                          {editingPhoto ? 'Replace Mode' : 'Add Mode'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        {editingPhoto
                          ? 'Modify image URL, category, or title below to update this photo live on the website.'
                          : 'Use this studio to publish new high-definition photographs to your website gallery.'}
                      </p>
                    </div>
                  </div>

                  {editingPhoto && (
                    <button
                      type="button"
                      onClick={cancelStudioEdit}
                      className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-all"
                    >
                      <XCircle className="w-3.5 h-3.5 text-rose-400" />
                      <span>Cancel & Switch to Add New</span>
                    </button>
                  )}
                </div>

                <form onSubmit={handleSavePhoto} className="space-y-5">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left 2 Cols: Form Inputs & Image Source Tabs */}
                    <div className="lg:col-span-2 space-y-4">
                      {/* Photo Title & Category */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                            Photo Title *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Grand Kalyana Mandapam Stage"
                            value={photoForm.title}
                            onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                            Category *
                          </label>
                          <select
                            value={photoForm.category}
                            onChange={(e) => setPhotoForm({ ...photoForm, category: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                          >
                            <option value="MANDAPAM">Royal Mandapam</option>
                            <option value="STAGE">Stage & Reception</option>
                            <option value="DINING">Dining Plaza</option>
                            <option value="SUITES">Suites & Dressing</option>
                            <option value="EXTERIOR">Exterior & Campus</option>
                          </select>
                        </div>
                      </div>

                      {/* Image Source Mode Selector Tabs */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                            Choose Image Source for {editingPhoto ? 'Replacement' : 'Upload'} *
                          </label>
                          <span className="text-[11px] text-amber-400/90 font-medium">
                            {editingPhoto ? '⚡ Replaces existing image' : '✨ Adds new image to website'}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
                          <button
                            type="button"
                            onClick={() => setPhotoSourceMode('upload')}
                            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                              photoSourceMode === 'upload'
                                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md'
                                : 'text-slate-400 hover:text-white hover:bg-slate-900'
                            }`}
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload from Device</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPhotoSourceMode('local_storage')}
                            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all relative ${
                              photoSourceMode === 'local_storage'
                                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md'
                                : 'text-slate-400 hover:text-white hover:bg-slate-900'
                            }`}
                          >
                            <HardDrive className="w-3.5 h-3.5" />
                            <span>Local Storage</span>
                            {localStoragePhotos.length > 0 && (
                              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-slate-900 text-amber-300 border border-amber-400/30 text-[10px]">
                                {localStoragePhotos.length}
                              </span>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setPhotoSourceMode('url')}
                            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                              photoSourceMode === 'url'
                                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md'
                                : 'text-slate-400 hover:text-white hover:bg-slate-900'
                            }`}
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>URL & Presets</span>
                          </button>
                        </div>
                      </div>

                      {/* MODE 1: UPLOAD FROM DEVICE */}
                      {photoSourceMode === 'upload' && (
                        <div className="space-y-3">
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                handleDeviceFileUpload(e.target.files[0]);
                              }
                            }}
                          />

                          <div
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDragActive(true);
                            }}
                            onDragLeave={() => setDragActive(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setDragActive(false);
                              if (e.dataTransfer.files?.[0]) {
                                handleDeviceFileUpload(e.dataTransfer.files[0]);
                              }
                            }}
                            onClick={() => fileInputRef.current?.click()}
                            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                              dragActive
                                ? 'border-amber-400 bg-amber-500/15 scale-[1.01]'
                                : 'border-slate-700 hover:border-amber-400/70 bg-slate-950/70 hover:bg-slate-950'
                            }`}
                          >
                            <div className="flex flex-col items-center justify-center space-y-2">
                              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shadow-lg">
                                <FolderUp className="w-6 h-6 animate-pulse" />
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-white">
                                  {deviceUploading
                                    ? 'Uploading & Processing Image from Device...'
                                    : 'Click to Upload from Device or Drag & Drop'}
                                </p>
                                <p className="text-xs text-slate-400 mt-0.5">
                                  Select JPG, PNG, WEBP, or GIF from your phone or PC. Automatically saved to Local Storage.
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={deviceUploading}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  fileInputRef.current?.click();
                                }}
                                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs shadow-md hover:from-amber-400 hover:to-amber-500 active:scale-95 transition-all"
                              >
                                <Upload className="w-4 h-4" />
                                <span>Browse Device Files</span>
                              </button>
                            </div>
                          </div>

                          {deviceUploadedFileName && (
                            <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 text-xs flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span>
                                  Active Device File: <strong>{deviceUploadedFileName}</strong>
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="text-[11px] underline text-emerald-200 hover:text-white"
                              >
                                Choose Another File
                              </button>
                            </div>
                          )}

                          {deviceUploadError && (
                            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-300 text-xs flex items-center gap-2">
                              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                              <span>{deviceUploadError}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* MODE 2: PICK FROM DEVICE LOCAL STORAGE */}
                      {photoSourceMode === 'local_storage' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-400">
                              Device Local Storage Library ({localStoragePhotos.length} photos saved)
                            </span>
                            {localStoragePhotos.length > 0 && (
                              <button
                                type="button"
                                onClick={handleClearLocalStorage}
                                className="text-rose-400 hover:text-rose-300 underline text-[11px]"
                              >
                                Clear Local Storage
                              </button>
                            )}
                          </div>

                          {localStoragePhotos.length === 0 ? (
                            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 text-center space-y-2">
                              <HardDrive className="w-8 h-8 text-slate-600 mx-auto" />
                              <p className="text-xs text-slate-300 font-semibold">
                                No photos stored in device local storage yet
                              </p>
                              <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                                When you upload photos from this device, they are automatically stored in your local storage library for fast 1-click adding and replacing!
                              </p>
                              <button
                                type="button"
                                onClick={() => {
                                  setPhotoSourceMode('upload');
                                  fileInputRef.current?.click();
                                }}
                                className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-300 text-xs font-semibold transition-all"
                              >
                                <Upload className="w-3.5 h-3.5" />
                                <span>Upload First Photo from Device →</span>
                              </button>
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-60 overflow-y-auto pr-1">
                              {localStoragePhotos.map((item) => {
                                const isSelected = photoForm.imageUrl === (item.url || item.dataUrl);
                                return (
                                  <div
                                    key={item.id}
                                    onClick={() => handleSelectFromLocalStorage(item)}
                                    className={`group relative rounded-xl border p-2 bg-slate-950 transition-all cursor-pointer ${
                                      isSelected
                                        ? 'border-amber-400 ring-2 ring-amber-400/40 bg-amber-500/10'
                                        : 'border-slate-800 hover:border-amber-400/60 hover:bg-slate-900'
                                    }`}
                                  >
                                    <div className="relative aspect-[16/10] rounded-lg overflow-hidden bg-black mb-1.5">
                                      <img
                                        src={item.url || item.dataUrl}
                                        alt={item.name}
                                        className="w-full h-full object-cover"
                                      />
                                      {isSelected && (
                                        <div className="absolute inset-0 bg-amber-950/70 flex items-center justify-center">
                                          <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-bold text-[10px] shadow">
                                            ✓ Selected
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                    <p className="text-[11px] font-semibold text-white truncate" title={item.name}>
                                      {item.name}
                                    </p>
                                    <div className="flex items-center justify-between text-[9px] text-slate-400 mt-0.5">
                                      <span>{item.date}</span>
                                      <span>{item.size || ''}</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={(e) => handleDeleteFromLocalStorage(item.id, e)}
                                      className="absolute top-1.5 right-1.5 p-1 rounded-md bg-slate-950/80 text-slate-400 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                      title="Remove from device storage"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {/* MODE 3: IMAGE URL & PRESET PICKERS */}
                      {photoSourceMode === 'url' && (
                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                              Image URL / Public Path *
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. /images/hero_mandapam.jpg or https://images.unsplash.com/..."
                              value={photoForm.imageUrl}
                              onChange={(e) => {
                                setPhotoForm({ ...photoForm, imageUrl: e.target.value });
                                setDeviceUploadedFileName('');
                              }}
                              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none font-mono text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                              Or Pick From 13 Venue Stock Photos
                            </label>
                            <select
                              onChange={(e) => {
                                if (e.target.value) {
                                  setPhotoForm({ ...photoForm, imageUrl: e.target.value });
                                  setDeviceUploadedFileName('');
                                }
                              }}
                              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                            >
                              <option value="">-- Choose local image preset --</option>
                              <option value="/images/hero_mandapam.jpg">Grand Mandapam Stage</option>
                              <option value="/images/grand_auditorium.jpg">Pillarless Auditorium</option>
                              <option value="/images/mandapam_kalasam.jpg">Vedic Kalasam Mandapam</option>
                              <option value="/images/reception_stage.jpg">Floral Reception Stage</option>
                              <option value="/images/sangeet_stage.jpg">Sangeet Light Stage</option>
                              <option value="/images/mini_hall.jpg">Sannidhi Mini Banquet</option>
                              <option value="/images/dining_hall.jpg">Annapoorna Dining Hall</option>
                              <option value="/images/dining_buffet.jpg">Dining Buffet Counter</option>
                              <option value="/images/bridal_suite.jpg">Luxury Bridal Suite</option>
                              <option value="/images/groom_suite.jpg">VIP Groom Suite</option>
                              <option value="/images/exterior_facade.jpg">Illuminated Facade</option>
                              <option value="/images/entrance_lobby.jpg">Chandelier Lobby</option>
                              <option value="/images/grand_entrance.jpg">Highway Entrance Arch</option>
                            </select>
                          </div>
                        </div>
                      )}

                      {/* Caption Input */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                          Caption / Details
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Describe the hall setup, floral decoration, lighting..."
                          value={photoForm.caption}
                          onChange={(e) => setPhotoForm({ ...photoForm, caption: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-4 py-2 text-sm text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Right 1 Col: Live Preview / Before-After Comparison Box */}
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-4">
                      {editingPhoto ? (
                        /* REPLACE MODE: Side-by-Side Comparison */
                        <div className="space-y-3">
                          <div className="flex items-center justify-between border-b border-white/10 pb-2">
                            <span className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
                              Before & After Comparison
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                              Replace Mode
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            {/* Current / Before */}
                            <div className="space-y-1">
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                                1. Current Live
                              </span>
                              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-slate-700 bg-black">
                                <img
                                  src={editingPhoto.imageUrl}
                                  alt="Current Live Photo"
                                  className="w-full h-full object-cover opacity-80"
                                />
                              </div>
                              <p className="text-[10px] text-slate-400 truncate" title={editingPhoto.title}>
                                {editingPhoto.title}
                              </p>
                            </div>

                            {/* Replacement / After */}
                            <div className="space-y-1">
                              <span className="text-[10px] uppercase font-bold text-amber-300 block">
                                2. New Image
                              </span>
                              <div
                                className={`aspect-[16/10] rounded-xl overflow-hidden border bg-black flex items-center justify-center ${
                                  photoForm.imageUrl && photoForm.imageUrl !== editingPhoto.imageUrl
                                    ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                                    : 'border-slate-800'
                                }`}
                              >
                                {photoForm.imageUrl ? (
                                  <img
                                    src={photoForm.imageUrl}
                                    alt="New Replacement"
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = editingPhoto.imageUrl;
                                    }}
                                  />
                                ) : (
                                  <div className="text-center p-2 text-slate-600">
                                    <Camera className="w-5 h-5 mx-auto" />
                                  </div>
                                )}
                              </div>
                              <p className="text-[10px] font-semibold truncate text-emerald-400">
                                {photoForm.imageUrl && photoForm.imageUrl !== editingPhoto.imageUrl
                                  ? '✓ New Photo Loaded'
                                  : 'Select new above'}
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* ADD MODE: Live Preview */
                        <div className="space-y-2">
                          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                            Live Image Preview:
                          </span>
                          <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-slate-800 bg-black flex items-center justify-center">
                            {photoForm.imageUrl ? (
                              <img
                                src={photoForm.imageUrl}
                                alt="Live Preview"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = '/images/hero_mandapam.jpg';
                                }}
                              />
                            ) : (
                              <div className="text-center p-4 space-y-1">
                                <Camera className="w-8 h-8 text-slate-600 mx-auto" />
                                <p className="text-xs text-slate-500">
                                  Upload from device or pick from local storage
                                </p>
                              </div>
                            )}
                          </div>
                          {photoForm.title && (
                            <p className="text-xs text-white font-medium truncate mt-1">
                              {photoForm.title}
                            </p>
                          )}
                        </div>
                      )}

                      {photoSuccessMsg && (
                        <div className="p-3 rounded-xl bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{photoSuccessMsg}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={photoActionLoading || !photoForm.imageUrl}
                        className={`w-full py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg transition-all ${
                          editingPhoto
                            ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-500/25'
                            : 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 shadow-emerald-500/25'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {photoActionLoading
                          ? 'Saving to Database...'
                          : editingPhoto
                          ? 'Save & Replace Photo (Live)'
                          : 'Publish New Photo to Website'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* SECTION 2: CATEGORY-FIRST PHOTO EXPLORER */}
              <div className="space-y-4">
                {/* When NO category is selected: Just Show Categories */}
                {selectedGalleryCategory === null ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                          <Building2 className="w-5 h-5 text-amber-400" />
                          <span>Select a Photo Category</span>
                        </h2>
                        <p className="text-xs text-slate-400">
                          Click any category below to browse, replace, or edit its specific photos
                        </p>
                      </div>

                      <button
                        onClick={() => setSelectedGalleryCategory('ALL')}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-400 text-xs font-semibold text-amber-300 transition-all"
                      >
                        Browse All Categories ({galleryList.length}) →
                      </button>
                    </div>

                    {/* 5 Big Visual Category Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {[
                        {
                          id: 'MANDAPAM',
                          title: 'Royal Mandapam & Auditorium',
                          desc: 'Flagship wedding stage, 1,500-capacity auditorium & Vedic altars',
                          cover: '/images/hero_mandapam.jpg',
                          count: galleryList.filter((g) => g.category.toUpperCase() === 'MANDAPAM').length,
                        },
                        {
                          id: 'STAGE',
                          title: 'Stage & Reception',
                          desc: 'Designer floral arch, Sangeet fairy lights, and mini banquet stages',
                          cover: '/images/reception_stage.jpg',
                          count: galleryList.filter((g) => g.category.toUpperCase() === 'STAGE').length,
                        },
                        {
                          id: 'DINING',
                          title: 'Dining Plaza & Banquet',
                          desc: '500-seater Annapoorna dining hall & royal buffet food counters',
                          cover: '/images/dining_buffet.jpg',
                          count: galleryList.filter((g) => g.category.toUpperCase() === 'DINING').length,
                        },
                        {
                          id: 'SUITES',
                          title: 'Suites & Dressing Salons',
                          desc: 'Ensuite luxury bridal dressing salon and VIP groom suites',
                          cover: '/images/bridal_suite.jpg',
                          count: galleryList.filter((g) => g.category.toUpperCase() === 'SUITES').length,
                        },
                        {
                          id: 'EXTERIOR',
                          title: 'Exterior & Campus',
                          desc: 'Architectural facade, chandelier entrance foyer, and highway portico',
                          cover: '/images/exterior_facade.jpg',
                          count: galleryList.filter((g) => g.category.toUpperCase() === 'EXTERIOR').length,
                        },
                      ].map((cat) => (
                        <div
                          key={cat.id}
                          onClick={() => {
                            setSelectedGalleryCategory(cat.id);
                            setPhotoForm((prev) => ({ ...prev, category: cat.id }));
                          }}
                          className="group bg-slate-900 border border-slate-800 hover:border-amber-400/60 rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-amber-500/10 transition-all cursor-pointer flex flex-col"
                        >
                          <div className="relative aspect-[16/10] overflow-hidden bg-slate-950">
                            <img
                              src={cat.cover}
                              alt={cat.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                            <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-amber-500/30 text-amber-300 font-bold text-xs">
                              {cat.count} Photos
                            </div>
                          </div>

                          <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                            <div>
                              <h3 className="font-serif font-bold text-white text-lg group-hover:text-amber-300 transition-colors">
                                {cat.title}
                              </h3>
                              <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                                {cat.desc}
                              </p>
                            </div>

                            <div className="pt-2 flex items-center justify-between text-xs font-semibold text-amber-400 group-hover:translate-x-1 transition-transform">
                              <span>Select Category & View Photos</span>
                              <span>→</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* When a Category IS selected: Show all photos in that category */
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedGalleryCategory(null)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all"
                        >
                          <span>← Back to All Categories</span>
                        </button>

                        <div>
                          <h2 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                            <span>
                              {selectedGalleryCategory === 'ALL'
                                ? 'All Website Photographs'
                                : `${selectedGalleryCategory} Photos`}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">
                              {
                                galleryList.filter((g) =>
                                  selectedGalleryCategory === 'ALL'
                                    ? true
                                    : g.category.toUpperCase() === selectedGalleryCategory.toUpperCase()
                                ).length
                              }{' '}
                              Photos
                            </span>
                          </h2>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          cancelStudioEdit();
                          setPhotoForm((prev) => ({
                            ...prev,
                            category: selectedGalleryCategory === 'ALL' ? 'MANDAPAM' : selectedGalleryCategory,
                          }));
                          const studio = document.getElementById('gallery-add-replace-studio');
                          if (studio) studio.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Photo to This Category</span>
                      </button>
                    </div>

                    {/* Photos Grid in the Selected Category */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {galleryList
                        .filter((g) =>
                          selectedGalleryCategory === 'ALL'
                            ? true
                            : g.category.toUpperCase() === selectedGalleryCategory.toUpperCase()
                        )
                        .map((photo) => (
                          <div
                            key={photo.id}
                            className={`bg-slate-900 border rounded-2xl overflow-hidden shadow-xl flex flex-col group transition-all ${
                              editingPhoto?.id === photo.id
                                ? 'border-amber-400 ring-2 ring-amber-400/40'
                                : 'border-slate-800 hover:border-amber-400/50'
                            }`}
                          >
                            {/* Image Preview Box */}
                            <div className="relative aspect-[16/10] bg-slate-950 overflow-hidden">
                              <img
                                src={photo.imageUrl}
                                alt={photo.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = '/images/hero_mandapam.jpg';
                                }}
                              />
                              <div className="absolute top-3 left-3">
                                <span className="px-2.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-amber-500/30 text-[10px] font-bold text-amber-300 uppercase tracking-wider">
                                  {photo.category}
                                </span>
                              </div>

                              {editingPhoto?.id === photo.id && (
                                <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-bold text-[10px] uppercase shadow">
                                  Currently Editing
                                </div>
                              )}
                            </div>

                            {/* Details & Actions */}
                            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                              <div>
                                <h3 className="font-serif font-bold text-white text-base line-clamp-1">
                                  {photo.title}
                                </h3>
                                <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                                  {photo.caption || 'No description provided.'}
                                </p>
                                <p className="text-[10px] text-slate-500 font-mono mt-1 truncate">
                                  URL: {photo.imageUrl}
                                </p>
                              </div>

                              {/* Action Buttons: Replace / Delete */}
                              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                                <button
                                  onClick={() => openEditPhotoInStudio(photo)}
                                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 text-xs font-semibold transition-all border border-slate-700"
                                >
                                  <Edit className="w-3.5 h-3.5 text-amber-400" />
                                  <span>Replace / Edit</span>
                                </button>

                                <button
                                  onClick={() => handleDeletePhoto(photo.id, photo.title)}
                                  className="flex items-center justify-center p-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-900/60 text-rose-300 hover:text-white transition-all"
                                  title="Delete photo from website"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center font-serif">
          Loading Admin Workspace...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
