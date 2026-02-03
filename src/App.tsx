import { useState } from 'react';
import './App.css';
import { runDebate } from './api';

interface AgentMsg {
  agent_name: string;
  content: string;
}

interface FrameworkResult {
  framework: string;
  conversation: AgentMsg[];
}

interface Score {
  reasoning_quality: number;
  factual_accuracy: number;
  structure: number;
  tool_usage: number;
  consistency: number;
  latency: number;
  total: number;
}

interface Verdict {
  winner: string;
  explanation: string;
  scores: Record<string, Score>;
  results: Record<string, FrameworkResult>;
}

function App() {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Verdict | null>(null);
  const [expandedFramework, setExpandedFramework] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!topic) return;
    setLoading(true);
    setData(null);
    setExpandedFramework(null);
    try {
      const result = await runDebate({
        topic,
        frameworks: ["langgraph", "autogen", "semantic_kernel"]
      });
      setData(result);
    } catch (e) {
      console.error(e);
      alert("Failed to run debate. Check console.");
    } finally {
      setLoading(false);
    }
  };

  const ScoreBar = ({ label, value }: { label: string; value: number }) => (
    <div style={{ marginBottom: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
        <span>{label}</span>
        <span>{value.toFixed(1)}</span>
      </div>
      <div style={{ background: '#333', borderRadius: '4px', height: '6px' }}>
        <div style={{
          width: `${value * 10}%`,
          background: 'linear-gradient(to right, #8b5cf6, #3b82f6)',
          height: '100%',
          borderRadius: '4px'
        }} />
      </div>
    </div>
  );

  return (
    <>
      <h1>ARENA</h1>
      <p style={{ color: '#888', marginBottom: '2rem' }}>Multi-Framework Agent Debate Platform</p>

      <div className="input-container">
        <input
          type="text"
          placeholder="Enter a debate topic (e.g. Is AI sentience possible?)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button onClick={handleSearch} disabled={loading}>
          {loading ? 'Running...' : 'Start Debate'}
        </button>
      </div>

      {loading && (
        <div style={{ margin: '4rem' }}>
          <div className="loader"></div>
          <p>Running debate across 3 AI frameworks...</p>
        </div>
      )}

      {data && (
        <>
          {/* Winner Banner */}
          <div className="verdict-banner">
            <div style={{ fontSize: '0.9rem', opacity: 0.7 }}>🏆 WINNER</div>
            <h2 style={{ fontSize: '2.5em', margin: '0.5rem 0', color: '#10b981' }}>{data.winner}</h2>
            <p style={{ maxWidth: '600px', margin: '0 auto', opacity: 0.9 }}>{data.explanation}</p>
          </div>

          {/* Score Cards */}
          <div className="grid-container" style={{ marginTop: '2rem' }}>
            {Object.entries(data.scores).map(([fw, score]) => {
              const isWinner = fw === data.winner;
              const isExpanded = expandedFramework === fw;
              const result = data.results[fw.toLowerCase().replace(' ', '_')] ||
                data.results[fw] ||
                Object.values(data.results).find(r => r.framework === fw);

              return (
                <div
                  key={fw}
                  className="card"
                  style={{
                    border: isWinner ? '2px solid #10b981' : '1px solid #333',
                    cursor: 'pointer'
                  }}
                  onClick={() => setExpandedFramework(isExpanded ? null : fw)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0 }}>{fw} {isWinner && '🏆'}</h3>
                    <div style={{ fontSize: '2em', fontWeight: 'bold', color: '#10b981' }}>
                      {score.total.toFixed(1)}
                    </div>
                  </div>

                  <div style={{ marginTop: '1rem' }}>
                    <ScoreBar label="Reasoning" value={score.reasoning_quality} />
                    <ScoreBar label="Accuracy" value={score.factual_accuracy} />
                    <ScoreBar label="Structure" value={score.structure} />
                    <ScoreBar label="Consistency" value={score.consistency} />
                  </div>

                  {isExpanded && result && (
                    <div style={{ marginTop: '1rem', borderTop: '1px solid #333', paddingTop: '1rem' }}>
                      <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
                        {result.conversation.map((msg, idx) => (
                          <div key={idx} style={{ marginBottom: '0.75rem' }}>
                            <strong style={{ color: '#8b5cf6' }}>{msg.agent_name}</strong>
                            <p style={{ margin: '0.25rem 0 0 0', whiteSpace: 'pre-wrap' }}>{msg.content}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8rem', opacity: 0.5 }}>
                    {isExpanded ? '▲ Click to collapse' : '▼ Click to expand'}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

export default App;
