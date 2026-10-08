import React from 'react';
import { ShieldCheck, Info, Heart, Award, CheckCircle, Database } from 'lucide-react';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import MedicalDisclaimer from '../../components/MedicalDisclaimer';

const AboutPage = () => {
  const compatibilityData = [
    {
      group: 'O-',
      canReceive: ['O-'],
      canDonateTo: ['All Groups (O-, O+, A-, A+, B-, B+, AB-, AB+)'],
      title: 'Universal RBC Donor',
      note: 'Contains no A, B, or Rh surface antigens, making it suitable in acute emergency trauma when typing is delayed.',
    },
    {
      group: 'O+',
      canReceive: ['O-', 'O+'],
      canDonateTo: ['O+', 'A+', 'B+', 'AB+'],
      title: 'Most Common Blood Type',
      note: 'Crucial for positive Rh recipients undergoing major surgeries and trauma resuscitation.',
    },
    {
      group: 'A-',
      canReceive: ['A-', 'O-'],
      canDonateTo: ['A-', 'A+', 'AB-', 'AB+'],
      title: 'Rare Negative Group',
      note: 'Essential reserve for emergency pediatric and negative-typed oncology patients.',
    },
    {
      group: 'A+',
      canReceive: ['A+', 'A-', 'O+', 'O-'],
      canDonateTo: ['A+', 'AB+'],
      title: 'High Demand Type',
      note: 'Widely needed in planned surgical interventions and regular transfusions.',
    },
    {
      group: 'B-',
      canReceive: ['B-', 'O-'],
      canDonateTo: ['B-', 'B+', 'AB-', 'AB+'],
      title: 'Rare Rh Negative',
      note: 'Requires vigilant inventory monitoring due to low population prevalence.',
    },
    {
      group: 'B+',
      canReceive: ['B+', 'B-', 'O+', 'O-'],
      canDonateTo: ['B+', 'AB+'],
      title: 'Positive Recipient Group',
      note: 'Compatible with both B and O type donors for both whole blood and packed cells.',
    },
    {
      group: 'AB-',
      canReceive: ['AB-', 'A-', 'B-', 'O-'],
      canDonateTo: ['AB-', 'AB+'],
      title: 'Universal Plasma Donor',
      note: 'Unique Rh-negative variant with high clinical utility in plasma fractionation.',
    },
    {
      group: 'AB+',
      canReceive: ['All Groups (Universal Recipient)'],
      canDonateTo: ['AB+'],
      title: 'Universal RBC Recipient',
      note: 'Patients with AB+ can safely receive packed red blood cells from any compatible donor group.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Intro */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-3 py-1 rounded-full">
          Academic Project Architecture
        </span>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">
          Blood Donation & Availability Management System
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Engineered as a robust MERN (MongoDB, Express, React, Node.js) healthcare application to bridge supply deficits, accelerate emergency blood matching, and provide automated inventory audit trails.
        </p>
      </div>

      <MedicalDisclaimer />

      {/* Compatibility Matrix Explanation */}
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Red Blood Cell (RBC) Compatibility Matrix
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Understanding ABO & Rh factor compatibility for computer-assisted donor recommendations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {compatibilityData.map((item) => (
            <div
              key={item.group}
              className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <CompatibilityBadge group={item.group} size="lg" />
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-lg">{item.group}</h3>
                      <p className="text-xs font-bold text-rose-600">{item.title}</p>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 mb-4">{item.note}</p>

                <div className="space-y-2 text-xs font-medium bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div>
                    <span className="font-bold text-slate-800">Can Receive From:</span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {item.canReceive.map((g, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-semibold"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60">
                    <span className="font-bold text-slate-800">Can Donate To:</span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {item.canDonateTo.map((g, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 text-[11px] font-semibold"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tech Stack Highlights */}
      <div className="bg-slate-900 rounded-3xl p-8 sm:p-10 text-white space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
            System Design & Engineering
          </span>
          <h3 className="text-2xl font-bold mt-1">Underlying Technologies & Paradigms</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-300">
          <div className="space-y-2 bg-slate-800/60 p-5 rounded-2xl border border-slate-700/60">
            <h4 className="font-bold text-white text-base">MongoDB & Mongoose</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Leverages high-performance multi-stage aggregation pipelines for real-time inventory aggregation, monthly donation analytics, indexing across bloodGroup and location, and audit logging.
            </p>
          </div>
          <div className="space-y-2 bg-slate-800/60 p-5 rounded-2xl border border-slate-700/60">
            <h4 className="font-bold text-white text-base">Express & JWT Authentication</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Role-based access control protecting donor, receiver, and admin endpoints with bcrypt password hashing and tokenized state.
            </p>
          </div>
          <div className="space-y-2 bg-slate-800/60 p-5 rounded-2xl border border-slate-700/60">
            <h4 className="font-bold text-white text-base">React, Vite & Recharts</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Responsive frontend designed with Tailwind CSS, Recharts for dynamic visual dashboards, and custom context state machines.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
