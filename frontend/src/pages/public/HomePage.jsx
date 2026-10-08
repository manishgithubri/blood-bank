import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Droplets,
  Search,
  HeartHandshake,
  ShieldCheck,
  AlertCircle,
  Activity,
  ArrowRight,
  PhoneCall,
  MapPin,
  Clock,
  CheckCircle2,
  Users,
  Building2,
  Sparkles,
} from 'lucide-react';
import { bloodAPI } from '../../services/api';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import StatusBadge from '../../components/StatusBadge';
import MedicalDisclaimer from '../../components/MedicalDisclaimer';

const HomePage = () => {
  const navigate = useNavigate();
  const [bloodStats, setBloodStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Search state
  const [searchGroup, setSearchGroup] = useState('O+');
  const [searchLocation, setSearchLocation] = useState('');
  const [searchUrgency, setSearchUrgency] = useState('Normal');

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const res = await bloodAPI.getAvailability();
        if (res.data.success) {
          setBloodStats(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load blood availability stats:', err);
      } finally {
        setLoadingStats(false);
      }
    };
    fetchAvailability();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(
      `/blood-availability?bloodGroup=${encodeURIComponent(
        searchGroup
      )}&location=${encodeURIComponent(searchLocation)}&urgency=${searchUrgency}`
    );
  };

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 bg-gradient-to-b from-rose-50/70 via-white to-slate-50 border-b border-rose-100/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Col */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-100/80 border border-rose-200 text-rose-700 text-xs font-bold tracking-wide">
                <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                Live MongoDB-Powered Blood Grid
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
                Every Drop Matters.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-rose-700">
                  Save a Life
                </span>{' '}
                in Real-Time.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                A centralized, intelligent blood donor matching and inventory tracking portal connecting voluntary donors, registered hospitals, and critical patients across all eight blood groups.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/register?role=donor"
                  className="flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-lg shadow-rose-600/25 hover:shadow-xl transition-all transform hover:-translate-y-0.5"
                >
                  <HeartHandshake className="w-5 h-5" />
                  <span>Register as a Donor</span>
                </Link>

                <Link
                  to="/blood-availability"
                  className="flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 shadow-sm hover:shadow transition-all"
                >
                  <Search className="w-5 h-5 text-rose-600" />
                  <span>Check Blood Availability</span>
                </Link>
              </div>

              {/* Stats Highlights */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 max-w-lg">
                <div>
                  <h4 className="text-2xl font-black text-slate-900">
                    {bloodStats ? `${bloodStats.totalAvailableUnits}+` : '200+'}
                  </h4>
                  <p className="text-xs font-medium text-slate-500">Units in Stock</p>
                </div>
                <div>
                  <h4 className="text-2xl font-black text-rose-600">
                    {bloodStats ? `${bloodStats.totalAvailableDonors}+` : '50+'}
                  </h4>
                  <p className="text-xs font-medium text-slate-500">Active Donors</p>
                </div>
                <div>
                  <h4 className="text-2xl font-black text-slate-900">100%</h4>
                  <p className="text-xs font-medium text-slate-500">Verified Hospitals</p>
                </div>
              </div>
            </div>

            {/* Right Col: Instant Blood Search Box */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-rose-100 relative">
                <div className="absolute -top-3 -right-3 bg-gradient-to-r from-rose-600 to-rose-700 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-md flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" /> Instant Finder
                </div>

                <h3 className="text-xl font-extrabold text-slate-900 mb-1">
                  Search Blood Availability
                </h3>
                <p className="text-xs text-slate-500 mb-6">
                  Check available units, compatible donors, and hospitals in your area.
                </p>

                <form onSubmit={handleSearchSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Required Blood Group
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {bloodGroups.map((group) => (
                        <button
                          key={group}
                          type="button"
                          onClick={() => setSearchGroup(group)}
                          className={`py-2 text-sm font-bold rounded-xl transition-all border ${
                            searchGroup === group
                              ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-200'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {group}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Location / City
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        placeholder="e.g. Downtown Metro, Westside"
                        value={searchLocation}
                        onChange={(e) => setSearchLocation(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Urgency Level
                    </label>
                    <select
                      value={searchUrgency}
                      onChange={(e) => setSearchUrgency(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50 font-medium"
                    >
                      <option value="Normal">Normal (Routine scheduled procedure)</option>
                      <option value="Urgent">Urgent (Within 24 hours)</option>
                      <option value="Emergency">Emergency (Immediate trauma / ICU)</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 py-3.5 rounded-xl font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 shadow-md"
                  >
                    <Search className="w-4 h-4" />
                    <span>Search Compatible Blood</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Real-Time Blood Stock Overview Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-600 mb-1">
              <Activity className="w-4 h-4" /> Real-Time MongoDB Aggregations
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Blood Stock & Donor Availability
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Live unit count aggregated across partner blood repositories and verified voluntary donors.
            </p>
          </div>
          <Link
            to="/blood-availability"
            className="inline-flex items-center gap-1 text-sm font-bold text-rose-600 hover:text-rose-700"
          >
            <span>View Full Inventory Details</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 8 Blood Groups Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
          {bloodStats?.groups ? (
            bloodStats.groups.map((group) => (
              <div
                key={group.bloodGroup}
                className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col items-center text-center group"
              >
                <CompatibilityBadge group={group.bloodGroup} size="lg" className="mb-3 group-hover:scale-105 transition-transform" />
                <span className="text-2xl font-black text-slate-900">
                  {group.availableUnits}
                </span>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  Units
                </span>
                <div className="mt-3 w-full pt-2 border-t border-slate-100 flex flex-col gap-1 items-center">
                  <StatusBadge type="stock" value={group.stockStatus} />
                  <span className="text-[10px] text-slate-400 font-medium">
                    {group.availableDonors} donor(s)
                  </span>
                </div>
              </div>
            ))
          ) : (
            // Skeleton fallback
            Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm animate-pulse h-40 flex flex-col items-center justify-center gap-2"
              >
                <div className="w-12 h-12 bg-slate-200 rounded-xl"></div>
                <div className="w-8 h-4 bg-slate-200 rounded"></div>
              </div>
            ))
          )}
        </div>

        <div className="mt-6">
          <MedicalDisclaimer compact={true} />
        </div>
      </section>

      {/* 3. Emergency Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-rose-900 via-rose-800 to-slate-900 text-white p-8 sm:p-12 relative overflow-hidden shadow-2xl">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 transform skew-x-12 pointer-events-none"></div>

          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/30 border border-rose-400/40 text-xs font-bold uppercase tracking-wider text-rose-200">
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
              Critical Medical Protocol
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Facing an Immediate Transfusion Emergency?
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Don't wait. Create an emergency blood request immediately. Our system flags urgent requests to verified available donors in the vicinity and reserves matching units in participating medical centers.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/receiver/create-request"
                className="px-6 py-3.5 rounded-xl font-bold text-slate-900 bg-white hover:bg-slate-100 shadow-lg transition-transform transform hover:-translate-y-0.5 flex items-center gap-2"
              >
                <span>Submit Emergency Request</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="tel:18002566343"
                className="px-6 py-3.5 rounded-xl font-bold text-white bg-rose-700/60 hover:bg-rose-700 border border-rose-500/40 transition-colors flex items-center gap-2"
              >
                <PhoneCall className="w-4 h-4 text-rose-300" />
                <span>Call Hotline: 1-800-BLOOD-HELP</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
            Streamlined Coordination
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-1">
            How HemoSync Works
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            A secure end-to-end bridge between donors, patients, and healthcare facilities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm relative">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 font-black text-lg flex items-center justify-center mb-4">
              01
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Register & Verify
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Donors create their profile with blood group, location, and health parameters. Administrators review and verify donor records for medical credibility.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm relative">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 font-black text-lg flex items-center justify-center mb-4">
              02
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Smart Compatibility Match
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              When a blood request is submitted, our algorithmic matching engine identifies compatible donor groups (e.g. O- universal, A+ matches) and checks nearby inventories.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm relative">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 font-black text-lg flex items-center justify-center mb-4">
              03
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Donation & Fulfillment
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Donors accept requests, schedule donation appointments at registered hospitals, and track completed records, updating live inventories seamlessly.
            </p>
          </div>
        </div>
      </section>

      {/* 5. "Become a Donor" CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4" /> Be a Hero Today
            </div>
            <h3 className="text-3xl font-extrabold tracking-tight">
              One Blood Donation Can Save Up to 3 Lives
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Join thousands of community donors. Manage your availability schedule, view nearby hospital drives, and receive notifications whenever someone needs your exact blood type.
            </p>
          </div>
          <Link
            to="/register?role=donor"
            className="px-8 py-4 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-lg shadow-rose-600/30 transition-all shrink-0 flex items-center gap-2 text-base"
          >
            <HeartHandshake className="w-5 h-5" />
            <span>Join Donor Registry</span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
