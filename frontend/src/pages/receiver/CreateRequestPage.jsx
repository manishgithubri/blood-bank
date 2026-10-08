import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  FileText,
  AlertTriangle,
  Flame,
  Calendar,
  Building2,
  Phone,
  Droplets,
  PlusCircle,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { requestAPI } from '../../services/api';
import MedicalDisclaimer from '../../components/MedicalDisclaimer';

const CreateRequestPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { success, error } = useToast();

  const [bloodGroup, setBloodGroup] = useState(searchParams.get('bloodGroup') || 'O+');
  const [unitsRequired, setUnitsRequired] = useState(1);
  const [hospitalName, setHospitalName] = useState('');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [urgency, setUrgency] = useState('Normal');
  const [requiredDate, setRequiredDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [contactNumber, setContactNumber] = useState(user?.phone || '');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!hospitalName || !location || !contactNumber || !reason) {
      error('Please fill in all mandatory blood request details.');
      return;
    }

    setLoading(true);
    try {
      const res = await requestAPI.create({
        bloodGroup,
        unitsRequired: Number(unitsRequired),
        hospitalName,
        location,
        urgency,
        requiredDate,
        contactNumber,
        reason,
      });

      if (res.data.success) {
        success('Blood requisition submitted! Donors in your area have been alerted.');
        navigate('/receiver/my-requests');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit blood request';
      error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Create Patient Blood Requisition
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Submit an emergency or scheduled hospital transfusion requirement to dispatch notifications to matching voluntary donors.
        </p>
      </div>

      <MedicalDisclaimer />

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6"
      >
        {/* Urgency Selector */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
            Urgency Classification
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setUrgency('Normal')}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                urgency === 'Normal'
                  ? 'border-blue-500 bg-blue-50/70 text-blue-900 ring-2 ring-blue-200'
                  : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="block text-xs font-bold uppercase tracking-wider text-blue-600">
                Normal Procedure
              </span>
              <p className="text-xs text-slate-500 mt-0.5">
                Scheduled elective surgery or routine maintenance.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setUrgency('Urgent')}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                urgency === 'Urgent'
                  ? 'border-amber-500 bg-amber-50/70 text-amber-900 ring-2 ring-amber-200'
                  : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="block text-xs font-bold uppercase tracking-wider text-amber-600">
                Urgent Priority
              </span>
              <p className="text-xs text-slate-500 mt-0.5">
                Needed within 24–48 hours for clinical stability.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setUrgency('Emergency')}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                urgency === 'Emergency'
                  ? 'border-rose-500 bg-rose-50 text-rose-950 ring-2 ring-rose-200'
                  : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="block text-xs font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-rose-600" />
                Critical Emergency
              </span>
              <p className="text-xs text-slate-500 mt-0.5">
                Acute trauma, hemorrhage, or immediate ICU requirement.
              </p>
            </button>
          </div>
        </div>

        {/* Blood Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Blood Group Needed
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

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Units Required
            </label>
            <input
              type="number"
              min={1}
              max={10}
              required
              value={unitsRequired}
              onChange={(e) => setUnitsRequired(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50 font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Required Transfusion Date
            </label>
            <input
              type="date"
              required
              value={requiredDate}
              onChange={(e) => setRequiredDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50"
            />
          </div>
        </div>

        {/* Hospital & Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Hospital / Transfusion Center Name
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                placeholder="e.g. Central Metropolitan Hospital"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              City / Medical District
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Downtown Metro, North Hills"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50"
            />
          </div>
        </div>

        {/* Contact and Reason */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Emergency Contact Phone
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="tel"
                required
                placeholder="+1 555-0199"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Medical Reason / Clinical Diagnosis
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Severe blood loss post-operative / Thalassemia treatment"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3.5 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-md shadow-rose-200 flex items-center gap-2 text-sm disabled:opacity-50"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{loading ? 'Submitting Requisition...' : 'Submit Blood Requisition'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateRequestPage;
