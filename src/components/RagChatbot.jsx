import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  ChevronDown,
  ChevronUp,
  Cpu,
  GitFork,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import {
  buildLlmMessages,
  fetchRagManifest,
  formatExtractiveAnswer,
  retrieveGraphContext,
} from '../utils/graphRag';
import {
  checkWebGpuSupport,
  isWebLlmReady,
  streamWebLlmAnswer,
  WEBGPU_MODEL_ID,
} from '../utils/webLlmClient';

const STARTER_PROMPTS = [
  'What AI technologies did you use in Resume Tailor AI?',
  'How does NegaMax compare to NeuralNet in your AI vs. ML chess bot?',
  'How do lifelines and routes work in your KBC Quiz App?',
  'What did you build in Upskill_Vision and YouTube Query Automation?',
];

export default function RagChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [scope, setScope] = useState('all');
  const [mode, setMode] = useState('webgpu'); // 'webgpu' | 'fallback'
  const [webGpuInfo, setWebGpuInfo] = useState({ checked: false, supported: true, reason: '' });
  const [modelProgress, setModelProgress] = useState(null);
  const [modelReady, setModelReady] = useState(false);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState([]);
  const [expandedTraces, setExpandedTraces] = useState({});
  const messagesEndRef = useRef(null);
  const requestIdRef = useRef(0);
  const pendingRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);

    fetchRagManifest()
      .then((list) => setProjects(list))
      .catch(() => {});

    if (!webGpuInfo.checked) {
      checkWebGpuSupport().then((info) => {
        setWebGpuInfo({ checked: true, ...info });
        if (!info.supported) {
          setMode('fallback');
        }
      });
    }

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, webGpuInfo.checked]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const toggleTrace = (msgId) => {
    setExpandedTraces((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const switchToFallbackNow = () => {
    setMode('fallback');
    setModelProgress(null);
    if (isGenerating && pendingRef.current) {
      requestIdRef.current += 1;
      const { assistantId, query, retrieval } = pendingRef.current;
      pendingRef.current = null;
      const fallbackAnswer = retrieval
        ? formatExtractiveAnswer(query, retrieval)
        : 'Switched to Instant Graph Fallback. Please re-send your question.';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: fallbackAnswer,
                modeUsed: 'fallback',
                retrieval,
                fallbackNotice: 'Switched to Instant Graph Fallback while WebGPU was loading.',
              }
            : m
        )
      );
      setIsGenerating(false);
    }
  };

  const handleToggleMode = () => {
    if (mode === 'webgpu') {
      switchToFallbackNow();
    } else if (webGpuInfo.supported) {
      setMode('webgpu');
    }
  };

  const sendQuery = async (rawQuery) => {
    const query = rawQuery.trim();
    if (!query || isGenerating) return;

    const reqId = ++requestIdRef.current;
    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: query };
    const assistantId = `a-${Date.now() + 1}`;
    const placeholder = {
      id: assistantId,
      role: 'assistant',
      content: 'Searching GraphRAG nodes and code chunks...',
      modeUsed: mode,
      retrieval: null,
      fallbackNotice: '',
    };

    const historySnapshot = [...messages, userMsg];
    pendingRef.current = { assistantId, query, retrieval: null };
    setMessages([...historySnapshot, placeholder]);
    setInput('');
    setIsGenerating(true);

    try {
      const retrieval = await retrieveGraphContext(query, scope, 5);
      if (requestIdRef.current !== reqId) return;
      pendingRef.current = { assistantId, query, retrieval };

      if (mode === 'fallback' || !webGpuInfo.supported) {
        const answer = formatExtractiveAnswer(query, retrieval);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: answer,
                  modeUsed: 'fallback',
                  retrieval,
                  fallbackNotice: !webGpuInfo.supported ? webGpuInfo.reason : '',
                }
              : m
          )
        );
        return;
      }

      // Default WebGPU LLM generation with automatic graceful fallback
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: isWebLlmReady()
                  ? 'Generating response with WebGPU Qwen2.5...'
                  : 'Initializing WebGPU Qwen2.5-0.5B locally in browser...',
                retrieval,
              }
            : m
        )
      );

      try {
        const llmMessages = buildLlmMessages(query, retrieval, messages);
        const generated = await streamWebLlmAnswer(llmMessages, {
          onProgress: (report) => {
            if (requestIdRef.current !== reqId) return;
            setModelProgress({
              progress: Math.round((report.progress || 0) * 100),
              text: report.text || 'Loading model weights...',
            });
            if (report.progress >= 1) {
              setModelReady(true);
            }
          },
          onToken: (partial) => {
            if (requestIdRef.current !== reqId) return;
            setModelReady(true);
            setModelProgress(null);
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, content: partial, modeUsed: 'webgpu', retrieval }
                  : m
              )
            );
          },
        });

        if (requestIdRef.current !== reqId) return;
        setModelReady(true);
        setModelProgress(null);
        if (!generated) {
          throw new Error('Empty WebGPU response');
        }
      } catch (webGpuErr) {
        if (requestIdRef.current !== reqId) return;
        const fallbackAnswer = formatExtractiveAnswer(query, retrieval);
        setModelProgress(null);
        setMode('fallback');
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: fallbackAnswer,
                  modeUsed: 'fallback',
                  retrieval,
                  fallbackNotice: `WebGPU unavailable (${webGpuErr?.message || 'runtime error'}). Switched to Instant Graph Fallback.`,
                }
              : m
          )
        );
      }
    } catch (err) {
      if (requestIdRef.current !== reqId) return;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: `Unable to load GraphRAG data: ${err?.message || 'Unknown error'}`,
                modeUsed: 'fallback',
              }
            : m
        )
      );
    } finally {
      if (requestIdRef.current === reqId) {
        pendingRef.current = null;
        setIsGenerating(false);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuery(input);
  };

  return (
    <div className="rag-widget-root">
      {!isOpen && (
        <button
          type="button"
          className="rag-fab"
          onClick={() => setIsOpen(true)}
          aria-label="Open Chat with Sagnik"
        >
          <MessageSquare size={18} />
          <span>Chat with Sagnik</span>
          <span className="rag-fab-badge">GraphRAG</span>
        </button>
      )}

      {isOpen && (
        <section
          className="rag-drawer"
          aria-label="Chat with Sagnik (GraphRAG)"
        >
          <header className="rag-header">
            <div className="rag-header-title">
              <span className="rag-header-icon">
                <Bot size={17} />
              </span>
              <div>
                <h3>Chat with Sagnik</h3>
                <p>
                  {mode === 'webgpu'
                    ? `On my behalf · WebGPU (${WEBGPU_MODEL_ID.split('-q')[0]})`
                    : 'On my behalf · Instant Graph Fallback'}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
            >
              <X size={16} />
            </button>
          </header>

          <div className="rag-controls">
            <label className="rag-scope-wrap">
              <span className="rag-control-label">Scope</span>
              <select
                className="rag-select"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                aria-label="Select project GraphRAG scope"
              >
                <option value="all">All Indexed Repos ({projects.length || 5})</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} ({p.chunks} chunks)
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className={`rag-mode-btn ${mode === 'webgpu' ? 'webgpu' : 'fallback'}`}
              onClick={handleToggleMode}
              disabled={!webGpuInfo.supported && mode === 'fallback'}
              title={
                webGpuInfo.supported
                  ? 'Switch between WebGPU Local LLM and Instant Graph Fallback'
                  : webGpuInfo.reason
              }
            >
              {mode === 'webgpu' ? <Cpu size={14} /> : <Zap size={14} />}
              <span>{mode === 'webgpu' ? 'WebGPU LLM' : 'Graph Fallback'}</span>
            </button>
          </div>

          {webGpuInfo.checked && !webGpuInfo.supported && (
            <div className="rag-banner info">
              <span>{webGpuInfo.reason}</span>
            </div>
          )}

          {mode === 'webgpu' && webGpuInfo.supported && !modelReady && !modelProgress && (
            <div className="rag-banner">
              <span>
                First query loads <strong>Qwen2.5-0.5B</strong> (~400 MB) in browser cache via WebGPU.
              </span>
              <button
                type="button"
                className="rag-inline-link"
                onClick={switchToFallbackNow}
              >
                Use instant fallback
              </button>
            </div>
          )}

          {modelProgress && (
            <div className="rag-progress-wrap">
              <div className="rag-progress-meta">
                <span>Loading WebGPU model ({modelProgress.progress}%)</span>
                <button
                  type="button"
                  className="rag-inline-link"
                  onClick={switchToFallbackNow}
                >
                  Use fallback
                </button>
              </div>
              <div className="rag-progress-bar">
                <div
                  className="rag-progress-fill"
                  style={{ width: `${modelProgress.progress}%` }}
                />
              </div>
              <div className="rag-progress-text">{modelProgress.text}</div>
            </div>
          )}

          <div className="rag-messages">
            {messages.length === 0 ? (
              <div className="rag-empty">
                <div className="rag-empty-title">
                  <Sparkles size={15} />
                  <span>Hey! Ask me directly about my work</span>
                </div>
                <p className="rag-empty-sub">
                  I&apos;ll reply on my behalf using code chunks and 1-hop GraphRAG edges across my 5 indexed repositories — right in your browser.
                </p>
                <div className="rag-starters">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      className="rag-starter-chip"
                      onClick={() => sendQuery(prompt)}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const traceOpen = Boolean(expandedTraces[msg.id]);
                const hasTrace =
                  msg.retrieval &&
                  (msg.retrieval.sources?.length > 0 || msg.retrieval.relations?.length > 0);
                return (
                  <div key={msg.id} className={`rag-msg ${msg.role}`}>
                    {msg.role === 'assistant' && (
                      <div className="rag-msg-meta">
                        <span className={`rag-engine-tag ${msg.modeUsed}`}>
                          {msg.modeUsed === 'webgpu' ? 'WebGPU · Qwen2.5' : 'GraphRAG Fallback'}
                        </span>
                      </div>
                    )}

                    {msg.fallbackNotice && (
                      <div className="rag-fallback-note">{msg.fallbackNotice}</div>
                    )}

                    <div className="rag-msg-body">{msg.content}</div>

                    {hasTrace && (
                      <div className="rag-trace">
                        <button
                          type="button"
                          className="rag-trace-toggle"
                          onClick={() => toggleTrace(msg.id)}
                          aria-expanded={traceOpen}
                        >
                          <GitFork size={12} />
                          <span>
                            Graph &amp; Sources ({msg.retrieval.sources.length} files,{' '}
                            {msg.retrieval.relations.length} edges)
                          </span>
                          {traceOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>

                        {traceOpen && (
                          <div className="rag-trace-panel">
                            {msg.retrieval.sources.length > 0 && (
                              <div className="rag-trace-section">
                                <div className="rag-trace-heading">Retrieved Files</div>
                                <div className="rag-source-pills">
                                  {msg.retrieval.sources.map((s) => (
                                    <span className="tech-pill" key={`${s.repo}/${s.file}`}>
                                      {s.repo}/{s.file}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {msg.retrieval.relations.length > 0 && (
                              <div className="rag-trace-section">
                                <div className="rag-trace-heading">Graph Edges</div>
                                <ul className="rag-edge-list">
                                  {msg.retrieval.relations.slice(0, 6).map((r, idx) => (
                                    <li key={idx}>
                                      <span className="font-mono">
                                        [{r.repo}] {r.source} —{r.relation}→ {r.target}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="rag-input-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="rag-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me about my projects, code, or stack..."
              disabled={isGenerating}
              aria-label="Ask Sagnik a question about his projects"
            />
            <button
              type="submit"
              className="rag-send-btn"
              disabled={isGenerating || !input.trim()}
              aria-label="Send query"
            >
              {isGenerating ? <Loader2 size={16} className="spin" /> : <Send size={16} />}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
