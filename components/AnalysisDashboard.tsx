
import React, { useState, useMemo } from 'react';
import { AnalysisResult, MitreMapping } from '../types';
import RiskMeter, { getThreatColor } from './RiskMeter';
import AnalystChat from './AnalystChat';

interface Props {
  data: AnalysisResult;
}

const Tooltip: React.FC<{ label: string; text: string; children: React.ReactNode }> = ({ label, text, children }) => (
  <div className="group relative inline-block">
    <div className="cursor-help border-b border-dashed border-white/20">{children}</div>
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-900 border border-white/10 rounded text-[9px] text-slate-300 leading-tight opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl">
      <div className="font-bold text-white mb-1 uppercase tracking-widest">{label}</div>
      {text}
    </div>
  </div>
);

const EntropyVisualizer: React.FC<{ score: number }> = ({ score }) => {
  const points = useMemo(() => {
    const p = [];
    const jaggedness = score / 2; // Higher score = more jagged
    for (let i = 0; i <= 20; i++) {
      const x = (i / 20) * 200;
      const y = 30 + (Math.sin(i) * jaggedness) + (Math.random() * jaggedness);
      p.push(`${x},${y}`);
    }
    return p.join(' ');
  }, [score]);

  return (
    <div className="relative h-20 bg-black/40 border border-white/5 rounded-lg overflow-hidden flex items-center justify-center">
      <svg viewBox="0 0 200 60" className="w-full h-full preserve-3d">
        <polyline
          fill="none"
          stroke="rgb(var(--threat-color))"
          strokeWidth="1.5"
          points={points}
          className="opacity-60"
        />
        <path
          d={`M 0,60 L ${points} L 200,60 Z`}
          fill="rgba(var(--threat-color), 0.1)"
        />
      </svg>
      <div className="absolute top-2 left-2 text-[8px] font-bold text-slate-500 uppercase tracking-widest">Entropy_Waveform</div>
    </div>
  );
};

const HexViewer: React.FC<{ strings: string[] }> = ({ strings }) => {
  const rows = 12;
  const hexLines = useMemo(() => {
    const lines = [];
    for (let i = 0; i < rows; i++) {
      const addr = (i * 16).toString(16).padStart(8, '0');
      const hex = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0')).join(' ');
      lines.push({ addr, hex });
    }
    return lines;
  }, []);

  return (
    <div className="glass rounded-xl p-6 font-mono text-[10px] leading-relaxed">
      <div className="flex gap-4 border-b border-white/5 pb-2 mb-4 text-slate-500 font-bold">
        <span className="w-20">Offset</span>
        <span className="flex-1">Hexadecimal Data (Simulated)</span>
        <span className="w-24">ASCII</span>
      </div>
      <div className="space-y-1">
        {hexLines.map((line, idx) => (
          <div key={idx} className="flex gap-4 group hover:bg-white/5 transition-colors">
            <span className="w-20 text-slate-600">{line.addr}</span>
            <span className="flex-1 text-slate-400 group-hover:text-slate-200">{line.hex}</span>
            <span className="w-24 text-slate-600 font-mono">
              {idx === 2 ? 'MZ........' : idx === 5 ? '.!This prog' : idx === 8 ? '...PE..L..' : '........'}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-6 border-t border-white/5 pt-4">
        <h4 className="text-[9px] font-bold text-slate-500 uppercase mb-3 tracking-widest">Injected Strings & Identifiers</h4>
        <div className="flex flex-wrap gap-2">
          {strings.map((s, i) => (
            <span key={i} className="px-2 py-1 bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] font-bold rounded">
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

const MitreMatrix: React.FC<{ mappings: MitreMapping[] }> = ({ mappings }) => {
  const [selectedTechnique, setSelectedTechnique] = useState<MitreMapping | null>(null);

  const tacticGroups = useMemo(() => {
    const groups: Record<string, MitreMapping[]> = {};
    mappings.forEach(m => {
      const tactic = m.tactic.toUpperCase();
      if (!groups[tactic]) groups[tactic] = [];
      groups[tactic].push(m);
    });
    return groups;
  }, [mappings]);

  return (
    <div className="space-y-6">
      <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
        {Object.entries(tacticGroups).map(([tactic, techniques]) => (
          <div key={tactic} className="min-w-[240px] flex flex-col gap-2">
            <div className="p-3 bg-white/5 border-b-2 border-red-500/40 rounded-t-lg">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-red-500">{tactic}</h4>
              <span className="text-[8px] text-slate-600 font-bold uppercase">{techniques.length} Techniques Detected</span>
            </div>
            {techniques.map((tech, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedTechnique(tech)}
                className={`text-left p-4 glass border transition-all duration-300 group hover:translate-x-1 ${
                  selectedTechnique?.technique === tech.technique 
                    ? 'border-red-500/60 bg-red-500/10 ring-1 ring-red-500/20' 
                    : 'border-white/5 hover:border-white/20'
                }`}
              >
                <div className="text-[10px] font-black text-slate-100 group-hover:text-white leading-tight mb-1">
                  {tech.technique}
                </div>
                <div className="text-[8px] text-slate-500 font-bold tracking-widest uppercase">ID: {tech.technique.split(' ')[0]}</div>
              </button>
            ))}
          </div>
        ))}
      </div>

      {selectedTechnique && (
        <div className="glass p-6 rounded-2xl border-l-4 border-red-500/60 animate-in slide-in-from-left-4 duration-500">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="text-[10px] font-black text-red-500 uppercase tracking-[0.3em] mb-1">{selectedTechnique.tactic}</h4>
              <h3 className="text-xl font-black text-white">{selectedTechnique.technique}</h3>
            </div>
            <button onClick={() => setSelectedTechnique(null)} className="text-slate-500 hover:text-white text-[10px] font-black uppercase tracking-widest">Close [x]</button>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed italic">
            {selectedTechnique.description}
          </p>
        </div>
      )}
    </div>
  );
};

const AnalysisDashboard: React.FC<Props> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'behavior' | 'mitre' | 'killchain' | 'detection' | 'hex' | 'chat'>('overview');
  
  const safeConfidence = Math.min(Math.max(data.confidenceScore || 0, 0), 1);
  const confidencePercent = (safeConfidence * 100).toFixed(0);

  const tabs = [
    { id: 'overview', label: 'Detection Overview' },
    { id: 'behavior', label: 'Behavioral Logs' },
    { id: 'mitre', label: 'MITRE Matrix' },
    { id: 'killchain', label: 'Kill Chain' },
    { id: 'hex', label: 'Hex Dump' },
    { id: 'detection', label: 'Detection Logic' },
    { id: 'chat', label: 'AI Analyst' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="h-full">
          <RiskMeter score={data.riskScore} label={data.riskLabel} />
        </div>
        
        <div className="lg:col-span-2 glass p-8 rounded-2xl flex flex-col justify-between transition-all duration-700"
             style={{ borderColor: `rgba(var(--threat-color), 0.3)`, boxShadow: `0 10px 40px -20px rgba(var(--threat-color), 0.2)` }}>
          <div>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-60 mb-2" style={{ color: `rgb(var(--threat-color))` }}>System Classification</h2>
                <h1 className="text-4xl font-black tracking-tighter">{data.malwareType}</h1>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest block mb-1">Confidence</span>
                <div className="text-3xl font-black font-mono" style={{ color: `rgb(var(--threat-color))` }}>{confidencePercent}%</div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-8">
              {data.staticFeatures.filter(f => typeof f.value === 'number' && Number(f.value) > 7).map((f, i) => (
                <div key={i} className="text-[9px] font-black px-3 py-1 border rounded-lg uppercase tracking-wider"
                     style={{ color: `rgb(var(--threat-color))`, borderColor: `rgba(var(--threat-color), 0.4)`, backgroundColor: `rgba(var(--threat-color), 0.1)` }}>
                  FLAG: {f.name.toUpperCase().replace(' ', '_')}
                </div>
              ))}
              {data.behaviors.filter(b => b.threatLevel === 'Critical').map((b, i) => (
                <div key={i} className="text-[9px] font-black px-3 py-1 border border-red-500/30 bg-red-500/10 text-red-500 rounded-lg uppercase tracking-wider">
                  CRIT_BEHAVIOR: {b.category.toUpperCase()}
                </div>
              ))}
            </div>

            <p className="text-slate-200 leading-relaxed text-base italic border-l-4 pl-6 py-2 bg-white/5 rounded-r-xl" style={{ borderColor: `rgb(var(--threat-color))` }}>
              "{data.summary}"
            </p>
          </div>
          
          <div className="mt-8 flex flex-wrap gap-3">
            {data.mitigationSuggestions.slice(0, 3).map((s, i) => (
              <span key={i} className="text-[10px] font-bold bg-white/5 text-slate-400 border border-white/10 px-3 py-1.5 rounded-lg">
                SEC_POLICY: {s.split(' ')[0]}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex border-b border-white/10 gap-8 overflow-x-auto scrollbar-hide pt-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-4 text-[10px] font-black uppercase tracking-widest transition-all relative shrink-0 ${
              activeTab === tab.id ? 'text-white' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 w-full h-1 shadow-lg transition-all duration-500 rounded-full" 
                   style={{ backgroundColor: `rgb(var(--threat-color))`, boxShadow: `0 0 15px rgb(var(--threat-color))` }}></div>
            )}
          </button>
        ))}
      </div>

      <div className="min-h-[400px] pt-4">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2">
            <div className="space-y-6">
              <div className="glass rounded-2xl border border-white/10 overflow-hidden">
                <div className="bg-white/5 px-6 py-3 border-b border-white/10 flex justify-between items-center">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Feature DNA Analysis</h3>
                  <Tooltip label="Static Features" text="Analyzable components of the file that don't change, like size, imports, and metadata.">
                    <span className="text-[9px] text-slate-500 font-black border border-white/10 px-2 py-0.5 rounded-md hover:bg-white/5 transition-colors">? INFO</span>
                  </Tooltip>
                </div>
                <div className="p-8">
                  <div className="space-y-8">
                    {data.staticFeatures.map((f, i) => (
                      <div key={i} className="group">
                        <div className="flex justify-between items-end mb-2 text-xs">
                          <span className="font-black text-slate-400 uppercase tracking-tighter">{f.name}</span>
                          <span className="font-mono text-white font-bold">{f.value}</span>
                        </div>
                        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                          {typeof f.value === 'number' ? (
                            <div className="h-full transition-all duration-1000"
                                 style={{ width: `${(Number(f.value) / 10) * 100}%`, backgroundColor: `rgb(var(--threat-color))` }}></div>
                          ) : (
                            <div className="h-full bg-blue-500/40 w-full animate-pulse"></div>
                          )}
                        </div>
                        <p className="mt-3 text-[11px] text-slate-500 leading-normal italic opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          {f.significance}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="glass rounded-2xl border border-white/10 p-8">
                 <div className="flex justify-between items-center mb-6">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Data Compression Profiling</h3>
                  <Tooltip label="Entropy" text="A measure of randomness in file data. High entropy (7.0+) often indicates encrypted payloads or packed code.">
                    <span className="text-[9px] text-slate-500 font-black border border-white/10 px-2 py-0.5 rounded-md hover:bg-white/5 transition-colors">? INFO</span>
                  </Tooltip>
                </div>
                <EntropyVisualizer score={Number(data.staticFeatures.find(f => f.name.toLowerCase().includes('entropy'))?.value || 5)} />
              </div>
            </div>

            <div className="glass rounded-2xl border border-white/10 p-8 space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4">Pre-Isolation Strategy</h3>
              {data.mitigationSuggestions.map((s, i) => (
                <div key={i} className="flex gap-5 items-start p-5 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-all hover:translate-x-1 duration-300">
                  <div className="w-8 h-8 rounded-lg border flex items-center justify-center text-xs font-black shrink-0"
                       style={{ color: `rgb(var(--threat-color))`, borderColor: `rgba(var(--threat-color), 0.4)` }}>
                    {i + 1}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed font-medium">{s}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'behavior' && (
          <div className="grid grid-cols-1 gap-4 animate-in fade-in slide-in-from-bottom-2">
            {data.behaviors.map((b, i) => (
              <div key={i} className="p-6 glass rounded-2xl border border-white/10 flex items-start gap-6 hover:border-white/20 transition-all hover:bg-white/[0.02]">
                <div className={`p-4 rounded-xl ${
                  b.threatLevel === 'Critical' ? 'bg-red-500/10 text-red-500' :
                  b.threatLevel === 'High' ? 'bg-orange-500/10 text-orange-500' :
                  'bg-yellow-500/10 text-yellow-500'
                }`}>
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-4 mb-2">
                    <span className="text-lg font-black text-white">{b.category}</span>
                    <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-md tracking-[0.15em] ${
                      b.threatLevel === 'Critical' ? 'bg-red-500 text-black' : 'bg-black/50 border border-white/10 text-slate-400'
                    }`}>
                      LVL: {b.threatLevel}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 leading-relaxed font-light">{b.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'hex' && (
          <div className="animate-in fade-in slide-in-from-bottom-2">
            <HexViewer strings={data.mitreMappings.map(m => m.technique.split(' ')[0])} />
          </div>
        )}

        {activeTab === 'mitre' && (
          <div className="animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between mb-8 px-4">
              <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-500">Interactive TTP Matrix</h3>
              <Tooltip label="MITRE ATT&CK" text="A globally-accessible knowledge base of adversary tactics and techniques based on real-world observations.">
                <span className="text-[9px] text-slate-500 font-black border border-white/10 px-2 py-0.5 rounded-md hover:bg-white/5 transition-colors">? INFO</span>
              </Tooltip>
            </div>
            <MitreMatrix mappings={data.mitreMappings} />
          </div>
        )}

        {activeTab === 'killchain' && (
          <div className="max-w-3xl mx-auto py-8 animate-in fade-in slide-in-from-bottom-2">
            <div className="relative space-y-10">
              <div className="absolute left-[24px] top-6 bottom-6 w-0.5 bg-white/5"></div>
              {data.killChain.map((step, i) => (
                <div key={i} className="relative flex gap-10 group">
                  <div className="z-10 w-12 h-12 rounded-full bg-black border-2 border-white/10 flex items-center justify-center shrink-0 group-hover:border-white/40 transition-all duration-500"
                       style={{ borderColor: i === 0 ? `rgb(var(--threat-color))` : undefined, boxShadow: i === 0 ? `0 0 20px rgba(var(--threat-color), 0.3)` : undefined }}>
                    <div className="w-2 h-2 rounded-full" 
                         style={{ backgroundColor: i === 0 ? `rgb(var(--threat-color))` : 'white', opacity: 0.3 + (i / data.killChain.length) * 0.7 }}></div>
                  </div>
                  <div className="flex-1 glass p-8 rounded-3xl border border-white/5 hover:border-white/10 transition-all group-hover:translate-x-2 duration-500">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">{step.stage}</span>
                      <span className="text-[9px] font-black px-3 py-1 bg-white/5 rounded-lg text-slate-400 border border-white/5">NODE_{i + 1}</span>
                    </div>
                    <h4 className="text-xl font-black text-white mb-3 leading-tight">{step.action}</h4>
                    <div className="flex items-start gap-3">
                      <span className="text-slate-600 font-black uppercase text-[10px] mt-1 tracking-tighter shrink-0">Objective:</span>
                      <p className="text-[13px] text-slate-400 italic leading-relaxed">
                        {step.objective}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'detection' && (
          <div className="animate-in fade-in slide-in-from-bottom-2 space-y-8">
            <div className="glass rounded-2xl border border-white/10 p-8 overflow-hidden">
               <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-500">Heuristic Signature (YARA)</h3>
                   <Tooltip label="YARA" text="A tool aimed at helping malware researchers to identify and classify malware samples based on textual or binary patterns.">
                    <span className="text-[9px] text-slate-500 font-black border border-white/10 px-2 py-0.5 rounded-md hover:bg-white/5 transition-colors">? INFO</span>
                  </Tooltip>
                </div>
                <span className="text-[9px] px-3 py-1 bg-green-500/10 text-green-500 border border-green-500/20 rounded-lg uppercase font-black">Ready for SIEM</span>
              </div>
              <div className="relative group">
                <pre className="p-8 bg-black/60 rounded-2xl font-mono text-[13px] text-green-400/90 overflow-x-auto leading-loose border border-white/5 scrollbar-hide">
                  {data.yaraRule}
                </pre>
                <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                   <button onClick={() => navigator.clipboard.writeText(data.yaraRule)} className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-slate-400 transition-all">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                   </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-2">
            <AnalystChat context={data} />
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisDashboard;
