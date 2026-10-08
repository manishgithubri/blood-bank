import React, { useState, useEffect } from 'react';
import { HeartHandshake, Search, ShieldCheck, ShieldAlert, Check, X } from 'lucide-react';
import { donorAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import StatusBadge from '../../components/StatusBadge';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

const AdminDonors = () => {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const { success, error } = useToast();

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const fetchDonors = async () => {
    setLoading(true);
    try {
      const res = await donorAPI.getAll({ search, bloodGroup });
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
  }, [bloodGroup]);

  const handleToggleVerify = async (donor) => {
    try {
      const updatedVerified = !donor.verified;
      const res = await donorAPI.update(donor._id, { verified: updatedVerified });
      if (res.data.success) {
        success(
          `Donor ${donor.userId?.name || ''} marked as ${
            updatedVerified ? 'Verified' : 'Unverified'
          }`
        );
        fetchDonors();
      }
    } catch (err) {
      error('Failed to update verification status.');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchDonors();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Donor Medical Verification & Directory
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review, authenticate, and medically verify registered blood donors across the regional grid.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search donor name, city, address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-slate-50/50"
            >
              <option value="">All Blood Groups</option>
              {bloodGroups.map((bg) => (
                <option key={bg} value={bg}>
                  {bg} Group
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors text-xs shadow-sm"
            >
              Filter
            </button>
          </div>
        </form>
      </div>

      {/* Donors Table */}
      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : donors.length > 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase text-slate-500 tracking-wider">
                <tr>
                  <th className="px-6 py-4">Donor Name</th>
                  <th className="px-6 py-4">Blood Group</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Total Donations</th>
                  <th className="px-6 py-4">Availability</th>
                  <th className="px-6 py-4">Verified Status</th>
                  <th className="px-6 py-4 text-right">Verification Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {donors.map((donor) => (
                  <tr key={donor._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <span className="font-bold text-slate-900 block">
                          {donor.userId?.name || 'Unnamed Donor'}
                        </span>
                        <span className="text-xs text-slate-400">
                          {donor.age} yrs • {donor.gender} • {donor.userId?.phone}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <CompatibilityBadge group={donor.bloodGroup} size="sm" />
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-xs">
                      {donor.location}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900 text-xs">
                      {donor.totalDonations || 0} times
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge type="availability" value={donor.available} />
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge type="verified" value={donor.verified} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleToggleVerify(donor)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                          donor.verified
                            ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {donor.verified ? 'Revoke Verification' : 'Verify Donor'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={HeartHandshake}
          title="No donors found"
          description="Try broadening your search keyword or clearing blood group filters."
        />
      )}
    </div>
  );
};

export default AdminDonors;
