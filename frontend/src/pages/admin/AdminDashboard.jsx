import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  HeartHandshake,
  FileText,
  Boxes,
  Gift,
  ShieldCheck,
  Flame,
  Clock,
  TrendingUp,
  History,
  Building2,
  ArrowRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import { adminAPI } from '../../services/api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import { CardSkeleton, TableSkeleton } from '../../components/LoadingSkeleton';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminOverview = async () => {
      setLoading(true);
      try {
        const [dashRes, statsRes] = await Promise.all([
          adminAPI.getDashboard(),
          adminAPI.getStatistics(),
        ]);

        if (dashRes.data.success) {
          setData(dashRes.data.data);
        }
        if (statsRes.data.success) {
          setStats(statsRes.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch admin overview:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminOverview();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <TableSkeleton rows={5} cols={5} />
      </div>
    );
  }

  const metrics = data?.metrics || {};

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-3 py-1 rounded-full">
            Central Command & Analytics
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            System Administration Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time MongoDB aggregated metrics across donor networks, requisitions, inventory, and audit events.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/requests"
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm shadow-rose-200"
          >
            Review Blood Requests
          </Link>
          <Link
            to="/admin/inventory"
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            Manage Inventory
          </Link>
        </div>
      </div>

      {/* 8 Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Registered Users"
          value={metrics.totalUsers || 0}
          subtext="Admins, Donors, Receivers"
          icon={Users}
          color="indigo"
        />
        <StatCard
          title="Active Voluntary Donors"
          value={metrics.totalDonors || 0}
          subtext={`${metrics.verifiedDonors || 0} Medically Verified`}
          icon={HeartHandshake}
          color="emerald"
        />
        <StatCard
          title="Total Requisitions"
          value={metrics.totalBloodRequests || 0}
          subtext={`${metrics.pendingRequests || 0} Pending Match`}
          icon={FileText}
          color="blue"
        />
        <StatCard
          title="Inventory Units"
          value={metrics.totalInventoryUnits || 0}
          subtext="Stored in registered repositories"
          icon={Boxes}
          color="rose"
        />
        <StatCard
          title="Pending Requests"
          value={metrics.pendingRequests || 0}
          subtext="Needs attention"
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Emergency Blood Requisitions"
          value={metrics.emergencyRequests || 0}
          subtext="Immediate ICU priority"
          icon={Flame}
          color="rose"
        />
        <StatCard
          title="Completed Transfusions"
          value={metrics.completedDonations || 0}
          subtext="Successful lifesaver deliveries"
          icon={Gift}
          color="emerald"
        />
        <StatCard
          title="Affiliated Hospital Centers"
          value={metrics.totalHospitals || 0}
          subtext="Certified medical institutions"
          icon={Building2}
          color="indigo"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Blood Group Inventory Stock (Bar Chart) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                Blood Group Inventory Stock (Aggregation)
              </h3>
              <p className="text-xs text-slate-500">
                Total available units classified by ABO/Rh group
              </p>
            </div>
            <Link
              to="/admin/inventory"
              className="text-xs font-bold text-rose-600 hover:text-rose-700"
            >
              Stock Details →
            </Link>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.bloodGroupInventory || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="_id" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="units" fill="#e11d48" radius={[8, 8, 0, 0]} name="Units in Stock" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Donation Trends (Area Chart) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                Donation Trajectory
              </h3>
              <p className="text-xs text-slate-500">Monthly completed unit records</p>
            </div>
            <Link
              to="/admin/donations"
              className="text-xs font-bold text-rose-600 hover:text-rose-700"
            >
              All Records →
            </Link>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.monthlyDonations || []}>
                <defs>
                  <linearGradient id="colorDonations" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#059669"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorDonations)"
                  name="Completed Donations"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tables Row: Recent Requests & Recent Audit History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Blood Requests */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-base">
              Latest Blood Requisitions
            </h3>
            <Link
              to="/admin/requests"
              className="text-xs font-bold text-rose-600 hover:text-rose-700"
            >
              Manage All →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {data?.recentRequests?.map((req) => (
              <div
                key={req._id}
                className="py-3 flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <CompatibilityBadge group={req.bloodGroup} size="sm" />
                  <div>
                    <span className="font-bold text-slate-900">
                      {req.unitsRequired} unit(s) • {req.hospitalName}
                    </span>
                    <span className="text-xs text-slate-500 block">
                      By {req.requesterId?.name || 'Requester'} • {req.location}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <StatusBadge type="urgency" value={req.urgency} />
                  <StatusBadge type="status" value={req.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Audit Activities */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <History className="w-4 h-4 text-slate-500" />
              System Audit Stream
            </h3>
            <Link
              to="/admin/history"
              className="text-xs font-bold text-rose-600 hover:text-rose-700"
            >
              Full Trail →
            </Link>
          </div>

          <div className="space-y-3">
            {data?.recentAudit?.map((log) => (
              <div
                key={log._id}
                className="p-3 bg-slate-50 rounded-2xl text-xs space-y-1 border border-slate-100/80"
              >
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span className="font-bold text-rose-600">{log.action}</span>
                  <span>{new Date(log.createdAt).toLocaleTimeString()}</span>
                </div>
                <p className="text-slate-700 font-medium leading-relaxed">
                  {log.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
