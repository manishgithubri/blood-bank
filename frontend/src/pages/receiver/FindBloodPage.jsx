import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Droplets,
  Users,
  Building2,
  MapPin,
  Phone,
  CheckCircle,
  PlusCircle,
  Filter,
} from 'lucide-react';
import { bloodAPI } from '../../services/api';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import StatusBadge from '../../components/StatusBadge';
import MedicalDisclaimer from '../../components/MedicalDisclaimer';
import { CardSkeleton, TableSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

const FindBloodPage = () => {
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [location, setLocation] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const doSearch = async (bg, loc) => {
    setLoading(true);
    try {
      const res = await bloodAPI.search({ bloodGroup: bg, location: loc });
      if (res.data.success) {
        setResults(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    doSearch(bloodGroup, location);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    doSearch(bloodGroup, location);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Locate Blood & Matching Donors
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Search hospital repository stockpiles and voluntary donors compatible with your patient's blood type.
        </p>
      </div>

      {/* Search Header Form */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Patient Blood Group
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

          <div className="md:col-span-6">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              City / Hospital Area
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="e.g. Downtown Metro, Westside"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm shadow-rose-200 flex items-center justify-center gap-1.5 text-sm"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </div>
        </form>
      </div>

      <MedicalDisclaimer compact={true} />

      {/* Results */}
      {loading ? (
        <div className="space-y-6">
          <CardSkeleton />
          <TableSkeleton rows={4} cols={4} />
        </div>
      ) : results ? (
        <div className="space-y-8">
          {/* Compatibility notice card */}
          <div className="bg-rose-50/60 border border-rose-100 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-rose-900 block">
                Compatible Donor Groups for {bloodGroup} Recipient:
              </span>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {results.query?.compatibleGroups?.map((cg) => (
                  <span
                    key={cg}
                    className="px-2 py-0.5 rounded-md bg-white border border-rose-200 text-rose-700 font-extrabold text-xs shadow-2xs"
                  >
                    {cg}
                  </span>
                ))}
              </div>
            </div>

            <Link
              to={`/receiver/create-request?bloodGroup=${encodeURIComponent(
                bloodGroup
              )}&location=${encodeURIComponent(location)}`}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm flex items-center gap-1.5 shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Request Blood Now</span>
            </Link>
          </div>

          {/* Grid of Results */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Inventory Units */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <Droplets className="w-4 h-4 text-rose-600" />
                <span>Compatible Stock Units ({results.totalCompatibleUnits})</span>
              </h3>

              {results.inventory && results.inventory.length > 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm divide-y divide-slate-100 overflow-hidden">
                  {results.inventory.map((inv) => (
                    <div
                      key={inv._id}
                      className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <CompatibilityBadge group={inv.bloodGroup} size="sm" />
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">{inv.location}</h4>
                          <span className="text-xs text-slate-500">
                            Updated: {new Date(inv.lastUpdated).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-base font-extrabold text-slate-900">
                          {inv.availableUnits} units
                        </span>
                        <StatusBadge
                          type="stock"
                          value={
                            inv.availableUnits > 15
                              ? 'Optimal'
                              : inv.availableUnits > 5
                              ? 'Low'
                              : 'Critical'
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Droplets}
                  title="No compatible stock in inventory"
                  description="Check voluntary donors below or create an urgent requisition."
                />
              )}
            </div>

            {/* Donors */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-rose-600" />
                <span>Matching Donors ({results.totalMatchingDonors})</span>
              </h3>

              {results.donors && results.donors.length > 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm divide-y divide-slate-100 overflow-hidden">
                  {results.donors.map((don) => (
                    <div
                      key={don._id}
                      className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <CompatibilityBadge group={don.bloodGroup} size="sm" />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-slate-800 text-sm">
                              {don.userId?.name || 'Voluntary Donor'}
                            </h4>
                            <StatusBadge type="verified" value={don.verified} />
                          </div>
                          <span className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" />
                            {don.location} • {don.totalDonations || 0} lifetime donations
                          </span>
                        </div>
                      </div>
                      <Link
                        to={`/receiver/create-request?bloodGroup=${encodeURIComponent(
                          don.bloodGroup
                        )}&location=${encodeURIComponent(don.location)}`}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors shrink-0"
                      >
                        Request
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Users}
                  title="No available donors"
                  description="No registered donors with compatible blood are active in this search query."
                />
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default FindBloodPage;
