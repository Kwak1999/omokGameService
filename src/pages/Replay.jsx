import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getGameById, formatGameDate } from '../utils/gameHistory';
import { getGuestId } from '../utils/guestAuth';
import { BOARD_SIZE, CELL_GAP, BOARD_LENGTH, STAR_POSITIONS, PLAYER } from '../utils/constants';

const Replay = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const [game, setGame] = useState(null);
  const [currentMoveIndex, setCurrentMoveIndex] = useState(0);
  const [replayBoard, setReplayBoard] = useState(
    Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(PLAYER.EMPTY))
  );
  const [loading, setLoading] = useState(true);
  const [boardPadding, setBoardPadding] = React.useState(12);

  useEffect(() => {
    const loadGame = async () => {
      const guestId = getGuestId();
      if (!guestId) {
        navigate('/history');
        return;
      }

      try {
        const gameData = await getGameById(guestId, gameId);
        if (!gameData) {
          alert('경기 기록을 찾을 수 없습니다.');
          navigate('/history');
          return;
        }

        setGame(gameData);
      } catch (error) {
        console.error('경기 기록 로드 오류:', error);
        alert('경기 기록을 불러오는데 실패했습니다.');
        navigate('/history');
      } finally {
        setLoading(false);
      }
    };

    loadGame();
  }, [gameId, navigate]);

  useEffect(() => {
    if (!game || !game.moves) return;

    const newBoard = Array(BOARD_SIZE).fill(null).map(() => 
      Array(BOARD_SIZE).fill(PLAYER.EMPTY)
    );

    for (let i = 0; i < currentMoveIndex && i < game.moves.length; i++) {
      const move = game.moves[i];
      newBoard[move.row][move.col] = move.player;
    }

    setReplayBoard(newBoard);
  }, [currentMoveIndex, game]);

  const handlePrevious = () => {
    if (currentMoveIndex > 0) setCurrentMoveIndex(currentMoveIndex - 1);
  };

  const handleNext = () => {
    if (game && currentMoveIndex < game.moves.length) setCurrentMoveIndex(currentMoveIndex + 1);
  };

  const handleGoToStart = () => setCurrentMoveIndex(0);

  const handleGoToEnd = () => {
    if (game) setCurrentMoveIndex(game.moves.length);
  };

  const [boardScale, setBoardScale] = React.useState(1);
  const [isMobile, setIsMobile] = React.useState(false);
  
  React.useEffect(() => {
    const calculateScale = () => {
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const isMobileView = viewportWidth < 640;
      setIsMobile(isMobileView);
      setBoardPadding(isMobileView ? 8 : 12);
      
      if (!isMobileView) {
        setBoardScale(1);
        return;
      }
      
      const horizontalPadding = Math.max(viewportWidth * 0.05, 8);
      const verticalPadding = Math.max(viewportHeight * 0.35, 250);
      
      const availableWidth = Math.max(viewportWidth - horizontalPadding * 2, 120);
      const availableHeight = Math.max(viewportHeight - verticalPadding, 300);
      
      const boardWithPadding = BOARD_LENGTH + 24;
      
      const scaleByWidth = availableWidth / boardWithPadding;
      const scaleByHeight = availableHeight / boardWithPadding;
      
      const scale = Math.min(scaleByWidth, scaleByHeight, 1);
      setBoardScale(Math.max(scale, 0.35));
    };
    
    calculateScale();
    window.addEventListener('resize', calculateScale);
    window.addEventListener('orientationchange', calculateScale);
    return () => {
      window.removeEventListener('resize', calculateScale);
      window.removeEventListener('orientationchange', calculateScale);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-neutral-900 pt-20 sm:pt-24 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-neutral-300 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!game) return null;

  const currentMove = game.moves[currentMoveIndex - 1] || null;
  const isAtStart = currentMoveIndex === 0;
  const isAtEnd = currentMoveIndex === game.moves.length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-neutral-900 dark:to-neutral-800 pt-20 sm:pt-24">
      <div className="max-w-6xl mx-auto p-3 sm:p-4 md:p-6 lg:p-8 animate-fade-in">
        {/* 헤더 */}
        <div className="card p-3 sm:p-4 mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-neutral-800 dark:text-gray-100 mb-1">
                경기 복기
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-gray-400">
                <span>{formatGameDate(game.timestamp)}</span>
                <span className="w-1 h-1 rounded-full bg-neutral-300 dark:bg-neutral-600"></span>
                <span>총 {game.moves.length}수</span>
                {game.winner && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-neutral-300 dark:bg-neutral-600"></span>
                    <span className="font-medium">{game.winner === 'black' ? '⚫ 흑 승' : '⚪ 백 승'}</span>
                  </>
                )}
              </div>
            </div>
            <button onClick={() => navigate('/history')} className="btn-secondary text-xs w-full sm:w-auto">
              목록으로
            </button>
          </div>
        </div>

        {/* 보드 */}
        <div className="flex flex-col items-center gap-4 sm:gap-6">
          <div className="text-center">
            <div className="text-sm sm:text-base font-semibold text-neutral-700 dark:text-gray-300 mb-1">
              {isAtStart ? '시작 전' : `제 ${currentMoveIndex}수`}
              {currentMove && ` — ${currentMove.player === 'black' ? '⚫ 흑돌' : '⚪ 백돌'}`}
            </div>
            {isAtEnd && game.winner && (
              <div className="text-lg sm:text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {game.winner === 'black' ? '⚫ 흑돌' : '⚪ 백돌'} 승리
              </div>
            )}
          </div>

          {(() => {
            const borderPx = isMobile ? 2 : 4;
            const scale = isMobile ? Math.min(boardScale, 1) : 1;
            const outerSize = BOARD_LENGTH + boardPadding * 2 + borderPx * 2;

            return (
              <div className="flex-shrink-0" style={{ width: outerSize, height: outerSize }}>
                <div
                  className="rounded-xl shadow-lg inline-block relative z-0"
                  style={{
                    borderStyle: "solid",
                    borderWidth: borderPx,
                    borderColor: '#b45309',
                    padding: boardPadding,
                    width: outerSize,
                    height: outerSize,
                    transform: `scale(${scale})`,
                    transformOrigin: "top center",
                    background: 'linear-gradient(145deg, #f5deb3, #deb887)',
                  }}
                >
                  <div className="relative" style={{ width: BOARD_LENGTH, height: BOARD_LENGTH }}>
                    {Array.from({ length: BOARD_SIZE }).map((_, i) => {
                      const pos = (i / (BOARD_SIZE - 1)) * 100;
                      return (
                        <div key={`v-${i}`} className="absolute" style={{ left: `${pos}%`, top: 0, width: 1, height: "100%", transform: "translateX(-0.5px)", backgroundColor: '#92400e' }} />
                      );
                    })}
                    {Array.from({ length: BOARD_SIZE }).map((_, i) => {
                      const pos = (i / (BOARD_SIZE - 1)) * 100;
                      return (
                        <div key={`h-${i}`} className="absolute" style={{ left: 0, top: `${pos}%`, width: "100%", height: 1, transform: "translateY(-0.5px)", backgroundColor: '#92400e' }} />
                      );
                    })}
                    {STAR_POSITIONS.map(({ row, col }, idx) => {
                      const x = (col / (BOARD_SIZE - 1)) * 100;
                      const y = (row / (BOARD_SIZE - 1)) * 100;
                      return (
                        <span key={idx} className="absolute rounded-full" style={{ width: 8, height: 8, left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)", pointerEvents: "none", backgroundColor: '#92400e' }} />
                      );
                    })}
                    {Array.from({ length: BOARD_SIZE }).map((_, row) =>
                      Array.from({ length: BOARD_SIZE }).map((_, col) => (
                        <ReplayCell
                          key={`cell-${row}-${col}`}
                          row={row}
                          col={col}
                          value={replayBoard[row][col]}
                          moveNumber={game.moves.findIndex(m => m.row === row && m.col === col) + 1}
                          isCurrentMove={currentMoveIndex > 0 && game.moves[currentMoveIndex - 1]?.row === row && game.moves[currentMoveIndex - 1]?.col === col}
                        />
                      ))
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 컨트롤 */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 w-full px-2 mt-2">
            <button onClick={handleGoToStart} disabled={isAtStart} className={`btn text-xs px-3 py-2 ${isAtStart ? 'bg-neutral-200 text-neutral-400 dark:bg-neutral-700 dark:text-neutral-500' : 'btn-secondary'}`}>
              처음
            </button>
            <button onClick={handlePrevious} disabled={isAtStart} className={`btn text-lg px-4 py-1.5 ${isAtStart ? 'bg-neutral-200 text-neutral-400 dark:bg-neutral-700 dark:text-neutral-500' : 'btn-primary'}`}>
              ‹
            </button>
            <div className="px-4 py-2 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-xs sm:text-sm font-mono font-medium text-neutral-700 dark:text-gray-300 min-w-[80px] text-center">
              {currentMoveIndex} / {game.moves.length}
            </div>
            <button onClick={handleNext} disabled={isAtEnd} className={`btn text-lg px-4 py-1.5 ${isAtEnd ? 'bg-neutral-200 text-neutral-400 dark:bg-neutral-700 dark:text-neutral-500' : 'btn-primary'}`}>
              ›
            </button>
            <button onClick={handleGoToEnd} disabled={isAtEnd} className={`btn text-xs px-3 py-2 ${isAtEnd ? 'bg-neutral-200 text-neutral-400 dark:bg-neutral-700 dark:text-neutral-500' : 'btn-secondary'}`}>
              끝
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ReplayCell = ({ row, col, value, moveNumber, isCurrentMove }) => {
  const isEmpty = value === null;

  return (
    <>
      <div
        className="absolute z-10 rounded-full"
        style={{ left: col * CELL_GAP - 10, top: row * CELL_GAP - 10, width: 20, height: 20 }}
      />
      {!isEmpty && (
        <>
          <div
            className={`absolute z-20 rounded-full ${isCurrentMove ? 'ring-2 ring-blue-400 ring-offset-1' : ''}`}
            style={{
              left: col * CELL_GAP - 12,
              top: row * CELL_GAP - 12,
              width: 24,
              height: 24,
              background: value === 'black'
                ? 'radial-gradient(circle at 35% 35%, #555, #000)'
                : 'radial-gradient(circle at 35% 35%, #fff, #d1d5db)',
              boxShadow: '1px 2px 4px rgba(0,0,0,0.3)',
            }}
          />
          {moveNumber > 0 && (
            <div
              className={`absolute z-30 text-[10px] font-bold ${value === 'black' ? 'text-white' : 'text-neutral-700'}`}
              style={{ left: col * CELL_GAP - 6, top: row * CELL_GAP - 8, width: 12, height: 12, lineHeight: '12px', textAlign: 'center' }}
            >
              {moveNumber}
            </div>
          )}
        </>
      )}
    </>
  );
};

export default Replay;
