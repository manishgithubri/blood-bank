import React from 'react';
import { AlertCircle } from 'lucide-react';

const MedicalDisclaimer = ({ compact = false }) => {
  if (compact) {
    return (
      <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>Clinical Notice:</strong> Recommendations are computer-generated approximations. Transfusion suitability must always be confirmed by laboratory cross-matching.
        </span>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-900 shadow-sm flex items-start gap-3">
      <div className="p-2 rounded-lg bg-amber-100 text-amber-700 shrink-0">
        <AlertCircle className="w-5 h-5" />
      </div>
      <div>
        <h4 className="text-sm font-bold text-amber-950 uppercase tracking-wider">
          Standard Medical Transfusion Protocol Notice
        </h4>
        <p className="text-xs text-amber-800 mt-1 leading-relaxed">
          Blood group compatibility matches displayed in this portal are computational recommendations based on standard red blood cell (RBC) antigen charts. Actual transfusion procedures must always be verified and confirmed via clinical laboratory cross-matching by certified medical professionals.
        </p>
      </div>
    </div>
  );
};

export default MedicalDisclaimer;
