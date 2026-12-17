'use client';

import React, { useState } from 'react';
import {
  Users,
  CreditCard,
  Shield,
  Plus,
  Trash2,
  Building2,
  Edit,
  Save,
  X,
} from 'lucide-react';
import { Booking, Facility, Hall, User, UserRole } from '@/types';

interface OperationsAdminPanelProps {
  mode: 'PAYMENTS' | 'CUSTOMERS' | 'STAFF' | 'HALLS_FACILITIES';
  bookings: Booking[];
  users: User[];
  halls: Hall[];
  facilities: Facility[];
  currentUser: User | null;
  onRefresh: () => void;
}

export default function OperationsAdminPanel({
  mode,
  bookings,
  users,
  halls,
  facilities,
  currentUser,
  onRefresh,
}: OperationsAdminPanelProps) {
  // Staff form
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffRole, setStaffRole] = useState<UserRole>('STAFF');
  const [staffPassword, setStaffPassword] = useState('');

  // Hall edit modal
  const [editingHall, setEditingHall] = useState<Hall | null>(null);
  const [hallMorning, setHallMorning] = useState('');
  const [hallEvening, setHallEvening] = useState('');
  const [hallFull, setHallFull] = useState('');
  const [hallTagline, setHallTagline] = useState('');

  // Facility form
  const [facTitle, setFacTitle] = useState('');
  const [facCategory, setFacCategory] = useState('Comfort');
  const [facSpec, setFacSpec] = useState('');
  const [facDesc, setFacDesc] = useState('');

  const handleMarkPaid = async (b: Booking) => {
    const res = await fetch(`/api/bookings/${b.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        paymentStatus: 'PAID',
        pricing: {
          ...b.pricing,
          advancePaid: b.pricing.grandTotal,
          balanceRemaining: 0,
        },
      }),
    });
    if (res.ok) onRefresh();
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: staffName,
        email: staffEmail,
        phone: staffPhone,
        role: staffRole,
        password: staffPassword,
      }),
    });
    if (res.ok) {
      setStaffName('');
      setStaffEmail('');
      setStaffPhone('');
      setStaffPassword('');
      onRefresh();
    } else {
      const err = await res.json();
      alert(err.error || 'Failed to add staff user');
    }
  };

  const handleDeleteStaff = async (id: string) => {
    if (!confirm('Remove this user account?')) return;
    const res = await fetch(`/api/staff/${id}`, { method: 'DELETE' });
    if (res.ok) onRefresh();
    else {
      const err = await res.json();
      alert(err.error || 'Cannot remove user');
    }
  };

  const handleSaveHall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHall) return;
    const res = await fetch(`/api/halls/${editingHall.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tagline: hallTagline,
        basePriceMorning: Number(hallMorning),
        basePriceEvening: Number(hallEvening),
        basePriceFullDay: Number(hallFull),
      }),
    });
    if (res.ok) {
      setEditingHall(null);
      onRefresh();
    }
  };

  const handleCreateFacility = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/facilities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: facTitle,
        category: facCategory,
        spec: facSpec,
        description: facDesc,
        icon: 'Sparkles',
      }),
    });
    if (res.ok) {
      setFacTitle('');
      setFacSpec('');
      setFacDesc('');
      onRefresh();
    }
  };

  const handleDeleteFacility = async (id: string) => {
    if (!confirm('Remove this facility?')) return;
    const res = await fetch(`/api/facilities/${id}`, { method: 'DELETE' });
    if (res.ok) onRefresh();
  };

  if (mode === 'PAYMENTS') {
    const activeBookings = bookings.filter((b) => b.bookingStatus !== 'BLOCKED');
    const collected = activeBookings.reduce((s, b) => s + (b.pricing?.advancePaid || 0), 0);
    const pendingBalance = activeBookings
      .filter((b) => b.bookingStatus !== 'CANCELLED')
      .reduce((s, b) => s + (b.pricing?.balanceRemaining || 0), 0);

    return (
      <div className="space-y-6 animate-in fade-in">
        <div>
          <h1 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-amber-400" />
            <span>Payments &amp; Recorded Transactions</span>
          </h1>
          <p className="text-xs text-slate-400">
            Actual recorded payments: ₹{collected.toLocaleString('en-IN')} • Outstanding Balance: ₹
            {pendingBalance.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase">
                  <th className="py-3 px-4">Booking #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Method &amp; Txn ID</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Paid</th>
                  <th className="py-3 px-4">Balance</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {activeBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 px-4 font-mono text-amber-400 font-bold">
                      {b.bookingNumber}
                    </td>
                    <td className="py-3 px-4">{b.customerName}</td>
                    <td className="py-3 px-4">
                      <div>{b.paymentMethod || 'N/A'}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {b.transactionId || '-'}
                      </div>
                    </td>
                    <td className="py-3 px-4">₹{b.pricing.grandTotal.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 text-emerald-400 font-bold">
                      ₹{b.pricing.advancePaid.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-amber-300">
                      ₹{b.pricing.balanceRemaining.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {b.paymentStatus !== 'PAID' && b.bookingStatus !== 'CANCELLED' && (
                        <button
                          type="button"
                          onClick={() => handleMarkPaid(b)}
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px]"
                        >
                          Record Full Payment
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'CUSTOMERS') {
    const customerMap = new Map<
      string,
      { name: string; phone: string; email: string; bookingsCount: number; totalSpent: number }
    >();
    bookings
      .filter((b) => b.bookingStatus !== 'BLOCKED')
      .forEach((b) => {
        const key = b.customerPhone || b.customerEmail;
        const existing = customerMap.get(key);
        if (existing) {
          existing.bookingsCount += 1;
          existing.totalSpent += b.pricing?.advancePaid || 0;
        } else {
          customerMap.set(key, {
            name: b.customerName,
            phone: b.customerPhone,
            email: b.customerEmail,
            bookingsCount: 1,
            totalSpent: b.pricing?.advancePaid || 0,
          });
        }
      });
    const customers = Array.from(customerMap.values());

    return (
      <div className="space-y-6 animate-in fade-in">
        <div>
          <h1 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-amber-400" />
            <span>Customers Directory ({customers.length})</span>
          </h1>
          <p className="text-xs text-slate-400">
            Customers with recorded convention hall bookings
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map((c, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2"
            >
              <h3 className="font-serif font-bold text-base text-white">{c.name}</h3>
              <div className="text-xs text-amber-400">{c.phone}</div>
              <div className="text-xs text-slate-400">{c.email}</div>
              <div className="pt-2 border-t border-slate-800 flex justify-between text-xs">
                <span>Bookings: {c.bookingsCount}</span>
                <span className="text-emerald-400 font-bold">
                  Paid: ₹{c.totalSpent.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'STAFF') {
    const isAdmin = currentUser?.role === 'ADMIN';
    return (
      <div className="space-y-6 animate-in fade-in max-w-4xl">
        <div>
          <h1 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
            <Shield className="w-6 h-6 text-amber-400" />
            <span>Staff &amp; Role-Based Access Management</span>
          </h1>
          <p className="text-xs text-slate-400">
            Signed in as <strong>{currentUser?.name}</strong> ({currentUser?.role})
          </p>
        </div>

        {isAdmin && (
          <form
            onSubmit={handleCreateStaff}
            className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4"
          >
            <h3 className="font-serif font-bold text-base text-white">Add Staff / Manager Account</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Phone"
                value={staffPhone}
                onChange={(e) => setStaffPhone(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={staffRole}
                onChange={(e) => setStaffRole(e.target.value as UserRole)}
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="STAFF">STAFF</option>
                <option value="MANAGER">MANAGER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
              <input
                type="password"
                required
                placeholder="Password"
                value={staffPassword}
                onChange={(e) => setStaffPassword(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create Account</span>
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {users.map((u) => (
            <div
              key={u.id}
              className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <strong className="text-sm text-white">{u.name}</strong>
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">
                    {u.role}
                  </span>
                </div>
                <div className="text-xs text-slate-400">{u.email}</div>
              </div>
              {isAdmin && u.id !== 'user-admin' && u.id !== 'user-admin-legacy' && (
                <button
                  type="button"
                  onClick={() => handleDeleteStaff(u.id)}
                  className="p-2 rounded-lg bg-slate-950 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // HALLS_FACILITIES
  return (
    <div className="space-y-8 animate-in fade-in">
      <div>
        <h1 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
          <Building2 className="w-6 h-6 text-amber-400" />
          <span>Convention Halls &amp; Facilities</span>
        </h1>
        <p className="text-xs text-slate-400">
          Edit hall pricing and manage venue facilities
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {halls.map((h) => (
          <div key={h.id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="font-serif font-bold text-lg text-white">{h.name}</h3>
            <p className="text-xs text-slate-400">{h.tagline}</p>
            <div className="space-y-1 text-xs text-slate-300">
              <div>
                Area: {h.areaSqFt.toLocaleString('en-IN')} sq.ft ({h.dimensions})
              </div>
              <div>
                Seating: {h.capacitySeated} | Floating: {h.capacityFloating}
              </div>
              <div className="text-amber-400 font-bold pt-1">
                Morning: ₹{h.basePriceMorning.toLocaleString('en-IN')} | Evening: ₹
                {h.basePriceEvening.toLocaleString('en-IN')} | Full Day: ₹
                {h.basePriceFullDay.toLocaleString('en-IN')}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingHall(h);
                setHallTagline(h.tagline);
                setHallMorning(String(h.basePriceMorning));
                setHallEvening(String(h.basePriceEvening));
                setHallFull(String(h.basePriceFullDay));
              }}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit Hall Rates</span>
            </button>
          </div>
        ))}
      </div>

      {editingHall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <form
            onSubmit={handleSaveHall}
            className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-serif font-bold text-lg text-white">{editingHall.name}</h3>
              <button type="button" onClick={() => setEditingHall(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Tagline</label>
              <input
                type="text"
                value={hallTagline}
                onChange={(e) => setHallTagline(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Morning ₹</label>
                <input
                  type="number"
                  value={hallMorning}
                  onChange={(e) => setHallMorning(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Evening ₹</label>
                <input
                  type="number"
                  value={hallEvening}
                  onChange={(e) => setHallEvening(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Full Day ₹</label>
                <input
                  type="number"
                  value={hallFull}
                  onChange={(e) => setHallFull(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs uppercase flex items-center justify-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save Hall Updates</span>
            </button>
          </form>
        </div>
      )}

      {/* Facilities Management */}
      <div className="space-y-4 pt-4 border-t border-slate-800">
        <h2 className="font-serif font-bold text-xl text-white">
          Venue Facilities ({facilities.length})
        </h2>

        <form
          onSubmit={handleCreateFacility}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3"
        >
          <input
            type="text"
            required
            placeholder="Facility Title"
            value={facTitle}
            onChange={(e) => setFacTitle(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            placeholder="Category (e.g. Comfort)"
            value={facCategory}
            onChange={(e) => setFacCategory(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            placeholder="Specification"
            value={facSpec}
            onChange={(e) => setFacSpec(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            className="rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase"
          >
            + Add Facility
          </button>
          <input
            type="text"
            required
            placeholder="Facility Description"
            value={facDesc}
            onChange={(e) => setFacDesc(e.target.value)}
            className="sm:col-span-4 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          />
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {facilities.map((fac) => (
            <div
              key={fac.id}
              className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-start justify-between gap-2"
            >
              <div>
                <div className="text-[10px] text-amber-400 font-bold uppercase">{fac.category}</div>
                <div className="font-serif font-bold text-sm text-white">{fac.title}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{fac.spec}</div>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteFacility(fac.id)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
