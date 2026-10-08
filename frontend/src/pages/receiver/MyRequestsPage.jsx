import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  PlusCircle,
  Building2,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { requestAPI } from '../../services/api';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

const MyRequestsPage = () => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  // Modals state
  const [viewRequest, setViewRequest] = useState(null);
  const [cancelRequestId, setCancelRequestId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await requestAPI.getAll({
        myRequests: 'true',
        status: statusFilter,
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
  }, [statusFilter]);

  const handleCancelConfirm = async () => {
    if (!cancelRequestId) return;
    setCancelling(true);
    try {
      const res = await requestAPI.updateStatus(cancelRequestId, {
        status: 'Cancelled',
      });
      if (res.data.success) {
        success('Blood requisition cancelled successfully.');
        setCancelRequestId(null);
        fetchRequests();
      }
    } catch (err) {
      error('Failed to cancel request.');
    } finally {
      setCancelling(false);
    }
  };

  const handleMarkFulfilled = async (id) => {
    try {
      const res = await requestAPI.updateStatus(id, { status: 'Fulfilled' });
      if (res.data.success) {
        success('Request marked as Fulfilled! Hope the patient is recovering well.');
        fetchRequests();
      }
    } catch (err) {
      error('Failed to update status.');
    }
  };

  const statuses = ['Pending', 'Approved', 'Fulfilled', 'Cancelled'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            My Blood Requisitions
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track status updates, donor confirmations, and hospital fulfillments for your submitted requests.
          </p>
        </div>

        <Link
          to="/receiver/create-request"
          className="px-4 py-2.5 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm shadow-rose-200 flex items-center gap-2 text-xs shrink-0 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Blood Request</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setStatusFilter('')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
            statusFilter === ''
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          All Requests
        </button>
        {statuses.map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              statusFilter === st
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : requests.length > 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase text-slate-500 tracking-wider">
                <tr>
                  <th className="px-6 py-4">Blood Group</th>
                  <th className="px-6 py-4">Units</th>
                  <th className="px-6 py-4">Hospital Center</th>
                  <th className="px-6 py-4">Urgency</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Required Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {requests.map((req) => (
                  <tr key={req._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <CompatibilityBadge group={req.bloodGroup} size="sm" />
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {req.unitsRequired} unit(s)
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      <div className="flex items-center gap-1.5 font-bold">
                        <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>{req.hospitalName}</span>
                      </div>
                      <span className="text-xs text-slate-400 block">{req.location}</span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge type="urgency" value={req.urgency} />
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge type="status" value={req.status} />
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {new Date(req.requiredDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setViewRequest(req)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {req.status === 'Approved' && (
                          <button
                            onClick={() => handleMarkFulfilled(req._id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold"
                          >
                            Mark Fulfilled
                          </button>
                        )}

                        {req.status === 'Pending' && (
                          <button
                            onClick={() => setCancelRequestId(req._id)}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                            title="Cancel Request"
                          >
                            <XCircle className="w-4 h-4" />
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
          title="No requests found"
          description="You do not have any requisitions under the selected filter."
          actionLabel="Create Request"
          onAction={() => window.location.assign('/receiver/create-request')}
        />
      )}

      {/* Details Modal */}
      <Modal
        isOpen={!!viewRequest}
        onClose={() => setViewRequest(null)}
        title="Blood Requisition Details"
      >
        {viewRequest && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <CompatibilityBadge group={viewRequest.bloodGroup} size="md" />
                <div>
                  <h4 className="font-extrabold text-slate-900 text-base">
                    {viewRequest.unitsRequired} Units Required
                  </h4>
                  <p className="text-xs text-slate-500">ID: {viewRequest._id}</p>
                </div>
              </div>
              <StatusBadge type="urgency" value={viewRequest.urgency} />
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs text-slate-700">
              <div>
                <span className="font-bold text-slate-500 block">Hospital Name</span>
                <span className="font-semibold text-slate-900">{viewRequest.hospitalName}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Location Area</span>
                <span className="font-semibold text-slate-900">{viewRequest.location}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Transfusion Date</span>
                <span className="font-semibold text-slate-900">
                  {new Date(viewRequest.requiredDate).toLocaleDateString()}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Contact Phone</span>
                <span className="font-semibold text-slate-900">{viewRequest.contactNumber}</span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700">
              <span className="font-bold text-slate-500 block mb-1">Medical Reason / Notes</span>
              <p>{viewRequest.reason}</p>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setViewRequest(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Cancel Dialog */}
      <ConfirmDialog
        isOpen={!!cancelRequestId}
        onClose={() => setCancelRequestId(null)}
        onConfirm={handleCancelConfirm}
        title="Cancel Blood Request"
        message="Are you sure you want to cancel this blood request? Voluntary donors will no longer be prompted for this requisition."
        confirmText="Yes, Cancel Request"
        isDanger={true}
        loading={cancelling}
      />
    </div>
  );
};

export default MyRequestsPage;
