
export interface DataRow {
  [key: string]: string | number | boolean;
}

export interface AnalysisResult {
  resumo: string;
  insights: string[];
  indicadores: {
    totalUnidades: number;
    cargaHorariaTotal: number;
    mesesAtivos: string[];
  };
  sugestoesGraficos: ChartConfig[];
}

export interface ChartConfig {
  type: 'bar' | 'line' | 'pie' | 'scatter';
  title: string;
  xAxis: string;
  yAxis: string;
  dataKeys: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
