'use client';

import React from 'react';
import { Filter, Check } from 'lucide-react';
import { MetaData } from '@/lib/api';

interface FilterPanelProps {
  meta: MetaData;
  selected: {
    region: string[];
    uf: string[];
    sex: string[];
  };
  onChange: (type: 'region' | 'uf' | 'sex', value: string) => void;
}

// Componente Auxiliar de Checkbox Estilizado
const CheckboxItem = ({ 
    label, 
    checked, 
    onChange 
}: { 
    label: string; 
    checked: boolean; 
    onChange: () => void 
}) => (
    <label className={`
        flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all text-sm select-none
        ${checked ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-100'}
    `}>
        <div className={`
            w-4 h-4 rounded border flex items-center justify-center transition-colors
            ${checked ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white'}
        `}>
            {checked && <Check className="w-3 h-3 text-white" />}
        </div>
        <input 
            type="checkbox" 
            className="hidden" 
            checked={checked} 
            onChange={onChange} 
        />
        {label}
    </label>
);

export default function FilterPanel({ meta, selected, onChange }: FilterPanelProps) {
  return (
    <aside className="w-80 h-full bg-white border-r border-slate-200 flex flex-col shadow-sm z-10">
      {/* Header */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3 text-slate-800 mb-1">
          <div className="p-2 bg-blue-600 rounded-lg text-white shadow-blue-200 shadow-md">
            <Filter size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight">Filtros</h2>
            <p className="text-xs text-slate-400 font-medium">Refine a visualização</p>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
        
        {/* Sexo */}
        <section>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                Sexo
            </h3>
            <div className="space-y-1">
                {meta.sexes.map((sex) => (
                    <CheckboxItem 
                        key={sex}
                        label={sex}
                        checked={selected.sex.includes(sex)}
                        onChange={() => onChange('sex', sex)}
                    />
                ))}
            </div>
        </section>

        {/* Região */}
        <section>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                Região
            </h3>
            <div className="space-y-1">
                {meta.regions.map((region) => (
                    <CheckboxItem 
                        key={region}
                        label={region}
                        checked={selected.region.includes(region)}
                        onChange={() => onChange('region', region)}
                    />
                ))}
            </div>
        </section>

        {/* Estados */}
        <section>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                Estados (UF)
            </h3>
            <div className="grid grid-cols-2 gap-1">
                {meta.ufs.map((uf) => (
                    <CheckboxItem 
                        key={uf}
                        label={uf}
                        checked={selected.uf.includes(uf)}
                        onChange={() => onChange('uf', uf)}
                    />
                ))}
            </div>
        </section>
      </div>
      
      {/* Footer / Info */}
      <div className="p-4 border-t border-slate-100 bg-slate-50 text-center">
        <p className="text-[10px] text-slate-400">
          Fonte: IBGE - PNS 2019
        </p>
      </div>
    </aside>
  );
}
