import React, { useState } from 'react';
import { ToggleLeft, ToggleRight, CheckCircle2, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { donorAPI } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

const DonorAvailability = () => {
  const { donorProfile, updateDonorState } = useAuth();
  const { success, error } = useToast();

  const [available, setAvailable] = useState(donorProfile?.available ?? true);
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    if (!donorProfile?._id) return;
    setLoading(true);
    try {
      const newStatus = !available;
      const res = await donorAPI.updateAvailability(donorProfile._id, {
        available: newStatus,
      });
      if (res.data.success) {
        setAvailable(newStatus);
        updateDonorState(res.data.data);
        success(`Availability set to: ${newStatus ? 'Ready & Available' : 'Resting / Unavailable'}`);
      }
    } catch (err) {
      error('Failed to change availability status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Donor Availability Status
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Control your visibility in the real-time emergency search and hospital donor dispatch queue.
        </p>
      </div>

      {/* Main Status Hero Card */}
      <div
        className={`rounded-3xl p-8 border transition-all ${
          available
            ? 'bg-emerald-50/70 border-emerald-200'
            : 'bg-slate-100 border-slate-200'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span
                className={`w-3 h-3 rounded-full ${
                  available ? 'bg-emerald-500 animate-ping' : 'bg-slate-400'
                }`}
              />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Current Operational Mode
              </span>
            </div>

            <h2 className="text-2xl font-black text-slate-900">
              {available ? 'You are Currently AVAILABLE' : 'You are Currently RESTING'}
            </h2>

            <p className="text-xs text-slate-600 max-w-md leading-relaxed">
              {available
                ? 'Your profile is displayed to patients, hospitals, and coordinators when matching blood shortages occur in your area.'
                : 'Your profile is temporarily paused from emergency matches. You will not receive urgent blood requests until re-enabled.'}
            </p>
          </div>

          <button
            onClick={handleToggle}
            disabled={loading}
            className={`px-6 py-3.5 rounded-2xl font-extrabold text-sm shadow-md transition-all shrink-0 flex items-center gap-2 ${
              available
                ? 'bg-slate-900 text-white hover:bg-slate-800'
                : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200'
            } disabled:opacity-50`}
          >
            {available ? (
              <>
                <ToggleLeft className="w-5 h-5 text-amber-400" />
                <span>Switch to Resting Mode</span>
              </>
            ) : (
              <>
                <ToggleRight className="w-5 h-5 text-white" />
                <span>Activate Availability</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Medical Safety Guidelines */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-rose-600" />
          Standard Donor Rest Periods & Safety Guidelines
        </h3>

        <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
          <p>
            • <strong>Whole Blood Donations:</strong> Require a mandatory interval of at least <strong>56 days (8 weeks)</strong> between donations to allow iron and hemoglobin replenishment.
          </p>
          <p>
            • <strong>Platelet Apheresis:</strong> Platelet donations can be made every <strong>7 days</strong>, up to a maximum of 24 times in a rolling 12-month period.
          </p>
          <p>
            • <strong>Feeling Unwell:</strong> If you are experiencing fever, colds, or are taking antibiotics, please toggle your status to Resting until completely cleared by your physician.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DonorAvailability;
