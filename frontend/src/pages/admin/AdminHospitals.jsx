import React, { useState, useEffect } from 'react';
import { Building2, PlusCircle, Search, Edit2, Trash2, Phone, Mail, MapPin } from 'lucide-react';
import { hospitalAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

const AdminHospitals = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { success, error } = useToast();

  // Create / Edit modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHospital, setEditingHospital] = useState(null);

  // Form fields
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [verified, setVerified] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Delete dialog
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchHospitals = async () => {
    setLoading(true);
    try {
      const res = await hospitalAPI.getAll({ search });
      if (res.data.success) {
        setHospitals(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, []);

  const handleOpenCreate = () => {
    setEditingHospital(null);
    setName('');
    setLocation('');
    setAddress('');
    setPhone('');
    setEmail('');
    setVerified(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (hosp) => {
    setEditingHospital(hosp);
    setName(hosp.name);
    setLocation(hosp.location);
    setAddress(hosp.address);
    setPhone(hosp.phone);
    setEmail(hosp.email);
    setVerified(hosp.verified);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { name, location, address, phone, email, verified };
      if (editingHospital) {
        await hospitalAPI.update(editingHospital._id, payload);
        success('Hospital record updated successfully!');
      } else {
        await hospitalAPI.create(payload);
        success('New hospital facility registered successfully!');
      }
      setIsModalOpen(false);
      fetchHospitals();
    } catch (err) {
      const msg = err.response?.data?.message || 'Operation failed';
      error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await hospitalAPI.delete(deleteId);
      success('Hospital removed from system registry.');
      setDeleteId(null);
      fetchHospitals();
    } catch (err) {
      error('Failed to remove hospital.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Registered Hospital Institutions
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Maintain verified blood centers, medical centers, and emergency transfusion facilities.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm shadow-rose-200 flex items-center gap-2 text-xs shrink-0 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Hospital Facility</span>
        </button>
      </div>

      {/* Hospitals Table */}
      {loading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : hospitals.length > 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase text-slate-500 tracking-wider">
                <tr>
                  <th className="px-6 py-4">Hospital Name</th>
                  <th className="px-6 py-4">Area Location</th>
                  <th className="px-6 py-4">Address</th>
                  <th className="px-6 py-4">Phone Contact</th>
                  <th className="px-6 py-4">Verification</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {hospitals.map((hosp) => (
                  <tr key={hosp._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-bold text-slate-900">
                        <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>{hosp.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-700 text-xs">{hosp.location}</td>
                    <td className="px-6 py-4 text-slate-500 text-xs max-w-xs truncate">
                      {hosp.address}
                    </td>
                    <td className="px-6 py-4 text-slate-700 text-xs font-semibold">
                      {hosp.phone}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge type="verified" value={hosp.verified} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(hosp)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                          title="Edit Hospital"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteId(hosp._id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                          title="Delete Hospital"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
          icon={Building2}
          title="No hospitals registered"
          description="Register your first affiliated medical facility using the button above."
          actionLabel="Add Hospital"
          onAction={handleOpenCreate}
        />
      )}

      {/* Modal Form */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingHospital ? 'Edit Hospital Facility' : 'Register New Hospital'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Hospital / Transfusion Center Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Metro Trauma & Surgical Center"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Area / City Location
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Downtown Metro"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Contact Phone
              </label>
              <input
                type="tel"
                required
                placeholder="+1 555-0100"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Official Email
            </label>
            <input
              type="email"
              required
              placeholder="intake@hospital.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Full Street Address
            </label>
            <input
              type="text"
              required
              placeholder="1000 Health Sciences Way, Medical District"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 p-2 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={verified}
                onChange={(e) => setVerified(e.target.checked)}
                className="rounded text-rose-600 focus:ring-rose-500 w-4 h-4"
              />
              <span className="text-xs font-bold text-slate-800">
                Mark as Certified Transfusion Provider
              </span>
            </label>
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
              {submitting ? 'Saving...' : 'Save Hospital'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDeleteConfirm}
        title="Remove Hospital Institution"
        message="Are you sure you want to delete this hospital entry? Associated inventories will remain in history."
        confirmText="Yes, Remove"
        isDanger={true}
        loading={deleting}
      />
    </div>
  );
};

export default AdminHospitals;
