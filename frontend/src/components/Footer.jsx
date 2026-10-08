import React from 'react';
import { Link } from 'lucide-react';
import { Droplets, Heart, Shield, Phone, Mail, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          {/* Col 1 */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-900/50">
                <Droplets className="w-5 h-5 fill-white" />
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">
                Hemo<span className="text-rose-500">Sync</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Academic full-stack production-grade Blood Donation & Real-Time Availability Management System powered by MongoDB aggregation pipelines and automated compatibility verification.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              24/7 National Emergency Blood Grid Active
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Quick Navigation
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/blood-availability" className="hover:text-rose-400 transition-colors">
                  Live Blood Stock
                </a>
              </li>
              <li>
                <a href="/find-donor" className="hover:text-rose-400 transition-colors">
                  Find Verified Donors
                </a>
              </li>
              <li>
                <a href="/hospitals" className="hover:text-rose-400 transition-colors">
                  Hospital Directory
                </a>
              </li>
              <li>
                <a href="/about" className="hover:text-rose-400 transition-colors">
                  Compatibility Guidelines
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Blood Compatibility Matrix
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 font-mono">
              <div className="bg-slate-800/60 p-2 rounded-lg border border-slate-700/50">
                <strong className="text-rose-400">O- :</strong> Universal Donor
              </div>
              <div className="bg-slate-800/60 p-2 rounded-lg border border-slate-700/50">
                <strong className="text-rose-400">AB+ :</strong> Universal Recipient
              </div>
              <div className="bg-slate-800/60 p-2 rounded-lg border border-slate-700/50">
                <strong className="text-rose-400">A+ :</strong> Recv A+, A-, O+, O-
              </div>
              <div className="bg-slate-800/60 p-2 rounded-lg border border-slate-700/50">
                <strong className="text-rose-400">B+ :</strong> Recv B+, B-, O+, O-
              </div>
            </div>
          </div>

          {/* Col 4 */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Emergency Contact
            </h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-rose-500 shrink-0" />
                <span>Emergency: 1-800-BLOOD-HELP (Toll Free)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-rose-500 shrink-0" />
                <span>support@hemosync-bloodbank.org</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                <span>Central Blood Repository, Metro Medical Ave</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom notes */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 HemoSync Management System. Course / Academic Project.</p>
          <p className="text-[11px] text-slate-400 max-w-xl text-center md:text-right">
            Medical Disclaimer: Compatibility matches are computer recommendations. Actual transfusion must always be verified by clinical cross-match testing.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
