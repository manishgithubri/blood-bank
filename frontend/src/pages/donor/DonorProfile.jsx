import React, { useState, useEffect } from 'react';
import { User, ShieldCheck, MapPin, Calendar, Heart, Save, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { donorAPI } from '../../services/api';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import StatusBadge from '../../components/StatusBadge';

const DonorProfile = () => {
  const { user, donorProfile, updateDonorState } = useAuth();
  const { success, error } = useToast();

  const [donor, setDonor] = useState(donorProfile);
  const [bloodGroup, setBloodGroup] = useState(donorProfile?.bloodGroup || 'O+');
  const [age, setAge] = useState(donorProfile?.age || 25);
  const [gender, setGender] = useState(donorProfile?.gender || 'Male');
  const [location, setLocation] = useState(donorProfile?.location || '');
  const [address, setAddress] = useState(donorProfile?.address || '');
  const [available, setAvailable] = useState(donorProfile?.available ?? true);
  const [lastDonationDate, setLastDonationDate] = useState(
    donorProfile?.lastDonationDate
      ? new Date(donorProfile.lastDonationDate).toISOString().split('T')[0]
      : ''
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (donorProfile) {
      setDonor(donorProfile);
      setBloodGroup(donorProfile.bloodGroup);
      setAge(donorProfile.age);
      setGender(donorProfile.gender);
      setLocation(donorProfile.location);
      setAddress(donorProfile.address);
      setAvailable(donorProfile.available);
      if (donorProfile.lastDonationDate) {
        setLastDonationDate(
          new Date(donorProfile.lastDonationDate).toISOString().split('T')[0]
        );
      }
    }
  }, [donorProfile]);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!donor?._id) {
      error('No linked donor profile found to update.');
      return;
    }

    setLoading(true);
    try {
      const res = await donorAPI.update(donor._id, {
        bloodGroup,
        age: Number(age),
        gender,
        location,
        address,
        available,
        lastDonationDate: lastDonationDate || null,
      });

      if (res.data.success) {
        setDonor(res.data.data);
        updateDonorState(res.data.data);
        success('Donor profile updated successfully!');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile';
      error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Donor Medical Profile
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Keep your address, contact, and blood availability parameters updated for emergency matching.
        </p>
      </div>

      {/* Verification status header card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <CompatibilityBadge group={bloodGroup} size="lg" />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-slate-900 text-lg">{user?.name}</h3>
              <StatusBadge type="verified" value={donor?.verified} />
            </div>
            <p className="text-xs text-slate-500">
              Registered Account: {user?.email} • {user?.phone}
            </p>
          </div>
        </div>

        <StatusBadge type="availability" value={available} />
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
        <h3 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2">
          <Heart className="w-4 h-4 text-rose-600" />
          Donor Parameters
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Blood Group
            </label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-rose-600 bg-slate-50/50"
            >
              {bloodGroups.map((g) => (
                <option key={g} value={g}>
                  {g} Group
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Age (Years)
            </label>
            <input
              type="number"
              min={18}
              max={65}
              required
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Gender
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              City / Medical Area
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Downtown Metro"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Street / Residential Address
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 450 Pine Ave, Apt 3B"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Last Whole Blood Donation Date
            </label>
            <input
              type="date"
              value={lastDonationDate}
              onChange={(e) => setLastDonationDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50"
            />
          </div>

          <div className="flex flex-col justify-end">
            <label className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer">
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
                className="w-5 h-5 rounded text-rose-600 focus:ring-rose-500"
              />
              <span className="text-xs font-bold text-slate-800">
                Mark Profile as Active & Available for Immediate Transfusion
              </span>
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-md shadow-rose-200 flex items-center gap-2 text-sm disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Saving Changes...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default DonorProfile;
