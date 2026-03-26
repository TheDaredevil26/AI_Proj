import React, { useState, useEffect, useRef } from 'react';

const AlphaBetaVisualizer = () => {
  const [grid, setGrid] = useState(Array(9).fill(null));
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [logs, setLogs] = useState([]);
  const [nodesExplored, setNodesExplored] = useState(0);
  const logEndRef = useRef(null);

    const resetGame =()=>{
    setGrid(Array(9).fill(null));
    setIsAiThinking(false);
    setLogs([]);
    setNodesExplored(0);
    }
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const addLog = (msg) => {
    setLogs(prev => [...prev.slice(-15), msg]); 
  };

  const checkWinner = (squares) => {
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (let [a, b, c] of lines) {
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) return squares[a];
    }
    return squares.includes(null) ? null : "Tie";
  };

  const minimax = (tempGrid, depth, isMax, alpha, beta) => {
    setNodesExplored(prev => prev + 1);
    const winner = checkWinner(tempGrid);
    if (winner === "X") return 10 - depth;
    if (winner === "O") return depth - 10;
    if (winner === "Tie") return 0;

    if (isMax) {
      let best = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (!tempGrid[i]) {
          tempGrid[i] = "X";
          let score = minimax(tempGrid, depth + 1, false, alpha, beta);
          tempGrid[i] = null;
          best = Math.max(best, score);
          alpha = Math.max(alpha, best);
          if (beta <= alpha) {
            addLog(`⚡ PRUNED at depth ${depth}: α(${alpha}) ≥ β(${beta})`);
            break; 
          }
        }
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < 9; i++) {
        if (!tempGrid[i]) {
          tempGrid[i] = "O";
          let score = minimax(tempGrid, depth + 1, true, alpha, beta);
          tempGrid[i] = null;
          best = Math.min(best, score);
          beta = Math.min(beta, best);
          if (beta <= alpha) {
            addLog(`⚡ PRUNED at depth ${depth}: α(${alpha}) ≥ β(${beta})`);
            break;
          }
        }
      }
      return best;
    }
  };

  const triggerAiMove = (currentGrid) => {
    setIsAiThinking(true);
    setNodesExplored(0);
    setLogs(["Starting Alpha-Beta Search..."]);
    
    setTimeout(() => {
      let bestScore = -Infinity;
      let move = -1;
      let tempGrid = [...currentGrid];

      for (let i = 0; i < 9; i++) {
        if (!tempGrid[i]) {
          tempGrid[i] = "X";
          let score = minimax(tempGrid, 0, false, -Infinity, Infinity);
          tempGrid[i] = null;
          if (score > bestScore) {
            bestScore = score;
            move = i;
          }
        }
      }

      if (move !== -1) {
        const newGrid = [...currentGrid];
        newGrid[move] = "X";
        setGrid(newGrid);
      }
      setIsAiThinking(false);
      addLog("✅ Optimal move selected.");
    }, 500);
  };

  const handlePlayerClick = (i) => {
    if (grid[i] || isAiThinking || checkWinner(grid)) return;
    const newGrid = [...grid];
    newGrid[i] = "O";
    setGrid(newGrid);
    if (!checkWinner(newGrid)) triggerAiMove(newGrid);
  };

  return (
    <div style={{ display: 'flex', gap: '20px', padding: '40px', background: '#0a0a0a', color: '#fff', minHeight: '100vh', fontFamily: 'monospace' }}>
      
      <div style={{ flex: 1, textAlign: 'center' }}>
        <h1 style={{ color: '#00f2fe' }}>ALPHA-BETA ENGINE</h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 100px)', gap: '10px', justifyContent: 'center', margin: '30px 0' }}>
          <>
            {grid.map((val, i) => (
              <div key={i} onClick={() => handlePlayerClick(i)} style={{
                width: '100px', height: '100px', background: '#1a1a1a', border: '1px solid #00f2fe',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', cursor: 'pointer'
              }}>{val}</div>
            ))}
            <div key="reset" onClick={resetGame} style={{
              gridColumn: 'span 3', marginTop: '20px', padding: '10px', background: '#ff4d4d', color: '#fff',
              border: 'none', cursor: 'pointer', fontSize: '1rem'
            }}>Reset Game</div>
          </>
        </div>
        <p>Nodes Explored: <span style={{ color: '#ff00ff' }}>{nodesExplored}</span></p>
      </div>

      <div style={{ width: '400px', background: '#111', padding: '15px', borderLeft: '2px solid #333', overflowY: 'auto', height: '80vh' }}>
        <h3 style={{ borderBottom: '1px solid #333', paddingBottom: '10px' }}>ENGINE_LOGS</h3>
        {logs.map((log, i) => <div key={i} style={{ marginBottom: '5px', fontSize: '0.85rem', color: log.includes('PRUNED') ? '#ff4d4d' : '#00ff00' }}>{`> ${log}`}</div>)}
        <div ref={logEndRef} />
      </div>
    </div>
  );
};

export default AlphaBetaVisualizer;