
import React, { useState, useRef, useEffect } from 'react';
import { 
  ClipboardCheck, 
  BarChart3, 
  MessageCircle, 
  ChevronRight, 
  Upload, 
  Sparkles,
  RefreshCw,
  X,
  School,
  CalendarDays,
  Clock,
  Search
} from 'lucide-react';
import { DataRow, AnalysisResult, ChatMessage } from './types';
import { DataTable } from './components/DataTable';
import { Visualizer } from './components/Visualizer';
import { analyzeData, askAboutData } from './services/geminiService';

const App: React.FC = () => {
  const [data, setData] = useState<DataRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<'dados' | 'dashboard' | 'chat'>('dados');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      
      // Lógica para tratar o cabeçalho complexo (Linha 1 Monitor/Segmento, Linha 2 Formação/Relatório)
      // Para este MVP, vamos usar a primeira linha preenchida como referência e limpar nomes vazios
      const headerRow = lines[0].split(',');
      const parsedData: DataRow[] = [];

      for (let i = 2; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length < 2) continue;

        const obj: DataRow = {};
        let hasContent = false;
        
        headerRow.forEach((header, idx) => {
          const cleanHeader = header.trim() || `Coluna_${idx}`;
          const val = values[idx]?.trim() || "";
          obj[cleanHeader] = isNaN(Number(val)) ? val : Number(val);
          if (val !== "" && val !== "0") hasContent = true;
        });

        if (hasContent) {
          parsedData.push(obj);
        }
      }

      setData(parsedData);
      setLoading(false);
      triggerAnalysis(parsedData);
      setActiveTab('dashboard');
    };
    reader.readAsText(file);
  };

  const triggerAnalysis = async (dataset: DataRow[]) => {
    setLoading(true);
    try {
      const result = await analyzeData(dataset);
      setAnalysis(result);
    } catch (error) {
      console.error("Análise falhou", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !data.length) return;

    const userMsg = inputValue;
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    setInputValue('');
    setChatLoading(true);

    try {
      const aiResponse = await askAboutData(data, userMsg, chatHistory);
      setChatHistory(prev => [...prev, { role: 'model', content: aiResponse }]);
    } catch (error) {
      console.error("Erro no chat", error);
    } finally {
      setChatLoading(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, chatLoading]);

  const filteredData = data.filter(row => 
    Object.values(row).some(val => 
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col md:flex-row overflow-hidden font-sans">
      {/* Sidebar - Dark Mode Aesthetic */}
      <aside className="w-full md:w-72 bg-[#1E293B] text-white flex flex-col p-6 space-y-8 h-auto md:h-screen shadow-2xl z-10">
        <div className="flex items-center space-x-3 px-2">
          <div className="bg-blue-500 p-2 rounded-lg shadow-lg shadow-blue-500/20">
            <ClipboardCheck className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">EduMind</h1>
            <p className="text-[10px] text-blue-300 font-bold uppercase tracking-widest">Gestão de Formação</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="font-medium">Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('dados')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'dados' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <School className="w-5 h-5" />
            <span className="font-medium">Unidades e Relatórios</span>
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'chat' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <MessageCircle className="w-5 h-5" />
            <span className="font-medium">Assistente IA</span>
          </button>
        </nav>

        <div className="pt-6 border-t border-slate-700/50">
          <label className="flex items-center justify-center space-x-2 px-4 py-3 bg-white text-slate-900 rounded-xl cursor-pointer hover:bg-blue-50 transition-all font-semibold shadow-lg">
            <Upload className="w-4 h-4" />
            <span className="text-sm">Atualizar Planilha</span>
            <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative">
        {!data.length ? (
          <div className="h-full flex flex-col items-center justify-center p-10">
            <div className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-xl border border-slate-100 text-center space-y-6">
              <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center mx-auto mb-4">
                <Upload className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Bem-vindo ao EduMind</h2>
              <p className="text-slate-500">
                Suba sua planilha de monitoramento (.csv) para gerar o dashboard automático de formações.
              </p>
              <label className="block w-full py-4 bg-blue-600 text-white rounded-2xl cursor-pointer hover:bg-blue-700 transition-all font-bold shadow-lg shadow-blue-200">
                Selecionar Planilha
                <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>
        ) : (
          <div className="p-6 md:p-10 space-y-8 animate-in fade-in duration-500">
            {/* Header com busca */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Acompanhamento de Unidades</h2>
                <div className="flex items-center gap-2 text-slate-500 mt-1">
                  <CalendarDays className="w-4 h-4" />
                  <span>Ano Letivo 2024</span>
                  <span className="mx-2">•</span>
                  <Clock className="w-4 h-4" />
                  <span>Atualizado agora</span>
                </div>
              </div>
              
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Buscar unidade escolar..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-white border border-slate-200 rounded-2xl py-3 pl-12 pr-6 w-full md:w-80 focus:ring-4 focus:ring-blue-100 outline-none transition-all text-sm font-medium shadow-sm"
                />
              </div>
            </div>

            {/* Dashboard View */}
            {activeTab === 'dashboard' && (
              <div className="space-y-8">
                {/* Indicadores Rápidos */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Unidades Listadas</p>
                    <h3 className="text-4xl font-black text-slate-900">{analysis?.indicadores.totalUnidades || data.length}</h3>
                    <div className="mt-2 text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded-full w-fit">Ativas no sistema</div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Carga Horária Total</p>
                    <h3 className="text-4xl font-black text-blue-600">{analysis?.indicadores.cargaHorariaTotal || 0}h</h3>
                    <div className="mt-2 text-xs text-blue-600 font-bold bg-blue-50 px-2 py-1 rounded-full w-fit">Formação Continuada</div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Meses com Registro</p>
                    <h3 className="text-4xl font-black text-amber-500">{analysis?.indicadores.mesesAtivos.length || 0}</h3>
                    <div className="mt-2 text-xs text-amber-600 font-bold bg-amber-50 px-2 py-1 rounded-full w-fit">Consolidado 2024</div>
                  </div>
                </div>

                {/* Resumo da IA */}
                {analysis && (
                  <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[2rem] text-white shadow-xl">
                    <div className="flex items-center gap-3 mb-4">
                      <Sparkles className="w-6 h-6 text-blue-200" />
                      <h3 className="text-xl font-bold">Análise Estratégica da IA</h3>
                    </div>
                    <p className="text-blue-50 text-lg leading-relaxed mb-6">{analysis.resumo}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {analysis.insights.map((insight, idx) => (
                        <div key={idx} className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex gap-3">
                          <ChevronRight className="w-5 h-5 text-blue-300 shrink-0" />
                          <p className="text-sm font-medium">{insight}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Visualizações Sugeridas */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {analysis?.sugestoesGraficos.map((chart, idx) => (
                    <Visualizer key={idx} data={data} config={chart} />
                  ))}
                </div>
              </div>
            )}

            {/* Tabela de Dados */}
            {activeTab === 'dados' && (
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between shadow-sm">
                  <h3 className="font-bold text-slate-800">Relatórios Mensais por Unidade</h3>
                  <span className="text-xs text-slate-400">Mostrando {filteredData.length} resultados</span>
                </div>
                <DataTable data={filteredData} />
              </div>
            )}

            {/* Chat com IA */}
            {activeTab === 'chat' && (
              <div className="flex flex-col h-[75vh] bg-white border border-slate-200 rounded-[2rem] shadow-xl overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
                      <MessageCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <span className="block font-bold text-slate-900">Assistente Pedagógico</span>
                      <span className="text-[10px] text-green-500 font-black uppercase tracking-widest">Online agora</span>
                    </div>
                  </div>
                  <button onClick={() => setChatHistory([])} className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors">
                    Limpar Histórico
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-6">
                  {chatHistory.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-6 max-w-sm mx-auto">
                      <div className="bg-slate-50 p-6 rounded-full">
                        <Sparkles className="w-10 h-10 text-indigo-400" />
                      </div>
                      <div className="space-y-2">
                        <h4 className="font-bold text-slate-800 text-lg">Como posso ajudar hoje?</h4>
                        <p className="text-sm text-slate-500">Pergunte sobre carga horária acumulada, pendências de relatórios ou desempenho por segmento.</p>
                      </div>
                    </div>
                  )}
                  {chatHistory.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] px-6 py-4 rounded-[1.5rem] text-sm leading-relaxed ${
                        msg.role === 'user' 
                          ? 'bg-indigo-600 text-white rounded-tr-none shadow-lg' 
                          : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200'
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="flex justify-start">
                      <div className="bg-slate-100 px-6 py-4 rounded-[1.5rem] rounded-tl-none border border-slate-200 flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Analisando dados...</span>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                <div className="p-6 bg-white border-t border-slate-100">
                  <div className="relative flex items-center gap-2">
                    <input
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Ex: Qual unidade teve mais formações em Março?"
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 transition-all font-medium"
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!inputValue.trim() || chatLoading}
                      className="p-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-200"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
