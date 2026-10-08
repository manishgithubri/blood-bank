import React, { useState, useEffect } from 'react';
import { Gift, PlusCircle, Calendar, Building2, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { donationAPI, hospitalAPI } from '../../services/api';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

const DonorDonations = () => {
  const { user, donorProfile } = useAuth();
  const { success, error } = useToast();

  const [donations, setDonations] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New donation form
  const [units, setUnits] = useState(1);
  const [hospitalName, setHospitalName] = useState('');
  const [donationDate, setDonationDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [status, setStatus] = useState('Completed');
  const [submitting, setSubmitting] = useState(false);

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const [donRes, hospRes] = await Promise.all([
        donationAPI.getAll({ myDonations: 'true' }),
        hospitalAPI.getAll(),
      ]);

      if (donRes.data.success) {
        setDonations(donRes.data.data);
      }
      if (hospRes.data.success && hospRes.data.data.length > 0) {
        setHospitals(hospRes.data.data);
        setHospitalName(hospRes.data.data[0].name);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  const handleRecordDonation = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await donationAPI.record({
        units: Number(units),
        bloodGroup: donorProfile?.bloodGroup || 'O+',
        hospitalName: hospitalName || 'Central Metropolitan Hospital',
        donationDate,
        status,
      });

      if (res.data.success) {
        success('Donation recorded successfully!');
        setIsModalOpen(false);
        fetchDonations();
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to record donation';
      error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await donationAPI.updateStatus(id, { status: newStatus });
      if (res.data.success) {
        success(`Donation marked as ${newStatus}`);
        fetchDonations();
      }
    } catch (err) {
      error('Failed to update donation status');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            My Blood Donations
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review your logged donation records, scheduled appointments, and hospital certificates.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm shadow-rose-200 flex items-center gap-2 text-xs shrink-0 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Record New Donation</span>
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : donations.length > 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase text-slate-500 tracking-wider">
                <tr>
                  <th className="px-6 py-4">Blood Group</th>
                  <th className="px-6 py-4">Units</th>
                  <th className="px-6 py-4">Hospital / Blood Center</th>
                  <th className="px-6 py-4">Donation Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {donations.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <CompatibilityBadge group={item.bloodGroup} size="sm" />
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {item.units} unit(s)
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        <span>{item.hospitalName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {new Date(item.donationDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge type="status" value={item.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      {item.status === 'Scheduled' && (
                        <button
                          onClick={() => handleStatusChange(item._id, 'Completed')}
                          className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition-colors"
                        >
                          Mark Completed
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={Gift}
          title="No recorded donations"
          description="You haven't logged any blood donations yet. Click below to record your first contribution."
          actionLabel="Log a Donation"
          onAction={() => setIsModalOpen(true)}
        />
      )}

      {/* Record Donation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Log a Blood Donation"
      >
        <form onSubmit={handleRecordDonation} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Hospital / Transfusion Center
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Central Metropolitan Hospital"
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Units Donated
              </label>
              <input
                type="number"
                min={1}
                max={4}
                required
                value={units}
                onChange={(e) => setUnits(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Donation Date
              </label>
              <input
                type="date"
                required
                value={donationDate}
                onChange={(e) => setDonationDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-slate-50"
            >
              <option value="Completed">Completed (Donated)</option>
              <option value="Scheduled">Scheduled (Upcoming Appointment)</option>
            </select>
          </div>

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
              {submitting ? 'Saving...' : 'Save Record'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DonorDonations;
