import React from 'react';
import { Info } from 'lucide-react';
import type { ApparatusItem } from '../../types/lab';

interface EquipmentInspectorProps {
  apparatus: ApparatusItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export const EquipmentInspector: React.FC<EquipmentInspectorProps> = ({
  apparatus,
  selectedId,
  onSelect,
}) => {
  const selected = apparatus.find((a) => a.id === selectedId) ?? apparatus[0];

  return (
    <div className="mt-4 border-t border-slate-200 pt-3">
      <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
        <span className="text-xs font-medium text-slate-500 mr-1">Inspect Unit:</span>
        {apparatus.map((item) => {
          const active = item.id === selected?.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-teal-600 hover:text-teal-700'
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>
      {selected && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <div className="font-semibold text-navy-900">{selected.name}</div>
            <p className="text-slate-700 mt-0.5">{selected.role}</p>
            <p className="text-slate-500 mt-1 font-mono">Operating Note: {selected.operatingNote}</p>
          </div>
        </div>
      )}
    </div>
  );
};
