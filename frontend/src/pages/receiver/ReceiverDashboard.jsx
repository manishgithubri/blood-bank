import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  PlusCircle,
  Search,
  Droplets,
  AlertTriangle,
  Clock,
  CheckCircle,
  Building2,
  Calendar,
  Phone,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { requestAPI } from '../../services/api';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import StatusBadge from '../../components/StatusBadge';
import StatCard from '../../components/StatCard';
import { CardSkeleton, TableSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

const ReceiverDashboard = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyRequests = async () => {
    setLoading(true);
    try {
      const res = await requestAPI.getAll({ myRequests: 'true' });
      if (res.data.success) {
        setRequests(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const totalRequests = requests.length;
  const pendingRequests = requests.filter((r) => r.status === 'Pending').length;
  const approvedRequests = requests.filter((r) => r.status === 'Approved').length;
  const fulfilledRequests = requests.filter((r) => r.status === 'Fulfilled').length;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-rose-950 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30">
            Patient & Receiver Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hello, {user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Track your hospital blood requisitions, search real-time blood bank units, and coordinate with donor volunteers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/receiver/create-request"
            className="px-5 py-3 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 transition-all shadow-md shadow-rose-900/50 flex items-center gap-2 text-xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Blood Request</span>
          </Link>

          <Link
            to="/receiver/find-blood"
            className="px-5 py-3 rounded-xl font-bold text-slate-200 bg-white/10 hover:bg-white/20 transition-all flex items-center gap-2 text-xs border border-white/10"
          >
            <Search className="w-4 h-4 text-rose-400" />
            <span>Search Blood</span>
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Requisitions"
          value={totalRequests}
          subtext="Submitted requests"
          icon={FileText}
          color="rose"
        />
        <StatCard
          title="Pending Donor Match"
          value={pendingRequests}
          subtext="Awaiting response"
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Approved / Scheduled"
          value={approvedRequests}
          subtext="Donor confirmed"
          icon={CheckCircle}
          color="blue"
        />
        <StatCard
          title="Fulfilled Transfusions"
          value={fulfilledRequests}
          subtext="Completed successfully"
          icon={Droplets}
          color="emerald"
        />
      </div>

      {/* Recent Requests Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">
            Recent Blood Requests
          </h2>
          <Link
            to="/receiver/my-requests"
            className="text-xs font-bold text-rose-600 hover:text-rose-700"
          >
            Manage All Requests →
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={4} cols={5} />
        ) : requests.length > 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase text-slate-500 tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Blood Group</th>
                    <th className="px-6 py-4">Units Needed</th>
                    <th className="px-6 py-4">Hospital & Location</th>
                    <th className="px-6 py-4">Urgency</th>
                    <th className="px-6 py-4">Required Date</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {requests.slice(0, 5).map((req) => (
                    <tr key={req._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <CompatibilityBadge group={req.bloodGroup} size="sm" />
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-900">
                        {req.unitsRequired} unit(s)
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        <div className="flex items-center gap-1.5 font-semibold">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{req.hospitalName}</span>
                        </div>
                        <span className="text-xs text-slate-400 block">{req.location}</span>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge type="urgency" value={req.urgency} />
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {new Date(req.requiredDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge type="status" value={req.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={FileText}
            title="You haven't submitted any blood requests yet"
            description="If you or someone you know requires blood for surgery or emergency transfusion, submit a request now."
            actionLabel="Create Request"
            onAction={() => window.location.assign('/receiver/create-request')}
          />
        )}
      </div>
    </div>
  );
};

export default ReceiverDashboard;
