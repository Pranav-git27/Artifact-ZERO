
import React, { useState, useEffect, useRef } from 'react';
import { analyzeMalwareReport } from './services/geminiService';
import { AnalysisResult, MockFileReport } from './types';
import AnalysisDashboard from './components/AnalysisDashboard';

const TEMPLATES: Record<string, MockFileReport> = {
  Ransomware: {
    fileName: "invoice_9921.exe",
    fileSize: "2.4 MB",
    entropy: 7.92,
    imports: ["CryptEncrypt", "CryptGenKey", "WriteFile", "SetFilePointer"],
    strings: ["Your files are encrypted", "BITCOIN_WALLET", "readme_decrypt.txt", "AES-256"],
    networkIndicators: ["onion-service.tor", "185.12.34.1"]
  },
  Spyware: {
    fileName: "system_update.dll",
    fileSize: "512 KB",
    entropy: 6.1,
    imports: ["SetWindowsHookEx", "GetForegroundWindow", "InternetConnect", "HttpSendRequest"],
    strings: ["keylog.dat", "screenshot_temp", "autostart_registry"],
    networkIndicators: ["exfil-server-77.xyz", "192.168.1.105"]
  },
  Rootkit: {
    fileName: "acpi_thermal.sys",
    fileSize: "89 KB",
    entropy: 5.4,
    imports: ["IoCreateDevice", "RtlInitUnicodeString", "PsSetCreateProcessNotifyRoutine"],
    strings: ["\\Device\\ThermalControl", "hidden_module", "NtQuerySystemInformation_Hook"],
    networkIndicators: []
  }
};

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [isQuarantined, setIsQuarantined] = useState(false);
  const consoleRef = useRef<HTMLDivElement>(null);

  const updateTheme = (score: number | null, quarantined: boolean = false) => {
    const root = document.documentElement;
    const grid = document.getElementById('bg-grid');
    
    if (quarantined) {
      root.style.setProperty('--threat-color', '59, 130, 246'); // Blue for isolated
      root.style.setProperty('--threat-opacity', '0.2');
      return;
    }

    if (score === null) {
      root.style.setProperty('--threat-color', '34, 197, 94');
      root.style.setProperty('--threat-opacity', '0.1');
      grid?.classList.remove('cyber-grid-active');
      return;
    }
    const color = score < 4 ? '34, 197, 94' : score < 7 ? '234, 179, 8' : score < 9 ? '249, 115, 22' : '239, 68, 68';
    root.style.setProperty('--threat-color', color);
    root.style.setProperty('--threat-opacity', score >= 9 ? '0.25' : '0.15');
    if (score >= 9.0) grid?.classList.add('cyber-grid-active');
    else grid?.classList.remove('cyber-grid-active');
  };

  const addLog = (msg: string) => {
    setConsoleLogs(prev => [...prev.slice(-20), `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const handleAnalysis = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setError(null);
    setIsQuarantined(false);
    setConsoleLogs([]);
    
    addLog("System: Initializing Heuristic Analysis Node...");
    await sleep(500);
    addLog("System: Running structural decomposition...");
    await sleep(800);
    addLog("Kernel: Parsing import table for high-risk APIs...");
    await sleep(600);
    addLog("Memory: Scanning code sections for entropy anomalies...");
    await sleep(900);
    addLog("Heuristic: Extracting suspicious strings and crypto-constants...");
    await sleep(500);
    addLog("Intelligence: Mapping behavior patterns to MITRE ATT&CK framework...");
    await sleep(700);
    addLog("Sandbox: Simulating virtual execution in isolated environment...");
    await sleep(600);
    addLog("Logic: Consolidating threat indicators for final scoring...");
    
    try {
      const result = await analyzeMalwareReport(inputText);
      addLog("Logic: Generating educational YARA signature...");
      await sleep(400);
      addLog("System: Analysis complete. Finalizing threat report...");
      await sleep(600);
      setAnalysis(result);
      updateTheme(result.riskScore);
    } catch (err: any) {
      setError(err.message || 'Analysis node failed.');
      addLog("Error: Analysis interrupted by system failure.");
    } finally {
      setLoading(false);
    }
  };

  const toggleQuarantine = () => {
    const newState = !isQuarantined;
    setIsQuarantined(newState);
    if (newState) {
      addLog(`Action: Quarantining artifact ${analysis?.fileName}...`);
      addLog("Action: File descriptors locked. Moving to isolated vault.");
    } else {
      addLog(`Action: Releasing artifact ${analysis?.fileName} from isolation...`);
    }
    updateTheme(analysis?.riskScore || null, newState);
  };

  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [consoleLogs]);

  const isCritical = analysis && analysis.riskScore >= 9.0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 transition-all duration-1000">
      <header className="mb-16 text-center relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-12 w-80 h-80 bg-[rgba(var(--threat-color),0.05)] blur-[120px] rounded-full pointer-events-none transition-colors duration-1000"></div>
        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-400 text-[9px] font-black tracking-[0.4em] uppercase mb-6 ${isCritical && !isQuarantined ? 'glitch-active' : ''}`}>
          <div className={`w-1.5 h-1.5 rounded-full animate-pulse`} style={{ backgroundColor: isQuarantined ? '#3b82f6' : (isCritical ? '#ef4444' : 'rgb(var(--threat-color))') }}></div>
          {isQuarantined ? 'STATUS: ISOLATED' : 'Security_Node: v1.4_STABLE'}
        </div>
        <h1 className={`text-5xl md:text-7xl font-black tracking-tighter text-white mb-6 ${isCritical && !isQuarantined ? 'glitch-active' : ''}`}>
          SENTINEL<span style={{ color: `rgb(var(--threat-color))`, transition: 'color 0.8s ease' }}>AI</span>
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm leading-relaxed font-light">
          Educational Malware Analysis Simulator. Visualize file entropy, hex data, and MITRE TTPs within a heuristic-driven workspace.
        </p>
      </header>

      <main>
        {!analysis && !loading && (
          <div className="max-w-4xl mx-auto w-full space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-wrap items-center justify-between gap-6 border-b border-white/5 pb-6">
              <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Heuristic Lab</h2>
              <div className="flex flex-wrap gap-2">
                {Object.keys(TEMPLATES).map(key => (
                  <button key={key} onClick={() => { setInputText(JSON.stringify(TEMPLATES[key], null, 2)); addLog(`Template: ${key} loaded.`); }}
                          className="px-4 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[9px] font-bold uppercase transition-all text-slate-400">
                    Load: {key}
                  </button>
                ))}
              </div>
            </div>
            <div className="glass p-8 rounded-3xl">
              <textarea value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="Paste artifact metadata JSON..."
                        className="w-full h-80 bg-black/40 border border-white/10 rounded-2xl p-8 text-sm font-mono focus:ring-1 focus:ring-green-500/30 outline-none text-slate-300 resize-none" />
              <div className="mt-8 flex justify-end">
                <button onClick={handleAnalysis} disabled={!inputText.trim() || loading}
                        className="px-12 py-4 bg-green-600 hover:bg-green-500 text-black font-black rounded-2xl transition-all uppercase tracking-widest text-xs">
                  Run Heuristic Scan
                </button>
              </div>
            </div>
          </div>
        )}

        {(loading || (consoleLogs.length > 0 && !analysis)) && (
          <div className="max-w-3xl mx-auto py-16">
            <div className="glass w-full rounded-2xl overflow-hidden font-mono shadow-3xl">
              <div className="bg-white/5 px-6 py-3 border-b border-white/10 flex items-center justify-between">
                <span className="text-[9px] font-black uppercase text-slate-500">Processing_Trace</span>
                <span className="text-[9px] text-green-500 animate-pulse font-bold">ACTIVE...</span>
              </div>
              <div ref={consoleRef} className="p-8 h-80 overflow-y-auto space-y-2 text-[10px] bg-black/40">
                {consoleLogs.map((log, i) => (
                  <div key={i} className="text-slate-400"><span className="text-green-500/30 mr-3">[{i}]</span>{log}</div>
                ))}
              </div>
            </div>
          </div>
        )}

        {analysis && !loading && (
          <div className="animate-in fade-in zoom-in-95 duration-700">
             <div className="flex justify-between items-center mb-8 px-2">
              <button onClick={() => { setAnalysis(null); setError(null); setIsQuarantined(false); updateTheme(null); }} className="flex items-center gap-3 px-6 py-2.5 bg-white/5 border border-white/10 hover:bg-red-500/5 text-slate-400 hover:text-red-500 rounded-xl text-[10px] font-black uppercase transition-all">
                Reset Workspace
              </button>
              <button onClick={toggleQuarantine} className={`flex items-center gap-3 px-6 py-2.5 border rounded-xl text-[10px] font-black uppercase transition-all ${isQuarantined ? 'bg-blue-600 border-blue-400 text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:border-blue-500/50 hover:text-blue-400'}`}>
                {isQuarantined ? 'Release Artifact' : 'Quarantine Artifact'}
              </button>
            </div>
            <AnalysisDashboard data={analysis} />
          </div>
        )}

        {error && (
          <div className="max-w-xl mx-auto p-12 glass border border-red-500/30 rounded-[2.5rem] text-center">
            <div className="text-red-500 font-black mb-4 uppercase text-xs">Error</div>
            <div className="text-slate-400 text-sm mb-8">{error}</div>
            <button onClick={() => { setAnalysis(null); setError(null); }} className="px-8 py-3 bg-white/10 text-white text-[10px] font-black rounded-xl uppercase">Reset</button>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
