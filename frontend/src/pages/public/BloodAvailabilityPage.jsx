import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Filter,
  Droplets,
  Building2,
  Users,
  MapPin,
  Phone,
  Clock,
  HeartHandshake,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { bloodAPI } from '../../services/api';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import StatusBadge from '../../components/StatusBadge';
import MedicalDisclaimer from '../../components/MedicalDisclaimer';
import { CardSkeleton, TableSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

const BloodAvailabilityPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedGroup, setSelectedGroup] = useState(searchParams.get('bloodGroup') || '');
  const [selectedLocation, setSelectedLocation] = useState(searchParams.get('location') || '');
  const [selectedUrgency, setSelectedUrgency] = useState(searchParams.get('urgency') || 'Normal');

  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const executeSearch = async (group, location, urgency) => {
    setLoading(true);
    setError(null);
    try {
      const res = await bloodAPI.search({
        bloodGroup: group,
        location,
        urgency,
      });
      if (res.data.success) {
        setSearchResults(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Unable to fetch blood availability data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    executeSearch(selectedGroup, selectedLocation, selectedUrgency);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({
      bloodGroup: selectedGroup,
      location: selectedLocation,
      urgency: selectedUrgency,
    });
    executeSearch(selectedGroup, selectedLocation, selectedUrgency);
  };

  const handleReset = () => {
    setSelectedGroup('');
    setSelectedLocation('');
    setSelectedUrgency('Normal');
    setSearchParams({});
    executeSearch('', '', 'Normal');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-bold uppercase tracking-wider mb-2">
          <Droplets className="w-3.5 h-3.5" /> Live Availability Engine
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Blood Availability & Matching Directory
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-2xl">
          Search real-time blood bank inventory and compatible voluntary donors in your district using RBC compatibility protocols.
        </p>
      </div>

      {/* Search Bar / Filter Panel */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* Blood Group */}
          <div className="md:col-span-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Blood Group
            </label>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
            >
              <option value="">All Blood Groups</option>
              {bloodGroups.map((bg) => (
                <option key={bg} value={bg}>
                  {bg} Group
                </option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div className="md:col-span-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              City / Hospital Area
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="e.g. Downtown Metro, North Hills"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
              />
            </div>
          </div>

          {/* Urgency */}
          <div className="md:col-span-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Urgency Level
            </label>
            <select
              value={selectedUrgency}
              onChange={(e) => setSelectedUrgency(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
            >
              <option value="Normal">Normal</option>
              <option value="Urgent">Urgent</option>
              <option value="Emergency">Emergency</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="md:col-span-2 flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors flex items-center justify-center gap-1.5 text-sm shadow-md shadow-rose-200"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
              title="Reset Filters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Clinical Disclaimer Notice */}
      <MedicalDisclaimer />

      {/* Results Section */}
      {loading ? (
        <div className="space-y-6">
          <CardSkeleton />
          <TableSkeleton rows={4} cols={5} />
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-center">
          <p className="font-bold">{error}</p>
        </div>
      ) : searchResults ? (
        <div className="space-y-10">
          {/* Summary stats strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center gap-4">
              <div className="p-3 rounded-xl bg-rose-50 text-rose-600">
                <Droplets className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900">
                  {searchResults.totalCompatibleUnits}
                </span>
                <p className="text-xs font-semibold text-slate-500">
                  Available Units (Compatible)
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center gap-4">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900">
                  {searchResults.totalMatchingDonors}
                </span>
                <p className="text-xs font-semibold text-slate-500">
                  Available Voluntary Donors
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center gap-4">
              <div className="p-3 rounded-xl bg-sky-50 text-sky-600">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900">
                  {searchResults.hospitals?.length || 0}
                </span>
                <p className="text-xs font-semibold text-slate-500">
                  Matching Hospital Centers
                </p>
              </div>
            </div>
          </div>

          {/* Section 1: Blood Inventory Stocks */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900">
                Inventory Units by Repository
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                {searchResults.inventory?.length || 0} stocks found
              </span>
            </div>

            {searchResults.inventory && searchResults.inventory.length > 0 ? (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase text-slate-500 tracking-wider">
                      <tr>
                        <th className="px-6 py-4">Blood Group</th>
                        <th className="px-6 py-4">Storage Center / Hospital</th>
                        <th className="px-6 py-4">Available Units</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Last Updated</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {searchResults.inventory.map((item) => (
                        <tr key={item._id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <CompatibilityBadge group={item.bloodGroup} size="sm" />
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-slate-800 font-bold">
                              <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                              <span>{item.location}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-base font-extrabold text-slate-900">
                              {item.availableUnits}{' '}
                              <span className="text-xs font-normal text-slate-500">units</span>
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge
                              type="stock"
                              value={
                                item.availableUnits > 15
                                  ? 'Optimal'
                                  : item.availableUnits > 5
                                  ? 'Low'
                                  : 'Critical'
                              }
                            />
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-500">
                            {new Date(item.lastUpdated).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <EmptyState
                icon={Droplets}
                title="No inventory units found"
                description="There are currently no blood units registered under this specific filter. Check matching voluntary donors below or create an urgent blood request."
              />
            )}
          </div>

          {/* Section 2: Matching Available Donors */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Compatible Voluntary Donors
                </h2>
                <p className="text-xs text-slate-500">
                  Ready to donate upon direct request or hospital coordination.
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {searchResults.donors?.length || 0} donors active
              </span>
            </div>

            {searchResults.donors && searchResults.donors.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {searchResults.donors.map((donor) => (
                  <div
                    key={donor._id}
                    className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <CompatibilityBadge group={donor.bloodGroup} size="md" />
                        <StatusBadge type="verified" value={donor.verified} />
                      </div>

                      <h3 className="font-bold text-slate-900 text-base">
                        {donor.userId?.name || 'Anonymous Donor'}
                      </h3>

                      <div className="space-y-1.5 mt-3 text-xs text-slate-600">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{donor.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>Total Donations: {donor.totalDonations || 0} times</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{donor.userId?.phone || 'Contact via Coordinator'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <StatusBadge type="availability" value={donor.available} />
                      <Link
                        to="/receiver/create-request"
                        className="text-xs font-bold text-rose-600 hover:text-rose-700"
                      >
                        Request Blood →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Users}
                title="No active donors match this filter"
                description="Try expanding your location search or select all blood groups to find universal donors."
              />
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default BloodAvailabilityPage;
