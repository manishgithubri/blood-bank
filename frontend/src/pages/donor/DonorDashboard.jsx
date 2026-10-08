import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  Droplets,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  PlusCircle,
  ToggleLeft,
  ToggleRight,
  MapPin,
  Building2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { donorAPI, requestAPI, donationAPI } from '../../services/api';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import StatusBadge from '../../components/StatusBadge';
import StatCard from '../../components/StatCard';
import { CardSkeleton, TableSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

const DonorDashboard = () => {
  const { user, donorProfile, updateDonorState } = useAuth();
  const { success, error } = useToast();

  const [donor, setDonor] = useState(donorProfile);
  const [requests, setRequests] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingAvailability, setTogglingAvailability] = useState(false);

  const fetchDonorData = async () => {
    setLoading(true);
    try {
      // 1. Fetch current donor profile if not in context
      if (!donor?._id) {
        const donorsRes = await donorAPI.getAll({ search: user?.email });
        if (donorsRes.data.success && donorsRes.data.data.length > 0) {
          const myDonor = donorsRes.data.data.find(d => d.userId?._id === user?._id || d.userId === user?._id);
          if (myDonor) {
            setDonor(myDonor);
            updateDonorState(myDonor);
          }
        }
      }

      // 2. Fetch pending requests
      const reqRes = await requestAPI.getAll({ status: 'Pending' });
      if (reqRes.data.success) {
        setRequests(reqRes.data.data.slice(0, 5));
      }

      // 3. Fetch my donations
      const donRes = await donationAPI.getAll({ myDonations: 'true' });
      if (donRes.data.success) {
        setDonations(donRes.data.data.slice(0, 5));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonorData();
  }, [user]);

  const handleToggleAvailability = async () => {
    if (!donor?._id) return;
    setTogglingAvailability(true);
    try {
      const newStatus = !donor.available;
      const res = await donorAPI.updateAvailability(donor._id, { available: newStatus });
      if (res.data.success) {
        setDonor(res.data.data);
        updateDonorState(res.data.data);
        success(`Availability status set to ${newStatus ? 'Available' : 'Resting/Unavailable'}`);
      }
    } catch (err) {
      error('Failed to update availability status.');
    } finally {
      setTogglingAvailability(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <TableSkeleton rows={4} cols={4} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-rose-600 to-rose-700 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl shadow-rose-600/15">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-500/50 border border-rose-400/40">
              Verified Donor Portal
            </span>
            {donor?.verified && (
              <span className="flex items-center gap-1 text-xs font-semibold text-rose-200">
                <ShieldCheck className="w-4 h-4 text-white" /> Medically Certified
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-xs sm:text-sm text-rose-100 max-w-xl">
            Blood Group: <strong>{donor?.bloodGroup || 'Not set'}</strong> • Area: {donor?.location || 'Central'}
          </p>
        </div>

        {/* Quick availability toggle button */}
        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 flex items-center gap-4">
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-rose-200">
              Your Current Status
            </span>
            <span className="text-sm font-extrabold">
              {donor?.available ? 'Available to Donate' : 'Resting / Unavailable'}
            </span>
          </div>
          <button
            onClick={handleToggleAvailability}
            disabled={togglingAvailability}
            className={`px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all ${
              donor?.available
                ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {donor?.available ? 'Mark Resting' : 'Mark Ready'}
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Blood Group"
          value={donor?.bloodGroup || 'N/A'}
          subtext="Standard ABO/Rh typing"
          icon={Droplets}
          color="rose"
        />
        <StatCard
          title="Total Lifetime Donations"
          value={donor?.totalDonations || 0}
          subtext="Units given to recipients"
          icon={Heart}
          color="emerald"
        />
        <StatCard
          title="Last Donation"
          value={
            donor?.lastDonationDate
              ? new Date(donor.lastDonationDate).toLocaleDateString()
              : 'None recorded'
          }
          subtext="Eligible to donate 56 days post"
          icon={Calendar}
          color="blue"
        />
        <StatCard
          title="Availability"
          value={donor?.available ? 'Ready Now' : 'Off-Duty'}
          subtext="Visible to emergency search"
          icon={donor?.available ? CheckCircle2 : Clock}
          color={donor?.available ? 'emerald' : 'amber'}
        />
      </div>

      {/* Grid: Urgent Community Requests & Recent Donations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Urgent Requests */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
              Community Blood Requests
            </h2>
            <Link
              to="/donor/requests"
              className="text-xs font-bold text-rose-600 hover:text-rose-700"
            >
              View All Requests →
            </Link>
          </div>

          {requests.length > 0 ? (
            <div className="space-y-3">
              {requests.map((req) => (
                <div
                  key={req._id}
                  className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs hover:shadow-sm transition-shadow flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <CompatibilityBadge group={req.bloodGroup} size="md" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">
                          {req.unitsRequired} unit(s) needed
                        </span>
                        <StatusBadge type="urgency" value={req.urgency} />
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>{req.hospitalName} ({req.location})</span>
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/donor/requests"
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors shrink-0"
                  >
                    Respond
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Droplets}
              title="No pending requests"
              description="There are currently no urgent blood requests matching your profile."
            />
          )}
        </div>

        {/* Right: My Recent Donations */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
              My Donation History
            </h2>
            <Link
              to="/donor/donations"
              className="text-xs font-bold text-rose-600 hover:text-rose-700"
            >
              Log Donation →
            </Link>
          </div>

          {donations.length > 0 ? (
            <div className="space-y-3">
              {donations.map((don) => (
                <div
                  key={don._id}
                  className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center justify-between gap-3"
                >
                  <div>
                    <span className="font-bold text-slate-900 text-sm">
                      {don.units} unit of {don.bloodGroup}
                    </span>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {don.hospitalName} •{' '}
                      {new Date(don.donationDate).toLocaleDateString()}
                    </p>
                  </div>
                  <StatusBadge type="status" value={don.status} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Heart}
              title="No donation records yet"
              description="After donating blood at an affiliated hospital, you can record your donation here."
              actionLabel="Log a Donation"
              onAction={() => window.location.assign('/donor/donations')}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default DonorDashboard;
