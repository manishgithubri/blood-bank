import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  CheckCircle,
  XCircle,
  Eye,
  Building2,
  Calendar,
  AlertTriangle,
  Flame,
} from 'lucide-react';
import { requestAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

const AdminRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const { success, error } = useToast();

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await requestAPI.getAll({
        status: statusFilter,
        urgency: urgencyFilter,
      });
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
    fetchRequests();
  }, [statusFilter, urgencyFilter]);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await requestAPI.updateStatus(id, { status: newStatus });
      if (res.data.success) {
        success(`Blood request marked as ${newStatus}`);
        fetchRequests();
      }
    } catch (err) {
      error('Failed to update request status.');
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      r.hospitalName?.toLowerCase().includes(term) ||
      r.location?.toLowerCase().includes(term) ||
      r.requesterId?.name?.toLowerCase().includes(term) ||
      r.bloodGroup?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Blood Requisition Master Queue
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review, approve, fulfill, or reject community and hospital blood transfusions.
        </p>
      </div>

      {/* Filter Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search by hospital, city, or patient name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-slate-50/50"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending Match</option>
              <option value="Approved">Approved</option>
              <option value="Fulfilled">Fulfilled</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={urgencyFilter}
              onChange={(e) => setUrgencyFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-slate-50/50"
            >
              <option value="">All Urgencies</option>
              <option value="Emergency">Emergency Only</option>
              <option value="Urgent">Urgent Only</option>
              <option value="Normal">Normal Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Requests Table */}
      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : filteredRequests.length > 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase text-slate-500 tracking-wider">
                <tr>
                  <th className="px-6 py-4">Blood Group</th>
                  <th className="px-6 py-4">Units Needed</th>
                  <th className="px-6 py-4">Hospital & Location</th>
                  <th className="px-6 py-4">Requester</th>
                  <th className="px-6 py-4">Urgency</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredRequests.map((req) => (
                  <tr key={req._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <CompatibilityBadge group={req.bloodGroup} size="sm" />
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {req.unitsRequired} unit(s)
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      <div className="flex items-center gap-1.5 font-bold">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{req.hospitalName}</span>
                      </div>
                      <span className="text-xs text-slate-400 block">{req.location}</span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600">
                      <span className="font-bold text-slate-900 block">
                        {req.requesterId?.name || 'Patient'}
                      </span>
                      <span>{req.contactNumber}</span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge type="urgency" value={req.urgency} />
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge type="status" value={req.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedRequest(req)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {req.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(req._id, 'Approved')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(req._id, 'Rejected')}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold"
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {req.status === 'Approved' && (
                          <button
                            onClick={() => handleUpdateStatus(req._id, 'Fulfilled')}
                            className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-bold"
                          >
                            Mark Fulfilled
                          </button>
                        )}
                      </div>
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
          title="No blood requests found"
          description="There are currently no requests fitting the selected criteria."
        />
      )}

      {/* Details Modal */}
      <Modal
        isOpen={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        title="Requisition Details"
      >
        {selectedRequest && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <CompatibilityBadge group={selectedRequest.bloodGroup} size="md" />
                <div>
                  <h4 className="font-extrabold text-slate-900 text-base">
                    {selectedRequest.unitsRequired} Units Required
                  </h4>
                  <p className="text-xs text-slate-500">
                    Patient: {selectedRequest.requesterId?.name}
                  </p>
                </div>
              </div>
              <StatusBadge type="urgency" value={selectedRequest.urgency} />
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs text-slate-700">
              <div>
                <span className="font-bold text-slate-500 block">Hospital Name</span>
                <span className="font-semibold text-slate-900">{selectedRequest.hospitalName}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Location Area</span>
                <span className="font-semibold text-slate-900">{selectedRequest.location}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Transfusion Date</span>
                <span className="font-semibold text-slate-900">
                  {new Date(selectedRequest.requiredDate).toLocaleDateString()}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Contact Phone</span>
                <span className="font-semibold text-slate-900">{selectedRequest.contactNumber}</span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700">
              <span className="font-bold text-slate-500 block mb-1">Clinical Reason</span>
              <p>{selectedRequest.reason}</p>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminRequests;
