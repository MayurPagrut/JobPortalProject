import React, { useState } from 'react';
import StatusBadge from './StatusBadge';

const COLUMNS = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'];

const COLUMN_COLORS = {
  Applied: 'border-blue-300 bg-blue-50',
  Screening: 'border-cyan-300 bg-cyan-50',
  Interview: 'border-purple-300 bg-purple-50',
  Offer: 'border-yellow-300 bg-yellow-50',
  Hired: 'border-emerald-300 bg-emerald-50',
  Rejected: 'border-red-300 bg-red-50',
};

const KanbanBoard = ({ applications, onStatusChange }) => {
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  const grouped = COLUMNS.reduce((acc, col) => {
    acc[col] = applications.filter(a => a.status === col);
    return acc;
  }, {});

  const handleDragStart = (e, appId) => {
    setDraggingId(appId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, column) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverColumn(column);
  };

  const handleDrop = (e, column) => {
    e.preventDefault();
    if (draggingId && onStatusChange) {
      const app = applications.find(a => a.id === draggingId);
      if (app && app.status !== column) {
        onStatusChange(draggingId, column);
      }
    }
    setDraggingId(null);
    setDragOverColumn(null);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverColumn(null);
  };

  return (
    <div className="flex gap-3 overflow-x-auto pb-4 min-h-[400px]">
      {COLUMNS.map(col => (
        <div
          key={col}
          onDragOver={e => handleDragOver(e, col)}
          onDrop={e => handleDrop(e, col)}
          onDragLeave={() => setDragOverColumn(null)}
          className={`flex-shrink-0 w-56 rounded-xl border-2 transition-colors ${COLUMN_COLORS[col]} ${dragOverColumn === col ? 'ring-2 ring-primary-400 ring-offset-1' : ''}`}
        >
          {/* Column Header */}
          <div className="p-3 border-b border-black/5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-gray-800">{col}</span>
              <span className="text-xs bg-white/70 text-gray-600 rounded-full px-2 py-0.5 font-medium">
                {grouped[col].length}
              </span>
            </div>
          </div>

          {/* Cards */}
          <div className="p-2 space-y-2 min-h-[120px]">
            {grouped[col].map(app => (
              <div
                key={app.id}
                draggable
                onDragStart={e => handleDragStart(e, app.id)}
                onDragEnd={handleDragEnd}
                className={`bg-white rounded-lg p-3 shadow-sm border border-black/5 cursor-grab active:cursor-grabbing select-none transition-opacity ${draggingId === app.id ? 'opacity-40' : 'opacity-100'}`}
              >
                <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                  {app.applicant_name || app.name || `Applicant #${app.id}`}
                </p>
                {app.email && (
                  <p className="text-xs text-gray-500 truncate mt-0.5">{app.email}</p>
                )}
                <p className="text-xs text-gray-400 mt-1.5">
                  {new Date(app.applied_at || app.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </p>

                {/* Quick status change dropdown */}
                <select
                  value={app.status}
                  onChange={e => onStatusChange && onStatusChange(app.id, e.target.value)}
                  onClick={e => e.stopPropagation()}
                  className="mt-2 w-full text-xs border border-gray-200 rounded-md px-1.5 py-1 bg-gray-50 focus:outline-none focus:ring-1 focus:ring-primary-400"
                >
                  {COLUMNS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            ))}

            {grouped[col].length === 0 && (
              <div className="h-16 flex items-center justify-center border-2 border-dashed border-black/10 rounded-lg">
                <span className="text-xs text-gray-400">Drop here</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default KanbanBoard;
