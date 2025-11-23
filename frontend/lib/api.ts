import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export interface HeatmapData {
  uf_code: string;
  uf_sigla: string;
  region: string;
  sex: string;
  average_height: number;
  sample_size: number;
}

export interface MetaData {
  regions: string[];
  ufs: string[];
  sexes: string[];
}

export const api = {
  getMetadata: async (): Promise<MetaData> => {
    const response = await axios.get(`${API_URL}/meta`);
    return response.data;
  },

  getHeatmapData: async (filters: {
    region?: string[];
    uf?: string[];
    sex?: string[];
  }): Promise<HeatmapData[]> => {
    const params = new URLSearchParams();
    filters.region?.forEach(r => params.append('region', r));
    filters.uf?.forEach(u => params.append('uf', u));
    filters.sex?.forEach(s => params.append('sex', s));

    const response = await axios.get(`${API_URL}/heatmap`, { params });
    return response.data;
  }
};

