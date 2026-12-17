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
  CheckCircle2,
  XCircle,
  Download,
  Trash2,
  Edit,
  Plus,
  RefreshCw,
  LogOut,
  Building2,
  DollarSign,
  FileSpreadsheet,
  Lock,
  Camera,
  ExternalLink,
  Upload,
  HardDrive,
  FolderUp,
  Check,
  AlertTriangle,
  FileText,
  Layers,
  ClipboardList,
  Activity,
} from 'lucide-react';
import {
  Booking,
  Enquiry,
  EventCategory,
  EventEnquiry,
  EventPackage,
  EventServiceItem,
  Facility,
  GalleryItem,
  Hall,
  Package,
  Quotation,
  Review,
  SiteSettings,
  TimeSlot,
  User,
} from '@/types';
import { AuditLog } from '@/lib/db';
import EventEnquiriesPanel from '@/components/admin/EventEnquiriesPanel';
import QuotationsPanel from '@/components/admin/QuotationsPanel';
import EventCatalogAdminPanel from '@/components/admin/EventCatalogAdminPanel';
import PackagesAdminPanel from '@/components/admin/PackagesAdminPanel';
import BusinessContentPanel from '@/components/admin/BusinessContentPanel';
import OperationsAdminPanel from '@/components/admin/OperationsAdminPanel';

type AdminTab =
  | 'OVERVIEW'
  | 'BOOKINGS'
  | 'BLOCKER'
  | 'EVENT_ENQUIRIES'
  | 'QUOTATIONS'
  | 'EVENT_CATALOG'
  | 'PACKAGES'
  | 'HALLS'
  | 'PAYMENTS'
  | 'CUSTOMERS'
  | 'GALLERY'
  | 'CONTENT'
  | 'SETTINGS'
  | 'STAFF'
  | 'LOGS';

const GALLERY_CATEGORY_CARDS = [
  { id: 'Convention Hall', title: 'Convention Hall', desc: 'Auditorium, dining plaza, suites & campus facade', cover: '/images/grand_auditorium.jpg' },
  { id: 'Weddings', title: 'Weddings', desc: 'Wedding ceremonies & muhurtham moments', cover: '/images/hero_mandapam.jpg' },
  { id: 'Receptions', title: 'Receptions', desc: 'Evening receptions & stage celebrations', cover: '/images/reception_stage.jpg' },
  { id: 'Engagements', title: 'Engagements', desc: 'Engagement & sangeet gatherings', cover: '/images/mini_hall.jpg' },
  { id: 'Birthday Events', title: 'Birthday Events', desc: 'Birthday parties & milestone setups', cover: '/images/sangeet_stage.jpg' },
  { id: 'Corporate Events', title: 'Corporate Events', desc: 'Conferences, seminars & corporate meets', cover: '/images/entrance_lobby.jpg' },
  { id: 'Decorations', title: 'Decorations', desc: 'Floral mandapams, lighting & stage backdrops', cover: '/images/mandapam_kalasam.jpg' },
  { id: 'Other Events', title: 'Other Events', desc: 'Cultural & private celebrations', cover: '/images/dining_buffet.jpg' },
];

function mapGalleryCategory(cat: string): string {
  const upper = (cat || '').toUpperCase();
  if (upper === 'STAGE') return 'Decorations';
  if (['MANDAPAM', 'DINING', 'SUITES', 'EXTERIOR', 'CONVENTION HALL'].includes(upper)) {
    return 'Convention Hall';
  }
  return cat;
}

function AdminDashboardContent() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [emailInput, setEmailInput] = useState('admin@akheelevents.com');
  const [passwordInput, setPasswordInput] = useState('admin123');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('OVERVIEW');

  // Master Data State
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [legacyEnquiries, setLegacyEnquiries] = useState<Enquiry[]>([]);
  const [eventEnquiries, setEventEnquiries] = useState<EventEnquiry[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [eventCategories, setEventCategories] = useState<EventCategory[]>([]);
  const [eventServices, setEventServices] = useState<EventServiceItem[]>([]);
  const [eventPackages, setEventPackages] = useState<EventPackage[]>([]);
  const [halls, setHalls] = useState<Hall[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  // Draft quotation from enquiry
  const [draftQuotationEnquiry, setDraftQuotationEnquiry] = useState<EventEnquiry | null>(null);

  // Gallery Management State
  const [galleryList, setGalleryList] = useState<GalleryItem[]>([]);
  const [selectedGalleryCategory, setSelectedGalleryCategory] = useState<string | null>(null);
  const [editingPhoto, setEditingPhoto] = useState<GalleryItem | null>(null);
  const [photoForm, setPhotoForm] = useState({
    title: '',
    category: 'Convention Hall',
    imageUrl: '',
    videoUrl: '',
    mediaType: 'image' as 'image' | 'video',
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
  const [blockReason, setBlockReason] = useState('Scheduled Maintenance');
  const [blocking, setBlocking] = useState(false);

  // Settings Form State
  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [
        bookRes,
        enqRes,
        evEnqRes,
        qtnRes,
        evCatRes,
        evSrvRes,
        evPkgRes,
        hallRes,
        pkgRes,
        facRes,
        revRes,
        staffRes,
        logRes,
        setRes,
        galRes,
      ] = await Promise.all([
        fetch('/api/bookings'),
        fetch('/api/enquiries'),
        fetch('/api/event-enquiries'),
        fetch('/api/quotations'),
        fetch('/api/event-categories'),
        fetch('/api/event-services'),
        fetch('/api/event-packages'),
        fetch('/api/halls'),
        fetch('/api/packages'),
        fetch('/api/facilities'),
        fetch('/api/reviews?all=true'),
        fetch('/api/staff'),
        fetch('/api/audit-logs'),
        fetch('/api/settings'),
        fetch('/api/gallery'),
      ]);

      if (bookRes.ok) setBookings(await bookRes.json());
      if (enqRes.ok) setLegacyEnquiries(await enqRes.json());
      if (evEnqRes.ok) setEventEnquiries(await evEnqRes.json());
      if (qtnRes.ok) setQuotations(await qtnRes.json());
      if (evCatRes.ok) setEventCategories(await evCatRes.json());
      if (evSrvRes.ok) setEventServices(await evSrvRes.json());
      if (evPkgRes.ok) setEventPackages(await evPkgRes.json());
      if (hallRes.ok) setHalls(await hallRes.json());
      if (pkgRes.ok) setPackages(await pkgRes.json());
      if (facRes.ok) setFacilities(await facRes.json());
      if (revRes.ok) setReviews(await revRes.json());
      if (staffRes.ok) setUsers(await staffRes.json());
      if (logRes.ok) setAuditLogs(await logRes.json());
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
    const stored = sessionStorage.getItem('cvr_admin_auth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (['ADMIN', 'MANAGER', 'STAFF'].includes(parsed.role)) {
          setIsAuthenticated(true);
          setCurrentUser(parsed);
          loadAdminData();
        }
      } catch {}
    }

    try {
      const savedPhotos = localStorage.getItem('cvr_device_gallery_photos');
      if (savedPhotos) setLocalStoragePhotos(JSON.parse(savedPhotos));
    } catch {}
  }, []);

  const handleLogin = async (e?: React.FormEvent, overrideEmail?: string, overridePassword?: string) => {
    if (e) e.preventDefault();
    setLoggingIn(true);
    setLoginError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: overrideEmail || emailInput,
          password: overridePassword || passwordInput,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        if (!['ADMIN', 'MANAGER', 'STAFF'].includes(data.user.role)) {
          setLoginError('Customer accounts cannot access the Admin Console. Please use /login.');
          return;
        }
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

  const handleUpdateBookingStatus = async (id: string, status: string, paymentStatus?: string) => {
    const payload: any = { bookingStatus: status };
    if (paymentStatus) payload.paymentStatus = paymentStatus;
    const res = await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) loadAdminData();
  };

  const handleDeleteBooking = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this booking?')) return;
    const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
    if (res.ok) loadAdminData();
  };

  const handleBlockMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    setBlocking(true);
    try {
      const payload = {
        hallId: blockHallId,
        hallName: halls.find((h) => h.id === blockHallId)?.name || 'Grand Kalyana Mandapam',
        customerName: 'MAINTENANCE / BLOCKED',
        customerEmail: settings?.email || 'admin@akheelevents.com',
        customerPhone: settings?.phone || '+91 94402 58592',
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
        alert('Date slot successfully blocked!');
        loadAdminData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to block slot');
      }
    } finally {
      setBlocking(false);
    }
  };

  const handleUpdateLegacyEnquiry = async (id: string, status: string) => {
    const res = await fetch(`/api/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) loadAdminData();
  };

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
    } finally {
      setSavingSettings(false);
    }
  };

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
    link.setAttribute('download', `Akheel_Events_Bookings_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Business Overview KPIs (strictly derived from actual recorded records)
  const nonBlockedBookings = bookings.filter((b) => b.bookingStatus !== 'BLOCKED');
  const totalBookings = nonBlockedBookings.length;
  const pendingBookings = nonBlockedBookings.filter((b) => b.bookingStatus === 'PENDING').length;
  const confirmedBookings = nonBlockedBookings.filter((b) => b.bookingStatus === 'CONFIRMED');
  const totalRevenue = nonBlockedBookings
    .filter((b) => b.bookingStatus !== 'CANCELLED')
    .reduce((sum, b) => sum + (b.pricing?.advancePaid || 0), 0);

  const totalEventEnquiries = eventEnquiries.length;
  const pendingEventEnquiries = eventEnquiries.filter((e) =>
    ['NEW', 'CONTACTED', 'DISCUSSION'].includes(e.status)
  ).length;
  const quotationsSent = quotations.filter((q) => q.status === 'SENT').length;
  const approvedQuotations = quotations.filter((q) => q.status === 'APPROVED').length;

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

  // Gallery Studio Handlers
  const openEditPhotoInStudio = (photo: GalleryItem) => {
    setEditingPhoto(photo);
    setPhotoForm({
      title: photo.title,
      category: mapGalleryCategory(photo.category),
      imageUrl: photo.imageUrl,
      videoUrl: photo.videoUrl || '',
      mediaType: photo.mediaType || 'image',
      caption: photo.caption || '',
    });
    setPhotoSourceMode('upload');
    setPhotoSuccessMsg('');
    setDeviceUploadError('');
    setDeviceUploadedFileName('');
    document.getElementById('gallery-add-replace-studio')?.scrollIntoView({ behavior: 'smooth' });
  };

  const cancelStudioEdit = () => {
    setEditingPhoto(null);
    setPhotoForm({
      title: '',
      category:
        selectedGalleryCategory && selectedGalleryCategory !== 'ALL'
          ? selectedGalleryCategory
          : 'Convention Hall',
      imageUrl: '',
      videoUrl: '',
      mediaType: 'image',
      caption: '',
    });
    setPhotoSuccessMsg('');
    setDeviceUploadError('');
    setDeviceUploadedFileName('');
  };

  const handleDeviceFileUpload = async (file: File) => {
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');
    if (!isImage && !isVideo) {
      setDeviceUploadError('Please choose a valid image (JPG, PNG, WEBP) or video (MP4, WEBM) file.');
      return;
    }

    setDeviceUploading(true);
    setDeviceUploadError('');
    setDeviceUploadedFileName(file.name);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const previewDataUrl = event.target?.result as string;
      if (!photoForm.title) {
        const cleanTitle = file.name
          .replace(/\.[^/.]+$/, '')
          .replace(/[_-]/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
        setPhotoForm((prev) => ({ ...prev, title: cleanTitle }));
      }

      if (isVideo) {
        setPhotoForm((prev) => ({
          ...prev,
          mediaType: 'video',
          videoUrl: previewDataUrl,
          imageUrl: prev.imageUrl || '/images/hero_mandapam.jpg',
        }));
      } else {
        setPhotoForm((prev) => ({ ...prev, mediaType: 'image', imageUrl: previewDataUrl }));
      }

      try {
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        const data = await res.json();

        let finalUrl = previewDataUrl;
        if (res.ok && data.success && data.url) {
          finalUrl = data.url;
          if (isVideo) {
            setPhotoForm((prev) => ({ ...prev, mediaType: 'video', videoUrl: data.url }));
          } else {
            setPhotoForm((prev) => ({ ...prev, mediaType: 'image', imageUrl: data.url }));
          }
        }

        if (!isVideo) {
          const newLocalItem = {
            id: 'dev-' + Date.now(),
            name: file.name,
            url: finalUrl,
            dataUrl: previewDataUrl,
            date: new Date().toLocaleDateString(),
            size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
          };
          const updatedLocal = [
            newLocalItem,
            ...localStoragePhotos.filter((p) => p.name !== file.name),
          ].slice(0, 20);
          setLocalStoragePhotos(updatedLocal);
          try {
            localStorage.setItem('cvr_device_gallery_photos', JSON.stringify(updatedLocal));
          } catch {
            const leanLocal = updatedLocal.map((item) => ({ ...item, dataUrl: undefined }));
            localStorage.setItem('cvr_device_gallery_photos', JSON.stringify(leanLocal));
          }
        }

        setPhotoSuccessMsg('Media uploaded from device successfully!');
        setTimeout(() => setPhotoSuccessMsg(''), 3000);
      } catch {
        setDeviceUploadError('Server upload failed, using local preview.');
      } finally {
        setDeviceUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSavePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhotoActionLoading(true);
    setPhotoSuccessMsg('');
    try {
      const url = editingPhoto ? `/api/gallery/${editingPhoto.id}` : '/api/gallery';
      const method = editingPhoto ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(photoForm),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPhotoSuccessMsg(editingPhoto ? 'Media updated!' : 'Published to gallery!');
        setTimeout(() => {
          cancelStudioEdit();
          loadAdminData();
        }, 800);
      } else {
        alert(data.error || 'Failed to save media');
      }
    } finally {
      setPhotoActionLoading(false);
    }
  };

  const handleDeletePhoto = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}" from the gallery?`)) return;
    const res = await fetch(`/api/gallery/${id}`, { method: 'DELETE' });
    if (res.ok) setGalleryList((prev) => prev.filter((p) => p.id !== id));
  };

  const handleResetGallery = async () => {
    if (!window.confirm('Reset gallery items to default catalog?')) return;
    const res = await fetch('/api/gallery/reset', { method: 'POST' });
    const data = await res.json();
    if (res.ok && data.success) setGalleryList(data.gallery || []);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FDF2F4] flex flex-col items-center justify-center p-4 text-[#142347]">
        <div className="max-w-md w-full bg-white border border-[#E2A8B2] rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#C86E7C] mx-auto shadow-lg shadow-[#D995A0]/25 bg-[#FDF2F4]">
              <img
                src={settings?.logoUrl || '/images/akheel-logo.jpg'}
                alt="AKHEEL EVENTS"
                className="w-full h-full object-cover scale-[1.06]"
              />
            </div>
            <h1 className="text-2xl font-serif font-bold text-[#142347]">AKHEEL EVENTS Admin</h1>
            <p className="text-xs text-[#625565]">
              Unified Convention Hall &amp; Event Management Console
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#FCE8EC] border border-[#E2A8B2] text-xs space-y-2">
            <div className="font-bold text-[#A64857] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Quick Admin Access</span>
            </div>
            <button
              type="button"
              onClick={() => handleLogin(undefined, 'admin@akheelevents.com', 'admin123')}
              className="w-full py-2 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] font-bold text-xs uppercase tracking-wider transition-all"
            >
              1-Click Admin Login
            </button>
          </div>

          <form onSubmit={(e) => handleLogin(e)} className="space-y-4">
            <div>
              <label
                htmlFor="admin-login-email"
                className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1"
              >
                Admin / Staff Email
              </label>
              <input
                id="admin-login-email"
                name="email"
                autoComplete="email"
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full bg-[#FDF2F4] border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1"
              >
                Password
              </label>
              <input
                id="admin-login-password"
                name="password"
                autoComplete="current-password"
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full bg-[#FDF2F4] border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
              />
            </div>

            {loginError && <p className="text-xs text-rose-700 font-medium">{loginError}</p>}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#142347] font-bold text-xs uppercase tracking-wider transition-all"
            >
              {loggingIn ? 'Authenticating...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="text-center pt-2">
            <Link href="/" className="text-xs text-[#625565] hover:text-[#142347] transition-colors">
              ← Return to Main Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const brandName = settings?.name || 'AKHEEL EVENTS';

  return (
    <div className="min-h-screen bg-[#FDF2F4] text-[#142347] flex flex-col">
      {/* Top Admin Header */}
      <header className="bg-white border-b border-[#E8BFC6] sticky top-0 z-40 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-[#C86E7C] bg-[#FDF2F4] shrink-0">
            <img
              src={settings?.logoUrl || '/images/akheel-logo.jpg'}
              alt={brandName}
              className="w-full h-full object-cover scale-[1.06]"
            />
          </div>
          <div>
            <h2 className="font-serif font-bold text-[#142347] text-base">{brandName} Admin</h2>
            <p className="text-[10px] text-[#9E4554] uppercase tracking-widest">
              {currentUser?.role} • Convention Hall &amp; Event Management
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8DCE1] hover:bg-[#F2C6CE] text-xs text-[#364468] hover:text-[#142347]"
          >
            <span>View Public Site</span>
          </Link>

          <button
            onClick={loadAdminData}
            className="p-2 rounded-lg bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#364468]"
            title="Refresh Database"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-900 border border-rose-900/60 text-xs text-rose-800"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Sidebar Navigation */}
        <aside className="w-full md:w-64 bg-[#FFF8F9] border-r border-[#E8BFC6] p-4 space-y-1 shrink-0">
          {[
            { id: 'OVERVIEW', label: 'Business Overview', icon: LayoutDashboard },
            { id: 'BOOKINGS', label: 'Hall Bookings', icon: Calendar, badge: totalBookings },
            { id: 'BLOCKER', label: 'Slot Blocker', icon: Lock },
            {
              id: 'EVENT_ENQUIRIES',
              label: 'Event Enquiries',
              icon: ClipboardList,
              badge: pendingEventEnquiries,
            },
            { id: 'QUOTATIONS', label: 'Quotations & PDF', icon: FileText, badge: quotations.length },
            { id: 'EVENT_CATALOG', label: 'Event Services & Cat.', icon: Layers },
            { id: 'PACKAGES', label: 'Packages (Hall & Event)', icon: Sparkles },
            { id: 'HALLS', label: 'Halls & Facilities', icon: Building2 },
            { id: 'PAYMENTS', label: 'Payments Ledger', icon: CreditCard },
            { id: 'CUSTOMERS', label: 'Customers', icon: Users },
            { id: 'GALLERY', label: 'Gallery Manager', icon: Camera, badge: galleryList.length },
            { id: 'CONTENT', label: 'Content & Reviews', icon: MessageSquare },
            { id: 'SETTINGS', label: 'Business Settings', icon: Settings },
            { id: 'STAFF', label: 'Staff & Roles', icon: Shield },
            { id: 'LOGS', label: 'Audit Logs', icon: Activity },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as AdminTab)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#F0B4BE] text-[#142347] font-bold shadow-md shadow-[#D995A0]/25'
                    : 'text-[#625565] hover:text-[#142347] hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-[#FDF2F4] text-[#9E4554]' : 'bg-[#F8DCE1] text-[#364468]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[#ECC6CD]">
            <button
              onClick={exportBookingsToCSV}
              className="w-full py-2 px-3 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#A64857] text-xs font-semibold flex items-center justify-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Bookings CSV</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full overflow-x-hidden">
          {/* OVERVIEW */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-8 animate-in fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl font-serif font-bold text-[#142347]">
                    {brandName} Business Overview
                  </h1>
                  <p className="text-xs text-[#625565]">
                    Unified live metrics across Convention Hall Booking and Event Planning &amp; Management
                  </p>
                </div>
                <button
                  onClick={exportBookingsToCSV}
                  className="px-4 py-2 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] font-bold text-xs uppercase flex items-center gap-1.5 shadow"
                >
                  <Download className="w-4 h-4" />
                  <span>Export CSV Report</span>
                </button>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-white border border-[#E8BFC6]">
                  <div className="flex items-center justify-between text-[#625565] mb-2">
                    <span className="text-xs uppercase font-semibold">Hall Bookings</span>
                    <Calendar className="w-4 h-4 text-[#9E4554]" />
                  </div>
                  <div className="text-3xl font-serif font-bold text-[#142347]">{totalBookings}</div>
                  <div className="text-[11px] text-emerald-700 mt-1">
                    {confirmedBookings.length} Confirmed • {pendingBookings} Pending
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-[#E8BFC6]">
                  <div className="flex items-center justify-between text-[#625565] mb-2">
                    <span className="text-xs uppercase font-semibold">Recorded Revenue</span>
                    <DollarSign className="w-4 h-4 text-emerald-700" />
                  </div>
                  <div className="text-3xl font-serif font-bold text-[#142347]">
                    ₹{totalRevenue.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-[#625565] mt-1">
                    From actual recorded transactions
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-[#E8BFC6]">
                  <div className="flex items-center justify-between text-[#625565] mb-2">
                    <span className="text-xs uppercase font-semibold">Event Enquiries</span>
                    <ClipboardList className="w-4 h-4 text-rose-700" />
                  </div>
                  <div className="text-3xl font-serif font-bold text-[#142347]">
                    {totalEventEnquiries}
                  </div>
                  <div className="text-[11px] text-[#A64857] mt-1">
                    {pendingEventEnquiries} Active / Pending Follow-up
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-[#E8BFC6]">
                  <div className="flex items-center justify-between text-[#625565] mb-2">
                    <span className="text-xs uppercase font-semibold">Quotations</span>
                    <FileText className="w-4 h-4 text-[#142347]" />
                  </div>
                  <div className="text-3xl font-serif font-bold text-[#142347]">
                    {quotations.length}
                  </div>
                  <div className="text-[11px] text-emerald-700 mt-1">
                    {quotationsSent} Sent • {approvedQuotations} Approved
                  </div>
                </div>
              </div>

              {/* Recent Bookings & Enquiries */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#E8BFC6] rounded-3xl p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-serif font-bold text-base text-[#142347]">
                      Recent Hall Bookings
                    </h3>
                    <button
                      onClick={() => setActiveTab('BOOKINGS')}
                      className="text-xs text-[#9E4554] hover:text-[#8E3545] font-semibold"
                    >
                      Manage →
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {nonBlockedBookings.slice(0, 5).map((b) => (
                      <div
                        key={b.id}
                        className="p-3 rounded-xl bg-[#FDF2F4] border border-[#E8BFC6] flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#142347]">{b.customerName}</div>
                          <div className="text-[11px] text-[#625565]">
                            {b.eventDate} • {b.hallName.split('(')[0]}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-[#A64857]">
                            ₹{b.pricing.grandTotal.toLocaleString('en-IN')}
                          </div>
                          <span className="text-[10px] text-emerald-700">{b.bookingStatus}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-[#E8BFC6] rounded-3xl p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-serif font-bold text-base text-[#142347]">
                      Recent Event Enquiries
                    </h3>
                    <button
                      onClick={() => setActiveTab('EVENT_ENQUIRIES')}
                      className="text-xs text-[#9E4554] hover:text-[#8E3545] font-semibold"
                    >
                      Manage →
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {eventEnquiries.slice(0, 5).map((e) => (
                      <div
                        key={e.id}
                        className="p-3 rounded-xl bg-[#FDF2F4] border border-[#E8BFC6] flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#142347]">
                            {e.customerName} ({e.eventCategory})
                          </div>
                          <div className="text-[11px] text-[#625565]">
                            {e.enquiryNumber} • {e.preferredDate || 'Flexible Date'}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-[#F8DCE1] text-[#A64857] text-[10px] font-bold">
                          {e.status.replace('_', ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* BOOKINGS */}
          {activeTab === 'BOOKINGS' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl font-serif font-bold text-[#142347]">
                    Convention Hall Booking Management
                  </h1>
                  <p className="text-xs text-[#625565]">
                    Approve, confirm, reschedule, or cancel hall reservations
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={exportBookingsToCSV}
                    className="px-3.5 py-2 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-xs text-[#233359] flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV Export</span>
                  </button>
                  <Link
                    href="/book?mode=hall"
                    className="px-4 py-2 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] font-bold text-xs uppercase"
                  >
                    + Add Booking
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 rounded-2xl border border-[#E8BFC6]">
                <div className="sm:col-span-8 relative">
                  <input
                    id="admin-booking-search"
                    name="bookingSearch"
                    aria-label="Search bookings by customer name, phone, or booking ID"
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search by customer name, phone, booking ID..."
                    className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2 text-xs text-[#142347] pl-9 focus:outline-none focus:border-[#142347]"
                  />
                  <Search className="w-4 h-4 text-[#7B6B7A] absolute left-3 top-2.5" />
                </div>

                <div className="sm:col-span-4 flex gap-1">
                  {['ALL', 'CONFIRMED', 'PENDING', 'CANCELLED'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                        statusFilter === st
                          ? 'bg-[#F0B4BE] text-[#142347]'
                          : 'bg-[#FDF2F4] text-[#625565] hover:text-[#142347]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#E8BFC6] rounded-3xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#FDF2F4] border-b border-[#E8BFC6] text-[#625565] uppercase">
                        <th className="py-3 px-4">Ref #</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Event &amp; Hall</th>
                        <th className="py-3 px-4">Date &amp; Slot</th>
                        <th className="py-3 px-4">Total &amp; Paid</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBC7CE] text-[#364468]">
                      {filteredBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-[#F9DDE2]/30">
                          <td className="py-3 px-4 font-mono font-bold text-[#9E4554]">
                            {b.bookingNumber}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-[#142347]">{b.customerName}</div>
                            <div className="text-[10px] text-[#625565]">{b.customerPhone}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-[#233359]">{b.eventType}</div>
                            <div className="text-[10px] text-[#7B6B7A]">{b.hallName}</div>
                          </td>
                          <td className="py-3 px-4 font-mono text-[#233359]">
                            <div>{b.eventDate}</div>
                            <div className="text-[10px] text-[#9E4554]">{b.timeSlot}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-[#142347]">
                              ₹{b.pricing.grandTotal.toLocaleString('en-IN')}
                            </div>
                            <div className="text-[10px] text-emerald-700">
                              Paid: ₹{b.pricing.advancePaid.toLocaleString('en-IN')}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                                b.bookingStatus === 'CONFIRMED'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-500/30'
                                  : b.bookingStatus === 'PENDING'
                                  ? 'bg-[#FCE8EC] text-[#9E4554] border border-[#E2A8B2]'
                                  : 'bg-rose-50 text-rose-700 border border-rose-500/30'
                              }`}
                            >
                              {b.bookingStatus}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {b.bookingStatus === 'PENDING' && (
                                <button
                                  onClick={() => handleUpdateBookingStatus(b.id, 'CONFIRMED', 'PAID')}
                                  title="Approve & Confirm"
                                  className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-900 text-emerald-700"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                              )}
                              {b.bookingStatus === 'CONFIRMED' && (
                                <button
                                  onClick={() => handleUpdateBookingStatus(b.id, 'CANCELLED')}
                                  title="Cancel Booking"
                                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-900 text-rose-700"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteBooking(b.id)}
                                title="Delete"
                                className="p-1.5 rounded-lg bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#625565] hover:text-rose-700"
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

          {/* BLOCKER */}
          {activeTab === 'BLOCKER' && (
            <div className="space-y-6 max-w-2xl animate-in fade-in">
              <div>
                <h1 className="text-2xl font-serif font-bold text-[#142347]">
                  Date Slot Blocker &amp; Maintenance Hold
                </h1>
                <p className="text-xs text-[#625565]">
                  Block dates for maintenance or private holds to prevent public bookings.
                </p>
              </div>

              <form
                onSubmit={handleBlockMaintenance}
                className="bg-white border border-[#E8BFC6] rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl"
              >
                <div>
                  <label
                    htmlFor="admin-block-hall"
                    className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
                  >
                    Select Hall / Venue Space
                  </label>
                  <select
                    id="admin-block-hall"
                    name="blockHallId"
                    value={blockHallId}
                    onChange={(e) => setBlockHallId(e.target.value)}
                    className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2.5 text-sm text-[#142347]"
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
                    <label
                      htmlFor="admin-block-date"
                      className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
                    >
                      Date to Block
                    </label>
                    <input
                      id="admin-block-date"
                      name="blockDate"
                      type="date"
                      required
                      value={blockDate}
                      onChange={(e) => setBlockDate(e.target.value)}
                      className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] [color-scheme:light]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-block-slot"
                      className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
                    >
                      Time Slot
                    </label>
                    <select
                      id="admin-block-slot"
                      name="blockSlot"
                      value={blockSlot}
                      onChange={(e) => setBlockSlot(e.target.value as TimeSlot)}
                      className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2.5 text-sm text-[#142347]"
                    >
                      <option value="FULL_DAY">Full Day</option>
                      <option value="MORNING">Morning Only</option>
                      <option value="EVENING">Evening Only</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-block-reason"
                    className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
                  >
                    Reason for Hold
                  </label>
                  <input
                    id="admin-block-reason"
                    name="blockReason"
                    type="text"
                    required
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2.5 text-sm text-[#142347]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={blocking}
                  className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg"
                >
                  {blocking ? 'Applying Hold...' : 'Lock Date Slot as Blocked'}
                </button>
              </form>
            </div>
          )}

          {/* EVENT ENQUIRIES + LEGACY ENQUIRIES */}
          {activeTab === 'EVENT_ENQUIRIES' && (
            <div className="space-y-10">
              <EventEnquiriesPanel
                enquiries={eventEnquiries}
                onRefresh={loadAdminData}
                onCreateQuotationFromEnquiry={(enq) => {
                  setDraftQuotationEnquiry(enq);
                  setActiveTab('QUOTATIONS');
                }}
              />

              {legacyEnquiries.length > 0 && (
                <div className="space-y-4 pt-6 border-t border-[#E8BFC6]">
                  <h2 className="text-lg font-serif font-bold text-[#233359]">
                    Earlier Hall Enquiries ({legacyEnquiries.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {legacyEnquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="p-4 rounded-2xl bg-white border border-[#E8BFC6] space-y-2 text-xs"
                      >
                        <div className="flex justify-between">
                          <strong className="text-[#142347]">{enq.name}</strong>
                          <span className="text-[10px] font-bold text-[#9E4554]">{enq.status}</span>
                        </div>
                        <div className="text-[#625565]">{enq.phone} • {enq.eventType}</div>
                        <p className="text-[#364468] italic">&ldquo;{enq.message}&rdquo;</p>
                        {enq.status !== 'CONVERTED' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateLegacyEnquiry(enq.id, 'CONVERTED')}
                            className="px-3 py-1 rounded-lg bg-[#F0B4BE] text-[#142347] font-bold text-[10px]"
                          >
                            Mark Converted
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* QUOTATIONS */}
          {activeTab === 'QUOTATIONS' && (
            <QuotationsPanel
              quotations={quotations}
              enquiries={eventEnquiries}
              settings={settings}
              draftFromEnquiry={draftQuotationEnquiry}
              onClearDraftEnquiry={() => setDraftQuotationEnquiry(null)}
              onRefresh={loadAdminData}
            />
          )}

          {/* EVENT CATEGORIES & SERVICES */}
          {activeTab === 'EVENT_CATALOG' && (
            <EventCatalogAdminPanel
              categories={eventCategories}
              services={eventServices}
              onRefresh={loadAdminData}
            />
          )}

          {/* PACKAGES */}
          {activeTab === 'PACKAGES' && (
            <PackagesAdminPanel
              hallPackages={packages}
              eventPackages={eventPackages}
              halls={halls}
              eventCategories={eventCategories}
              onRefresh={loadAdminData}
            />
          )}

          {/* HALLS & FACILITIES */}
          {activeTab === 'HALLS' && (
            <OperationsAdminPanel
              mode="HALLS_FACILITIES"
              bookings={bookings}
              users={users}
              halls={halls}
              facilities={facilities}
              currentUser={currentUser}
              onRefresh={loadAdminData}
            />
          )}

          {/* PAYMENTS */}
          {activeTab === 'PAYMENTS' && (
            <OperationsAdminPanel
              mode="PAYMENTS"
              bookings={bookings}
              users={users}
              halls={halls}
              facilities={facilities}
              currentUser={currentUser}
              onRefresh={loadAdminData}
            />
          )}

          {/* CUSTOMERS */}
          {activeTab === 'CUSTOMERS' && (
            <OperationsAdminPanel
              mode="CUSTOMERS"
              bookings={bookings}
              users={users}
              halls={halls}
              facilities={facilities}
              currentUser={currentUser}
              onRefresh={loadAdminData}
            />
          )}

          {/* STAFF */}
          {activeTab === 'STAFF' && (
            <OperationsAdminPanel
              mode="STAFF"
              bookings={bookings}
              users={users}
              halls={halls}
              facilities={facilities}
              currentUser={currentUser}
              onRefresh={loadAdminData}
            />
          )}

          {/* BUSINESS CONTENT & REVIEWS */}
          {activeTab === 'CONTENT' && (
            <BusinessContentPanel
              settings={settings}
              reviews={reviews}
              onRefresh={loadAdminData}
            />
          )}

          {/* SETTINGS */}
          {activeTab === 'SETTINGS' && settingsForm && (
            <form onSubmit={handleSaveSettings} className="space-y-6 max-w-3xl animate-in fade-in">
              <div>
                <h1 className="text-2xl font-serif font-bold text-[#142347]">
                  Contact, Location &amp; Tax Settings
                </h1>
                <p className="text-xs text-[#625565]">
                  Update phone numbers, email, address, advance percentage, and GST rate
                </p>
              </div>

              <div className="bg-white border border-[#E8BFC6] rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="admin-settings-name"
                      className="block text-xs font-semibold text-[#364468] uppercase mb-1"
                    >
                      Business Name
                    </label>
                    <input
                      id="admin-settings-name"
                      name="businessName"
                      type="text"
                      required
                      value={settingsForm.name}
                      onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                      className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2.5 text-sm text-[#142347]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-settings-email"
                      className="block text-xs font-semibold text-[#364468] uppercase mb-1"
                    >
                      Official Email
                    </label>
                    <input
                      id="admin-settings-email"
                      name="businessEmail"
                      type="email"
                      required
                      value={settingsForm.email}
                      onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                      className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2.5 text-sm text-[#142347]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="admin-settings-phone"
                      className="block text-xs font-semibold text-[#364468] uppercase mb-1"
                    >
                      Primary Phone
                    </label>
                    <input
                      id="admin-settings-phone"
                      name="businessPhone"
                      type="text"
                      required
                      value={settingsForm.phone}
                      onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                      className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2.5 text-sm text-[#142347]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-settings-whatsapp"
                      className="block text-xs font-semibold text-[#364468] uppercase mb-1"
                    >
                      WhatsApp Number
                    </label>
                    <input
                      id="admin-settings-whatsapp"
                      name="businessWhatsapp"
                      type="text"
                      required
                      value={settingsForm.whatsapp}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, whatsapp: e.target.value })
                      }
                      className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2.5 text-sm text-[#142347]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-settings-address"
                    className="block text-xs font-semibold text-[#364468] uppercase mb-1"
                  >
                    Complete Address
                  </label>
                  <input
                    id="admin-settings-address"
                    name="businessAddress"
                    type="text"
                    required
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2.5 text-sm text-[#142347]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="admin-settings-advance"
                      className="block text-xs font-semibold text-[#364468] uppercase mb-1"
                    >
                      Advance Token Required (%)
                    </label>
                    <input
                      id="admin-settings-advance"
                      name="advancePercentage"
                      type="number"
                      required
                      min="5"
                      max="100"
                      value={settingsForm.advancePercentage}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          advancePercentage: parseInt(e.target.value, 10),
                        })
                      }
                      className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2.5 text-sm text-[#142347]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-settings-gst"
                      className="block text-xs font-semibold text-[#364468] uppercase mb-1"
                    >
                      GST Rate (%)
                    </label>
                    <input
                      id="admin-settings-gst"
                      name="gstPercentage"
                      type="number"
                      required
                      min="0"
                      max="28"
                      value={settingsForm.gstPercentage}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          gstPercentage: parseInt(e.target.value, 10),
                        })
                      }
                      className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2.5 text-sm text-[#142347]"
                    />
                  </div>
                </div>

                {settingsSavedMsg && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-500/40 text-emerald-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>Settings updated successfully!</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-lg"
                >
                  {savingSettings ? 'Saving Settings...' : 'Save Configuration Changes'}
                </button>
              </div>
            </form>
          )}

          {/* AUDIT LOGS */}
          {activeTab === 'LOGS' && (
            <div className="space-y-6 animate-in fade-in">
              <div>
                <h1 className="text-2xl font-serif font-bold text-[#142347] flex items-center gap-2">
                  <Activity className="w-6 h-6 text-[#9E4554]" />
                  <span>System Activity &amp; Audit Trail</span>
                </h1>
                <p className="text-xs text-[#625565]">
                  Chronological log of bookings, enquiries, quotations, and configuration updates
                </p>
              </div>
              <div className="bg-white border border-[#E8BFC6] rounded-3xl divide-y divide-[#EBC7CE]">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="px-2 py-0.5 rounded bg-[#F8DCE1] text-[#A64857] font-mono text-[10px] font-bold mr-2">
                        {log.action}
                      </span>
                      <span className="text-[#233359]">{log.details}</span>
                    </div>
                    <div className="text-[11px] text-[#7B6B7A] shrink-0">
                      {log.user} • {new Date(log.timestamp).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GALLERY MANAGER */}
          {activeTab === 'GALLERY' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-serif font-bold text-[#142347]">
                      Gallery &amp; Media Manager
                    </h1>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F6CFD6] border border-[#E2A8B2] text-[#A64857] text-xs font-bold">
                      {galleryList.length} Items Live
                    </span>
                  </div>
                  <p className="text-xs text-[#625565] mt-1">
                    Upload genuine photos or videos across AKHEEL EVENTS categories.
                  </p>
                </div>

                <button
                  onClick={handleResetGallery}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#DFB0B8] hover:border-[#B85D6B]/50 text-xs font-semibold text-[#364468] hover:text-[#142347]"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#9E4554]" />
                  <span>Reset Defaults</span>
                </button>
              </div>

              {/* Studio */}
              <div
                id="gallery-add-replace-studio"
                className={`rounded-3xl border p-6 sm:p-8 shadow-2xl ${
                  editingPhoto
                    ? 'bg-[#FCE8EC] border-[#C46B79] ring-2 ring-[#E598A4]/40'
                    : 'bg-white/95 border-[#E8BFC6]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F4C4CB] to-[#DF97A2] text-[#142347] flex items-center justify-center font-bold">
                      {editingPhoto ? <Edit className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                    </div>
                    <div>
                      <h2 className="text-lg font-serif font-bold text-[#142347]">
                        {editingPhoto
                          ? `Replace / Edit Media: "${editingPhoto.title}"`
                          : 'Add New Photo or Video to Gallery'}
                      </h2>
                    </div>
                  </div>
                  {editingPhoto && (
                    <button
                      type="button"
                      onClick={cancelStudioEdit}
                      className="px-3.5 py-1.5 rounded-xl bg-[#F8DCE1] text-[#364468] text-xs font-semibold"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleSavePhoto} className="space-y-5">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label
                            htmlFor="admin-photo-title"
                            className="block text-xs font-semibold text-[#364468] uppercase mb-1.5"
                          >
                            Media Title *
                          </label>
                          <input
                            id="admin-photo-title"
                            name="photoTitle"
                            type="text"
                            required
                            placeholder="e.g. Floral Stage Setup"
                            value={photoForm.title}
                            onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })}
                            className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-4 py-2.5 text-xs text-[#142347]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="admin-photo-category"
                            className="block text-xs font-semibold text-[#364468] uppercase mb-1.5"
                          >
                            Category *
                          </label>
                          <select
                            id="admin-photo-category"
                            name="photoCategory"
                            value={photoForm.category}
                            onChange={(e) =>
                              setPhotoForm({ ...photoForm, category: e.target.value })
                            }
                            className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-4 py-2.5 text-xs text-[#142347]"
                          >
                            {GALLERY_CATEGORY_CARDS.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.title}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="admin-photo-media-type"
                            className="block text-xs font-semibold text-[#364468] uppercase mb-1.5"
                          >
                            Media Type
                          </label>
                          <select
                            id="admin-photo-media-type"
                            name="photoMediaType"
                            value={photoForm.mediaType}
                            onChange={(e) =>
                              setPhotoForm({
                                ...photoForm,
                                mediaType: e.target.value as 'image' | 'video',
                              })
                            }
                            className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-4 py-2.5 text-xs text-[#142347]"
                          >
                            <option value="image">Photograph</option>
                            <option value="video">Video</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 bg-[#FDF2F4] p-1.5 rounded-2xl border border-[#E8BFC6]">
                        <button
                          type="button"
                          onClick={() => setPhotoSourceMode('upload')}
                          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold ${
                            photoSourceMode === 'upload'
                              ? 'bg-[#F0B4BE] text-[#142347]'
                              : 'text-[#625565]'
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Device</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPhotoSourceMode('local_storage')}
                          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold ${
                            photoSourceMode === 'local_storage'
                              ? 'bg-[#F0B4BE] text-[#142347]'
                              : 'text-[#625565]'
                          }`}
                        >
                          <HardDrive className="w-3.5 h-3.5" />
                          <span>Local Storage ({localStoragePhotos.length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPhotoSourceMode('url')}
                          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold ${
                            photoSourceMode === 'url'
                              ? 'bg-[#F0B4BE] text-[#142347]'
                              : 'text-[#625565]'
                          }`}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>URL / Video Link</span>
                        </button>
                      </div>

                      {photoSourceMode === 'upload' && (
                        <div className="space-y-3">
                          <input
                            id="admin-photo-file-upload"
                            name="photoFile"
                            aria-label="Upload gallery image or video"
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.[0]) handleDeviceFileUpload(e.target.files[0]);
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
                              if (e.dataTransfer.files?.[0])
                                handleDeviceFileUpload(e.dataTransfer.files[0]);
                            }}
                            onClick={() => fileInputRef.current?.click()}
                            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer ${
                              dragActive
                                ? 'border-[#C46B79] bg-[#F8DCE1]'
                                : 'border-[#DFB0B8] bg-[#FCEEEF]'
                            }`}
                          >
                            <FolderUp className="w-8 h-8 text-[#9E4554] mx-auto mb-2" />
                            <p className="text-xs font-semibold text-[#142347]">
                              {deviceUploading
                                ? 'Uploading...'
                                : 'Click or Drag & Drop Image (JPG/PNG/WEBP) or Video (MP4/WEBM)'}
                            </p>
                          </div>
                          {deviceUploadedFileName && (
                            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-500/40 text-emerald-800 text-xs flex items-center gap-2">
                              <Check className="w-4 h-4" />
                              <span>Uploaded: {deviceUploadedFileName}</span>
                            </div>
                          )}
                          {deviceUploadError && (
                            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-500/40 text-rose-800 text-xs flex items-center gap-2">
                              <AlertTriangle className="w-4 h-4" />
                              <span>{deviceUploadError}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {photoSourceMode === 'local_storage' && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-56 overflow-y-auto">
                          {localStoragePhotos.map((item) => (
                            <div
                              key={item.id}
                              onClick={() =>
                                setPhotoForm((prev) => ({
                                  ...prev,
                                  imageUrl: item.url || item.dataUrl || '',
                                  mediaType: 'image',
                                }))
                              }
                              className="p-2 rounded-xl border border-[#E8BFC6] bg-[#FDF2F4] cursor-pointer hover:border-[#B85D6B]"
                            >
                              <img
                                src={item.url || item.dataUrl}
                                alt={item.name}
                                className="w-full aspect-[16/10] object-cover rounded-lg mb-1"
                              />
                              <p className="text-[10px] text-[#142347] truncate">{item.name}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {photoSourceMode === 'url' && (
                        <div className="space-y-3">
                          <input
                            id="admin-photo-image-url"
                            name="photoImageUrl"
                            aria-label="Image or poster URL"
                            type="text"
                            value={photoForm.imageUrl}
                            onChange={(e) =>
                              setPhotoForm({ ...photoForm, imageUrl: e.target.value })
                            }
                            className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-4 py-2.5 text-xs text-[#142347] font-mono"
                          />
                          {photoForm.mediaType === 'video' && (
                            <input
                              id="admin-photo-video-url"
                              name="photoVideoUrl"
                              aria-label="Video URL"
                              type="text"
                              placeholder="Video URL (.mp4 / .webm)"
                              value={photoForm.videoUrl}
                              onChange={(e) =>
                                setPhotoForm({ ...photoForm, videoUrl: e.target.value })
                              }
                              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-4 py-2.5 text-xs text-[#142347] font-mono"
                            />
                          )}
                        </div>
                      )}

                      <textarea
                        id="admin-photo-caption"
                        name="photoCaption"
                        aria-label="Caption or event description"
                        rows={2}
                        value={photoForm.caption}
                        onChange={(e) => setPhotoForm({ ...photoForm, caption: e.target.value })}
                        className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-4 py-2 text-xs text-[#142347]"
                      />
                    </div>

                    <div className="bg-[#FDF2F4] border border-[#E8BFC6] rounded-2xl p-4 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <span className="text-xs font-semibold text-[#625565] uppercase block">
                          Live Preview
                        </span>
                        <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#E8BFC6] bg-black flex items-center justify-center">
                          {photoForm.mediaType === 'video' && photoForm.videoUrl ? (
                            <video src={photoForm.videoUrl} controls className="w-full h-full" />
                          ) : photoForm.imageUrl ? (
                            <img
                              src={photoForm.imageUrl}
                              alt="Preview"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Camera className="w-8 h-8 text-[#8C7A88]" />
                          )}
                        </div>
                      </div>

                      {photoSuccessMsg && (
                        <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs">
                          {photoSuccessMsg}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={photoActionLoading || (!photoForm.imageUrl && !photoForm.videoUrl)}
                        className="w-full py-3 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] font-bold text-xs uppercase disabled:opacity-50"
                      >
                        {photoActionLoading
                          ? 'Saving...'
                          : editingPhoto
                          ? 'Save Changes'
                          : 'Publish to Gallery'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* Category Browser */}
              {selectedGalleryCategory === null ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-serif font-bold text-[#142347]">
                      Select Gallery Category
                    </h2>
                    <button
                      onClick={() => setSelectedGalleryCategory('ALL')}
                      className="px-3.5 py-1.5 rounded-xl bg-white border border-[#DFB0B8] text-xs font-semibold text-[#A64857]"
                    >
                      View All ({galleryList.length}) →
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {GALLERY_CATEGORY_CARDS.map((cat) => {
                      const count = galleryList.filter(
                        (g) => mapGalleryCategory(g.category) === cat.id || g.category === cat.id
                      ).length;
                      return (
                        <div
                          key={cat.id}
                          onClick={() => {
                            setSelectedGalleryCategory(cat.id);
                            setPhotoForm((prev) => ({ ...prev, category: cat.id }));
                          }}
                          className="rounded-2xl bg-white border border-[#E8BFC6] hover:border-[#B85D6B] overflow-hidden cursor-pointer"
                        >
                          <div className="relative aspect-[16/10] bg-[#FDF2F4]">
                            <img
                              src={cat.cover}
                              alt={cat.title}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#142347]/90 text-[#F9D5DA] text-[10px] font-bold">
                              {count} Items
                            </span>
                          </div>
                          <div className="p-4">
                            <h3 className="font-serif font-bold text-sm text-[#142347]">{cat.title}</h3>
                            <p className="text-[11px] text-[#625565] mt-0.5">{cat.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-[#E8BFC6]">
                    <button
                      onClick={() => setSelectedGalleryCategory(null)}
                      className="px-3 py-1.5 rounded-xl bg-[#F8DCE1] text-xs text-[#233359] font-semibold"
                    >
                      ← Back to Categories
                    </button>
                    <h3 className="font-serif font-bold text-[#142347]">{selectedGalleryCategory}</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {galleryList
                      .filter((g) =>
                        selectedGalleryCategory === 'ALL'
                          ? true
                          : mapGalleryCategory(g.category) === selectedGalleryCategory ||
                            g.category === selectedGalleryCategory
                      )
                      .map((photo) => (
                        <div
                          key={photo.id}
                          className="bg-white border border-[#E8BFC6] rounded-2xl overflow-hidden flex flex-col"
                        >
                          <div className="aspect-[16/10] bg-[#FDF2F4] relative">
                            <img
                              src={photo.imageUrl}
                              alt={photo.title}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#142347]/90 text-[#F9D5DA] text-[10px] font-bold">
                              {mapGalleryCategory(photo.category)}
                            </span>
                          </div>
                          <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                            <div>
                              <h4 className="font-serif font-bold text-sm text-[#142347]">
                                {photo.title}
                              </h4>
                              <p className="text-xs text-[#625565] line-clamp-2 mt-1">
                                {photo.caption}
                              </p>
                            </div>
                            <div className="flex gap-2 pt-2 border-t border-[#E8BFC6]">
                              <button
                                onClick={() => openEditPhotoInStudio(photo)}
                                className="flex-1 py-1.5 rounded-lg bg-[#F8DCE1] text-[#A64857] text-xs font-semibold"
                              >
                                Replace / Edit
                              </button>
                              <button
                                onClick={() => handleDeletePhoto(photo.id, photo.title)}
                                className="p-1.5 rounded-lg bg-rose-50 text-rose-800"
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
        <div className="min-h-screen bg-[#FDF2F4] text-[#142347] flex items-center justify-center font-serif">
          Loading Admin Workspace...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
