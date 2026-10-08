import React, { useState, useEffect } from 'react';
import { Boxes, PlusCircle, Search, Edit2, AlertCircle, ArrowUpDown } from 'lucide-react';
import { inventoryAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import CompatibilityBadge from '../../components/CompatibilityBadge';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

const AdminInventory = () => {
  const [inventory, setInventory] = useState([]);
  const [totalUnits, setTotalUnits] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('');
  const { success, error } = useToast();

  // Create Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newGroup, setNewGroup] = useState('O+');
  const [newUnits, setNewUnits] = useState(10);
  const [newLocation, setNewLocation] = useState('Central Blood Bank');

  // Adjust Modal
  const [adjustItem, setAdjustItem] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await inventoryAPI.getAll({
        bloodGroup: groupFilter,
        location: search,
      });
      if (res.data.success) {
        setInventory(res.data.data);
        setTotalUnits(res.data.totalUnits || 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [groupFilter]);

  const handleCreateInventory = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await inventoryAPI.create({
        bloodGroup: newGroup,
        availableUnits: Number(newUnits),
        location: newLocation,
      });
      if (res.data.success) {
        success('Inventory item created / incremented successfully!');
        setIsCreateOpen(false);
        fetchInventory();
      }
    } catch (err) {
      error('Failed to create inventory item.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdjustUnits = async (e) => {
    e.preventDefault();
    if (!adjustItem) return;
    setSubmitting(true);
    try {
      const res = await inventoryAPI.adjustUnits(adjustItem._id, {
        change: Number(adjustAmount),
      });
      if (res.data.success) {
        success(`Stock updated for ${adjustItem.bloodGroup} at ${adjustItem.location}`);
        setAdjustItem(null);
        fetchInventory();
      }
    } catch (err) {
      error('Failed to update stock units.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchInventory();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Blood Bank Stock & Inventory Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time multi-location blood supply reserves across participating healthcare institutions.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2.5 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm shadow-rose-200 flex items-center gap-2 text-xs shrink-0 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Blood Stock</span>
        </button>
      </div>

      {/* Filter and Summary Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search storage facility / hospital location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-slate-50/50"
            >
              <option value="">All Blood Groups</option>
              {bloodGroups.map((bg) => (
                <option key={bg} value={bg}>
                  {bg} Group
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors text-xs shadow-sm"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Inventory Table */}
      {loading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : inventory.length > 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase text-slate-500 tracking-wider">
                <tr>
                  <th className="px-6 py-4">Blood Group</th>
                  <th className="px-6 py-4">Repository / Location</th>
                  <th className="px-6 py-4">Available Units</th>
                  <th className="px-6 py-4">Reserve Health</th>
                  <th className="px-6 py-4">Last Audited</th>
                  <th className="px-6 py-4 text-right">Adjust Units</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {inventory.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <CompatibilityBadge group={item.bloodGroup} size="sm" />
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-800">
                      {item.location}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-base font-extrabold text-slate-900">
                        {item.availableUnits}{' '}
                        <span className="text-xs font-normal text-slate-500">units</span>
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge
                        type="stock"
                        value={
                          item.availableUnits > 15
                            ? 'Optimal'
                            : item.availableUnits > 5
                            ? 'Low'
                            : 'Critical'
                        }
                      />
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {new Date(item.lastUpdated).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => {
                          setAdjustItem(item);
                          setAdjustAmount(0);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors inline-flex items-center gap-1.5"
                      >
                        <ArrowUpDown className="w-3.5 h-3.5" />
                        <span>Adjust</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={Boxes}
          title="No inventory items found"
          description="Create your first blood storage entry using the button above."
          actionLabel="Add Blood Stock"
          onAction={() => setIsCreateOpen(true)}
        />
      )}

      {/* Add New Stock Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Add / Replenish Blood Stock"
      >
        <form onSubmit={handleCreateInventory} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Blood Group
            </label>
            <select
              value={newGroup}
              onChange={(e) => setNewGroup(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-rose-600 bg-slate-50"
            >
              {bloodGroups.map((bg) => (
                <option key={bg} value={bg}>
                  {bg} Group
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Storage Facility / Hospital Location
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Central Blood Bank, Metro General"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Units to Add
            </label>
            <input
              type="number"
              min={1}
              required
              value={newUnits}
              onChange={(e) => setNewUnits(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-slate-50"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm disabled:opacity-50"
            >
              {submitting ? 'Adding...' : 'Confirm Stock'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Adjust Units Modal */}
      <Modal
        isOpen={!!adjustItem}
        onClose={() => setAdjustItem(null)}
        title="Adjust Blood Reserve Units"
      >
        {adjustItem && (
          <form onSubmit={handleAdjustUnits} className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl text-xs space-y-1">
              <p>
                <strong>Blood Group:</strong> {adjustItem.bloodGroup}
              </p>
              <p>
                <strong>Location:</strong> {adjustItem.location}
              </p>
              <p>
                <strong>Current In Stock:</strong>{' '}
                <span className="font-extrabold text-slate-900">
                  {adjustItem.availableUnits} units
                </span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Add or Deduct Units (+/-)
              </label>
              <input
                type="number"
                required
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(e.target.value)}
                placeholder="e.g. +5 to add, -3 to deduct"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-slate-50"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Use positive values (e.g. 5) to restock or negative values (e.g. -2) to deduct used units.
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setAdjustItem(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm disabled:opacity-50"
              >
                {submitting ? 'Updating...' : 'Apply Adjustment'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default AdminInventory;
