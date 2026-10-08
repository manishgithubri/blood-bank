import React, { useState, useEffect } from 'react';
import { History, Filter, Search, Shield, User, Clock } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

const AdminAuditHistory = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [entityType, setEntityType] = useState('');
  const [searchAction, setSearchAction] = useState('');

  const entityTypes = [
    'User',
    'Donor',
    'BloodRequest',
    'Donation',
    'Hospital',
    'Inventory',
    'System',
  ];

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getHistory({
        entityType,
        action: searchAction,
        limit: 100,
      });
      if (res.data.success) {
        setLogs(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [entityType]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          System Audit & Security Trail
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Immutable event log tracking administrative modifications, inventory restocks, and medical verifications.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search action keyword (e.g. INVENTORY, DONOR_VERIFIED)..."
              value={searchAction}
              onChange={(e) => setSearchAction(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={entityType}
              onChange={(e) => setEntityType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-slate-50/50"
            >
              <option value="">All Entity Types</option>
              {entityTypes.map((t) => (
                <option key={t} value={t}>
                  {t} Logs
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors text-xs shadow-sm"
            >
              Filter
            </button>
          </div>
        </form>
      </div>

      {/* Logs Table */}
      {loading ? (
        <TableSkeleton rows={7} cols={5} />
      ) : logs.length > 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase text-slate-500 tracking-wider">
                <tr>
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4">Action Code</th>
                  <th className="px-6 py-4">Entity Type</th>
                  <th className="px-6 py-4">Initiated By</th>
                  <th className="px-6 py-4">Log Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {logs.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                        {item.action}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                        {item.entityType}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-800">
                      {item.userId?.name ? (
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span className="font-semibold">{item.userId.name}</span>
                          <span className="text-[10px] text-slate-400 uppercase">
                            ({item.userId.role})
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">System Auto</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600 leading-relaxed max-w-md">
                      {item.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={History}
          title="No audit events found"
          description="Try broadening your search action or selecting all entity types."
        />
      )}
    </div>
  );
};

export default AdminAuditHistory;
