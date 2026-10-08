import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  Filter,
  MapPin,
  ShieldCheck,
  Heart,
  Phone,
  Mail,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { donorAPI } from '../../services/api';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import StatusBadge from '../../components/StatusBadge';
import MedicalDisclaimer from '../../components/MedicalDisclaimer';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

const FindDonorPage = () => {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [availableOnly, setAvailableOnly] = useState(true);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const fetchDonors = async () => {
    setLoading(true);
    try {
      const res = await donorAPI.getAll({
        search,
        bloodGroup,
        available: availableOnly ? 'true' : '',
      });
      if (res.data.success) {
        setDonors(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonors();
  }, [bloodGroup, availableOnly]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDonors();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-bold uppercase tracking-wider mb-2">
          <Heart className="w-3.5 h-3.5 fill-rose-600" /> Voluntary Donor Community
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Find Registered Blood Donors
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-2xl">
          Connect directly with verified and available blood donors across all blood groups in your area.
        </p>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search donor name, city, address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
            >
              <option value="">All Blood Groups</option>
              {bloodGroups.map((g) => (
                <option key={g} value={g}>
                  {g} Donors
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="rounded text-rose-600 focus:ring-rose-500 w-4 h-4"
              />
              <span>Available Only</span>
            </label>

            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition-colors"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      <MedicalDisclaimer compact={true} />

      {/* Donor Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : donors.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {donors.map((donor) => (
            <div
              key={donor._id}
              className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <CompatibilityBadge group={donor.bloodGroup} size="lg" />
                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-snug">
                        {donor.userId?.name || 'Verified Donor'}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">
                        {donor.age} yrs • {donor.gender}
                      </p>
                    </div>
                  </div>
                  <StatusBadge type="verified" value={donor.verified} />
                </div>

                <div className="space-y-2 text-xs text-slate-600 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100 mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{donor.location} ({donor.address})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{donor.userId?.phone || 'Confidential'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{donor.userId?.email || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      Total Donations:{' '}
                      <strong className="text-slate-800">{donor.totalDonations || 0}</strong>{' '}
                      times
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <StatusBadge type="availability" value={donor.available} />
                <Link
                  to={`/receiver/create-request?bloodGroup=${encodeURIComponent(
                    donor.bloodGroup
                  )}&location=${encodeURIComponent(donor.location)}`}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-xs"
                >
                  Send Request
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title="No donors match your search criteria"
          description="Try broadening your location keywords or clearing the available-only filter."
        />
      )}
    </div>
  );
};

export default FindDonorPage;
