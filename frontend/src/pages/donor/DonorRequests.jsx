import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  Building2,
  Phone,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  HeartHandshake,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { requestAPI, donationAPI } from '../../services/api';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

const DonorRequests = () => {
  const { user, donorProfile } = useAuth();
  const { success, error } = useToast();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [donationUnits, setDonationUnits] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await requestAPI.getAll({ status: 'Pending' });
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
  }, []);

  const handleOpenAcceptModal = (req) => {
    setSelectedRequest(req);
    setDonationUnits(1);
    setIsModalOpen(true);
  };

  const handleConfirmAccept = async (e) => {
    e.preventDefault();
    if (!selectedRequest) return;

    setSubmitting(true);
    try {
      // Record donation
      await donationAPI.record({
        requestId: selectedRequest._id,
        bloodGroup: selectedRequest.bloodGroup,
        units: Number(donationUnits),
        hospitalName: selectedRequest.hospitalName,
        status: 'Scheduled',
      });

      // Update request status to Approved / in progress
      await requestAPI.updateStatus(selectedRequest._id, { status: 'Approved' });

      success(`Successfully accepted blood request at ${selectedRequest.hospitalName}!`);
      setIsModalOpen(false);
      fetchRequests();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to accept request';
      error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Open Community Blood Requests
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review emergency and scheduled hospital transfusion requests submitted by patients and medical staff.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : requests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {requests.map((req) => (
            <div
              key={req._id}
              className={`bg-white rounded-3xl p-6 border shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between ${
                req.urgency === 'Emergency'
                  ? 'border-rose-300 ring-2 ring-rose-100'
                  : 'border-slate-100'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <CompatibilityBadge group={req.bloodGroup} size="lg" />
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-lg">
                        {req.unitsRequired} Unit(s) Required
                      </h3>
                      <p className="text-xs font-semibold text-slate-500">
                        Requested by: {req.requesterId?.name || 'Patient'}
                      </p>
                    </div>
                  </div>
                  <StatusBadge type="urgency" value={req.urgency} />
                </div>

                <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-bold text-slate-800">
                      {req.hospitalName} ({req.location})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      Required by:{' '}
                      <strong className="text-rose-600">
                        {new Date(req.requiredDate).toLocaleDateString()}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Contact: {req.contactNumber}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60 text-slate-700">
                    <span className="font-semibold">Medical Reason: </span>
                    <span>{req.reason}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <StatusBadge type="status" value={req.status} />
                <button
                  onClick={() => handleOpenAcceptModal(req)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm shadow-rose-200 flex items-center gap-1.5"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>Accept & Schedule</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title="No pending requests at this time"
          description="All open blood requests in the system have been claimed or fulfilled. Thank you for being ready!"
        />
      )}

      {/* Accept & Schedule Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Schedule Donation for Request"
      >
        {selectedRequest && (
          <form onSubmit={handleConfirmAccept} className="space-y-4">
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-xs text-rose-900 space-y-1">
              <p>
                <strong>Hospital:</strong> {selectedRequest.hospitalName}
              </p>
              <p>
                <strong>Blood Group:</strong> {selectedRequest.bloodGroup}
              </p>
              <p>
                <strong>Patient Contact:</strong> {selectedRequest.contactNumber}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Units You Intend to Donate
              </label>
              <input
                type="number"
                min={1}
                max={selectedRequest.unitsRequired || 2}
                value={donationUnits}
                onChange={(e) => setDonationUnits(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold bg-slate-50"
              />
            </div>

            <p className="text-xs text-slate-500">
              Confirming this will schedule a donation appointment and update the patient's request status to Approved.
            </p>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm disabled:opacity-50"
              >
                {submitting ? 'Confirming...' : 'Confirm Appointment'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default DonorRequests;
