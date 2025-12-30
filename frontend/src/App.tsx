import { useState, useEffect, useCallback, useRef } from 'react';
import mermaid_render from 'mermaid';
import CodeMirror from '@uiw/react-codemirror';
import { vscodeDark } from '@uiw/codemirror-theme-vscode';
import { mermaid } from 'codemirror-lang-mermaid';
import { generateMermaid, getModels, repairMermaid } from './api';
import './index.css';
import {
  Code,
  Settings,
  AlertCircle,
  Sparkles,
  Play,
  Terminal,
  LayoutTemplate,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

import type { LogEntry } from './types';
import { SAMPLE_DIAGRAMS } from './constants';
import { Editor } from './components/Editor';
import { Preview } from './components/Preview';

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

function App() {
  // State
  const [semanticText, setSemanticText] = useState<string>('');
  const [mermaidCode, setMermaidCode] = useState<string>('graph TD\n    A[Start] --> B[Enter Description]\n    B --> C{Generate}\n    C -->|Yes| D[Diagram]');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isRepairing, setIsRepairing] = useState<boolean>(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [lastGeneratedText, setLastGeneratedText] = useState<string>('');

  const [models, setModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('llama3.1');

  const [mode, setMode] = useState<'semantic' | 'code'>('semantic');

  // Activity Log State
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const debouncedText = useDebounce(semanticText, 800);

  // UI State
  const [showSamples, setShowSamples] = useState(true);

  // Logging Helper
  const addLog = useCallback((message: string, type: 'info' | 'success' | 'error' = 'info') => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [...prev, {
      id: Date.now().toString() + Math.random().toString(),
      timestamp,
      message,
      type
    }]);
  }, []);

  // Scroll to bottom of logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Fetch models
  const hasFetchedModels = useRef(false);
  useEffect(() => {
    if (hasFetchedModels.current) return;
    hasFetchedModels.current = true;

    addLog("Fetching local models...", "info");
    getModels().then((fetchedModels) => {
      setModels(fetchedModels);
      if (fetchedModels.length > 0) {
        setSelectedModel(fetchedModels[0]);
        addLog(`Found ${fetchedModels.length} models. Selected: ${fetchedModels[0]}`, "success");
      } else {
        addLog("No models found. Please install a model using 'ollama pull'", "error");
      }
    }).catch(err => addLog(`Failed to fetch models: ${err.message}`, "error"));
  }, [addLog]);

  // Mermaid Init
  useEffect(() => {
    mermaid_render.initialize({
      startOnLoad: false,
      theme: 'dark',
      securityLevel: 'loose',
    });
  }, []);

  // Generation Logic
  const handleGenerate = useCallback(async (text: string) => {
    if (!text.trim() || mode === 'code') return;

    setIsGenerating(true);
    addLog(`Generating diagram with ${selectedModel}...`, "info");
    try {
      const code = await generateMermaid(text, selectedModel);
      setMermaidCode(code);
      setLastGeneratedText(text);
      addLog("Diagram generated successfully", "success");
    } catch (err: any) {
      addLog(err.message || 'Failed to generate diagram', "error");
    } finally {
      setIsGenerating(false);
    }
  }, [lastGeneratedText, selectedModel, mode, addLog]);

  useEffect(() => {
    if (debouncedText && mode === 'semantic') {
      handleGenerate(debouncedText);
    }
  }, [debouncedText, handleGenerate, mode]);

  // Repair Logic
  const handleRepair = async () => {
    if (!mermaidCode || !renderError) return;

    setIsRepairing(true);
    addLog("Attempting AI repair...", "info");
    try {
      const fixedCode = await repairMermaid(mermaidCode, renderError, selectedModel);
      setMermaidCode(fixedCode);
      setRenderError(null);
      addLog("Repair successful", "success");
    } catch (err: any) {
      addLog(`Repair failed: ${err.message}`, "error");
    } finally {
      setIsRepairing(false);
    }
  };

  const handleExportSvg = () => {
    const container = document.getElementById('mermaid-preview-container');
    const svgElement = container?.querySelector('svg');
    if (svgElement) {
      addLog("Exporting SVG...", "info");

      try {
        // Clone the SVG to modify it for export without affecting the display
        const clonedSvg = svgElement.cloneNode(true) as SVGSVGElement;

        // Get the viewBox to determine the correct bounds for the background
        // viewBox format: "min-x min-y width height"
        const viewBox = clonedSvg.getAttribute('viewBox');
        let x = 0, y = 0, width: string | number = '100%', height: string | number = '100%';

        if (viewBox) {
          const parts = viewBox.split(/\s+|,/).map(parseFloat);
          if (parts.length === 4) {
            x = parts[0];
            y = parts[1];
            width = parts[2];
            height = parts[3];
          }
        } else {
          // Fallback: try to get width/height attributes if viewBox is missing
          const attrWidth = clonedSvg.getAttribute('width');
          const attrHeight = clonedSvg.getAttribute('height');
          if (attrWidth) width = parseFloat(attrWidth) || '100%';
          if (attrHeight) height = parseFloat(attrHeight) || '100%';
        }

        // Create a background rectangle
        // We use the dark theme background color #0f172a to ensure contrast
        const background = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        background.setAttribute("x", String(x));
        background.setAttribute("y", String(y));
        background.setAttribute("width", String(width));
        background.setAttribute("height", String(height));
        background.setAttribute("fill", "#0f172a");

        // Ensure the background stays behind everything else
        // Some viewers might not respect z-index in SVG, order matters (painters model)
        if (clonedSvg.firstChild) {
          clonedSvg.insertBefore(background, clonedSvg.firstChild);
        } else {
          clonedSvg.appendChild(background);
        }

        // Explicitly set the SVG background style as a fallback
        clonedSvg.style.backgroundColor = '#0f172a';

        // Serialize the SVG
        const serializer = new XMLSerializer();
        const apiValue = serializer.serializeToString(clonedSvg);

        const blob = new Blob([apiValue], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'mermaid-diagram.svg';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        addLog("SVG exported with dark theme background (viewBox-aware)", "success");
      } catch (err: any) {
        addLog(`Export failed: ${err.message}`, "error");
      }
    }
  };

  const loadSample = (code: string, label: string) => {
    if (mermaidCode === code) return;
    setMermaidCode(code);
    setMode('code');
    addLog(`Loaded ${label} sample`, 'info');
  };

  // Resizing Logic
  const [editorWidth, setEditorWidth] = useState(450);
  const [isResizingPane, setIsResizingPane] = useState(false);

  const startResizing = useCallback(() => {
    setIsResizingPane(true);
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizingPane(false);
  }, []);

  const resize = useCallback((mouseMoveEvent: MouseEvent) => {
    if (isResizingPane) {
      const newWidth = mouseMoveEvent.clientX;
      if (newWidth > 300 && newWidth < window.innerWidth - 300) {
        setEditorWidth(newWidth);
      }
    }
  }, [isResizingPane]);

  useEffect(() => {
    window.addEventListener("mousemove", resize);
    window.addEventListener("mouseup", stopResizing);
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [resize, stopResizing]);

  return (
    <div className="app-container">
      {/* Header */}
      <header>
        <div className="logo-section">
          <Code size={20} className="text-blue-500" />
          <h1 className="logo-text">Mermaid Live</h1>
        </div>

        <div className="flex items-center gap-4" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            style={{ backgroundColor: '#0f172a', color: '#94a3b8', borderColor: '#334155', padding: '6px 10px', borderRadius: '6px', outline: 'none', border: '1px solid #334155', fontSize: '0.8rem' }}
          >
            {models.length === 0 && <option value="llama3.1">llama3.1 (default)</option>}
            {models.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <div className="status-indicator">
            {isGenerating ? (
              <span className="status-generating">● Generating...</span>
            ) : models.length > 0 ? (
              <span className="status-valid">● Local Model Ready</span>
            ) : (
              <span className="status-error">● System Offline</span>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Left Pane: Editor */}
        <div className="pane-editor" style={{ width: editorWidth, minWidth: 'unset' }}>
          {/* Tabs */}
          <div className="tabs-container">
            <button className={`tab-btn ${mode === 'semantic' ? 'active' : ''}`} onClick={() => setMode('semantic')}>
              <Code size={14} /> Semantic
            </button>
            <button className={`tab-btn ${mode === 'code' ? 'active' : ''}`} onClick={() => setMode('code')}>
              <Settings size={14} /> Code
            </button>

            <div style={{ flex: 1 }}></div>

            {/* Repair Button (Visible only on error) */}
            {renderError && (
              <button
                className="tab-btn"
                onClick={handleRepair}
                disabled={isRepairing}
                style={{ color: '#ef4444' }}
                title="Attempt AI Repair"
              >
                <Sparkles size={14} /> {isRepairing ? 'Repairing...' : 'Repair'}
              </button>
            )}

            <button
              onClick={() => handleGenerate(semanticText)}
              disabled={isGenerating || mode === 'code'}
              className="tab-btn"
              style={{
                color: mode === 'semantic' ? '#3b82f6' : '#64748b',
                opacity: mode === 'code' ? 0.5 : 1,
                cursor: mode === 'code' ? 'not-allowed' : 'pointer',
                gap: '0.5rem',
                paddingRight: '1rem'
              }}
            >
              <Play size={14} fill="currentColor" /> Generate
            </button>
          </div>

          {/* Editor Input */}
          <div className="editor-container" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {mode === 'semantic' ? (
              <Editor
                value={semanticText}
                onChange={setSemanticText}
                placeholder="Describe your diagram..."
              />
            ) : (
              <CodeMirror
                value={mermaidCode}
                height="100%"
                theme={vscodeDark}
                extensions={[mermaid()]}
                onChange={(value) => setMermaidCode(value)}
                className="custom-codemirror"
                basicSetup={{
                  lineNumbers: true,
                  highlightActiveLineGutter: true,
                  highlightSpecialChars: true,
                  history: true,
                  foldGutter: true,
                  drawSelection: true,
                  dropCursor: true,
                  allowMultipleSelections: true,
                  indentOnInput: true,
                  syntaxHighlighting: true,
                  bracketMatching: true,
                  closeBrackets: true,
                  autocompletion: true,
                  rectangularSelection: true,
                  crosshairCursor: true,
                  highlightActiveLine: true,
                  highlightSelectionMatches: true,
                  closeBracketsKeymap: true,
                  defaultKeymap: true,
                  searchKeymap: true,
                  historyKeymap: true,
                  foldKeymap: true,
                  completionKeymap: true,
                  lintKeymap: true,
                }}
              />
            )}
          </div>

          {/* Sample Diagrams Panel */}
          <div className="samples-panel" style={{ background: '#1e293b', borderTop: '1px solid #334155' }}>
            <div
              className="panel-header"
              onClick={() => setShowSamples(!showSamples)}
              style={{ cursor: 'pointer', justifyContent: 'space-between' }}
            >
              <div className="panel-title"><LayoutTemplate size={12} /> Sample Diagrams</div>
              {showSamples ? <ChevronDown size={14} color="#94a3b8" /> : <ChevronUp size={14} color="#94a3b8" />}
            </div>

            {showSamples && (
              <div className="samples-grid custom-scrollbar">
                {SAMPLE_DIAGRAMS.map(sample => (
                  <button
                    key={sample.label}
                    className="sample-btn"
                    onClick={() => loadSample(sample.code, sample.label)}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Panel: Activity & Errors */}
          <div className="bottom-panel">
            <div className="panel-header">
              <div className="panel-title"><Terminal size={12} /> Activity</div>
              {renderError && <div className="panel-title error"><AlertCircle size={12} /> Syntax Error</div>}
            </div>

            {renderError ? (
              <div className="error-console-content">
                <div className="error-message">{renderError}</div>
              </div>
            ) : (
              <div className="activity-log custom-scrollbar">
                {logs.length === 0 && <div className="log-entry empty">Ready</div>}
                {logs.map(log => (
                  <div key={log.id} className={`log-entry ${log.type}`}>
                    <span className="log-time">{log.timestamp}</span>
                    <span className="log-msg">{log.message}</span>
                  </div>
                ))}
                <div ref={logsEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Resizer Handle */}
        <div
          className="resizer-handle"
          onMouseDown={startResizing}
        ></div>

        {/* Right Pane: Preview */}
        <Preview
          code={mermaidCode}
          isGenerating={isGenerating}
          renderError={renderError}
          setRenderError={setRenderError}
          onExportSvg={handleExportSvg}
        />
      </main>

      {/* Footer */}
      <footer style={{
        height: '32px',
        background: '#1e293b',
        borderTop: '1px solid #334155',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1rem',
        fontSize: '0.75rem',
        color: '#64748b'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>© 2025 Mermaid Live</span>
        </div>
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'inherit', textDecoration: 'none' }}
        >
          <span>v1.0.0</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
