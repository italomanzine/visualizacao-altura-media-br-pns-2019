'use client';

import React, { useMemo, useState } from "react";
import { ComposableMap, Geographies, Geography, ZoomableGroup } from "react-simple-maps";
import { scaleLinear } from "d3-scale";
import { Tooltip } from "react-tooltip";
import 'react-tooltip/dist/react-tooltip.css';
import { HeatmapData } from "@/lib/api";

const geoUrl = "/brazil-states-topo.json";

interface MapProps {
  data: HeatmapData[];
  viewMode: 'uf' | 'region';
}

export default function Map({ data, viewMode }: MapProps) {
  const { dataMap, minVal, maxVal } = useMemo(() => {
    let min = 200;
    let max = 0;

    // 1. Calcular Médias Regionais (se necessário)
    const regionStats: Record<string, { sum: number, count: number }> = {};
    
    if (viewMode === 'region') {
      data.forEach(item => {
        if (!regionStats[item.region]) {
          regionStats[item.region] = { sum: 0, count: 0 };
        }
        regionStats[item.region].sum += item.average_height * item.sample_size;
        regionStats[item.region].count += item.sample_size;
      });
    }

    // 2. Mapear Dados por Código UF
    const map = data.reduce((acc, item) => {
      const code = String(item.uf_code);
      
      if (!acc[code]) {
        acc[code] = {
          sum: 0,
          count: 0,
          sigla: item.uf_sigla,
          region: item.region,
          avg: 0
        };
      }
      
      acc[code].sum += item.average_height * item.sample_size;
      acc[code].count += item.sample_size;
      return acc;
    }, {} as Record<string, { sum: number, count: number, sigla: string, region: string, avg: number }>);

    // 3. Calcular Média Final (UF ou Região)
    Object.values(map).forEach(stats => {
      if (stats.count > 0) {
        let finalAvg = 0;

        if (viewMode === 'region') {
            // Usa a média da região inteira
            const rStat = regionStats[stats.region];
            if (rStat && rStat.count > 0) {
                finalAvg = (rStat.sum / rStat.count) / 100; // Converter para metros
            }
        } else {
            // Usa a média do estado
            finalAvg = (stats.sum / stats.count) / 100;
        }

        stats.avg = finalAvg;

        // Calcular Min/Max para a escala
        if (finalAvg > 0) {
            if (finalAvg < min) min = finalAvg;
            if (finalAvg > max) max = finalAvg;
        }
      }
    });

    // Fallbacks seguros
    if (min === 200) min = 1.55;
    if (max === 0) max = 1.75;

    return { dataMap: map, minVal: min, maxVal: max };
  }, [data, viewMode]);

  const colorScale = scaleLinear<string>()
    .domain([minVal, (minVal + maxVal) / 2, maxVal])
    .range(["#e0e7ff", "#6366f1", "#1e1b4b"]);

  return (
    <div className="w-full h-full relative bg-slate-50 rounded-xl overflow-hidden flex items-center justify-center">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{
          scale: 750,
          center: [-54, -15]
        }}
        style={{ width: "100%", height: "100%" }}
      >
        <ZoomableGroup maxZoom={4} minZoom={1} translateExtent={[[-75, -35], [-30, 5]]}>
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const props = geo.properties;
                const ufCode = String(props.codarea || props.id || "").replace("BR.", ""); 
                
                const stats = dataMap[ufCode];
                const avgM = stats?.avg || 0;
                
                // Label muda dependendo do modo
                const label = viewMode === 'region' && stats 
                    ? stats.region 
                    : (stats ? stats.sigla : (props.name || ufCode));

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={avgM > 0 ? colorScale(avgM) : "#E2E8F0"}
                    stroke="#FFF"
                    strokeWidth={0.5}
                    style={{
                      default: { outline: "none", transition: "all 250ms" },
                      hover: { fill: "#fbbf24", outline: "none", cursor: "pointer", zIndex: 100, strokeWidth: 1.5 },
                      pressed: { outline: "none" },
                    }}
                    data-tooltip-id="map-tooltip"
                    data-tooltip-html={
                        avgM > 0 
                        ? `<div class='text-center font-sans'>
                             <div class='font-bold text-lg mb-1'>${label}</div>
                             <div class='text-sm text-gray-200'>Altura Média</div>
                             <div class='text-xl font-bold text-white'>${avgM.toFixed(2)} m</div>
                             ${viewMode === 'uf' ? `<div class='text-xs opacity-60 mt-1'>${stats.count} amostras</div>` : ''}
                           </div>`
                        : `<div class='font-sans font-bold'>${label}</div><div class='text-xs'>Sem dados</div>`
                    }
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>

      <Tooltip 
        id="map-tooltip" 
        style={{ 
            backgroundColor: "#0f172a", 
            color: "#fff", 
            borderRadius: "12px",
            padding: "16px",
            zIndex: 9999,
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.3)"
        }} 
        float
      />
      
      {/* Legenda Degradê */}
      <div className="absolute bottom-6 right-6 bg-white/90 backdrop-blur border border-slate-200 p-4 rounded-xl shadow-lg z-10 w-48 transition-all">
        <div className="font-bold mb-2 text-[10px] text-slate-500 uppercase tracking-wider text-center">
            Altura Média ({viewMode === 'region' ? 'Região' : 'Estado'})
        </div>
        
        <div className="w-full h-3 rounded-full mb-1 border border-slate-100" 
             style={{ background: "linear-gradient(to right, #e0e7ff, #6366f1, #1e1b4b)" }}>
        </div>
        
        <div className="flex justify-between text-[10px] font-bold text-slate-600 w-full px-0.5">
            <span>{minVal.toFixed(2)} m</span>
            <span>{maxVal.toFixed(2)} m</span>
        </div>
      </div>
    </div>
  );
}
