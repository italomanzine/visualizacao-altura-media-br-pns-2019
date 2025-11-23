'use client';

import { useEffect, useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { api, HeatmapData, MetaData } from '@/lib/api';
import FilterPanel from '@/components/FilterPanel';
import { Activity, Map as MapIcon, Trophy, TrendingDown } from 'lucide-react';

const Map = dynamic(() => import('@/components/Map'), { 
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-slate-50 text-slate-400 gap-2">
        <Activity className="animate-spin" /> Carregando...
    </div>
  )
});

export default function Home() {
  const [meta, setMeta] = useState<MetaData>({ regions: [], ufs: [], sexes: [] });
  const [data, setData] = useState<HeatmapData[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'uf' | 'region'>('uf');
  
  const [selected, setSelected] = useState<{ region: string[], uf: string[], sex: string[] }>({
    region: [],
    uf: [],
    sex: []
  });

  // Fetch Data
  useEffect(() => {
    api.getMetadata().then(setMeta).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    api.getHeatmapData(selected)
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [selected]);

  // Calcular Estatísticas (KPIs)
  const stats = useMemo(() => {
    if (!data.length) return null;

    let grouped: Record<string, { sum: number, count: number, name: string }> = {};

    if (viewMode === 'region') {
        data.forEach(d => {
            if (!grouped[d.region]) grouped[d.region] = { sum: 0, count: 0, name: d.region };
            grouped[d.region].sum += d.average_height * d.sample_size;
            grouped[d.region].count += d.sample_size;
        });
    } else {
        data.forEach(d => {
            // Agrupar por UF (caso tenha multiplos sexos selecionados)
            if (!grouped[d.uf_sigla]) grouped[d.uf_sigla] = { sum: 0, count: 0, name: d.uf_sigla };
            grouped[d.uf_sigla].sum += d.average_height * d.sample_size;
            grouped[d.uf_sigla].count += d.sample_size;
        });
    }

    let max = { val: 0, name: '' };
    let min = { val: 300, name: '' };

    Object.values(grouped).forEach(g => {
        const avg = g.sum / g.count;
        if (avg > max.val) max = { val: avg, name: g.name };
        if (avg < min.val) min = { val: avg, name: g.name };
    });

    return { max, min };
  }, [data, viewMode]);

  const handleFilterChange = (type: 'region' | 'uf' | 'sex', value: string) => {
    setSelected(prev => {
      const current = prev[type];
      const newValues = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      return { ...prev, [type]: newValues };
    });
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <FilterPanel 
        meta={meta} 
        selected={selected} 
        onChange={handleFilterChange} 
      />

      {/* Main Area */}
      <main className="flex-1 flex flex-col relative h-full p-6 gap-6">
        
        {/* Header Bar */}
        <header className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-4">
                <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-200">
                    <MapIcon size={20} />
                </div>
                <div>
                    <h1 className="font-bold text-slate-800 text-lg leading-none">Altura Média Brasil</h1>
                    <p className="text-xs text-slate-500 font-medium mt-1">PNS 2019 Visualization</p>
                </div>
            </div>

            {/* Toggle Switch */}
            <div className="bg-slate-100 p-1 rounded-xl flex gap-1">
                <button
                    onClick={() => setViewMode('region')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                        viewMode === 'region' 
                        ? 'bg-white text-indigo-600 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                >
                    Região
                </button>
                <button
                    onClick={() => setViewMode('uf')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                        viewMode === 'uf' 
                        ? 'bg-white text-indigo-600 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                >
                    Estados
                </button>
            </div>
        </header>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
                    <Trophy size={24} />
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Maior Média</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-slate-800">
                            {(stats?.max.val ? (stats.max.val / 100).toFixed(2) : '-')} m
                        </span>
                        <span className="text-sm font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                            {stats?.max.name || '-'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-rose-100 text-rose-600 rounded-xl">
                    <TrendingDown size={24} />
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Menor Média</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-slate-800">
                            {(stats?.min.val ? (stats.min.val / 100).toFixed(2) : '-')} m
                        </span>
                        <span className="text-sm font-medium text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                            {stats?.min.name || '-'}
                        </span>
                    </div>
                </div>
            </div>
        </div>

        {/* Map Area */}
        <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden relative">
            <Map data={data} viewMode={viewMode} />
            
            {loading && (
                <div className="absolute inset-0 bg-white/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white px-6 py-3 rounded-full shadow-lg flex items-center gap-3 text-indigo-600 font-medium">
                        <Activity className="animate-spin" size={20} />
                        Atualizando dados...
                    </div>
                </div>
            )}
        </div>
      </main>
    </div>
  );
}
