import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getGameHistory, formatGameDate, deleteGameById } from '../utils/gameHistory';
import { getGuestId } from '../utils/guestAuth';

const GameHistory = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHistory = async () => {
      const guestId = getGuestId();
      if (!guestId) {
        navigate('/');
        return;
      }

      try {
        const gameHistory = await getGameHistory(guestId);
        setHistory(gameHistory);
      } catch (error) {
        console.error('경기 기록 로드 오류:', error);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, [navigate]);

  const handleReplay = (gameId) => {
    navigate(`/replay/${gameId}`);
  };

  const handleDelete = async (gameId, e) => {
    e.stopPropagation();
    if (window.confirm('이 경기 기록을 삭제하시겠습니까?')) {
      const guestId = getGuestId();
      if (guestId) {
        try {
          await deleteGameById(guestId, gameId);
          setHistory(history.filter(game => game.id !== gameId));
        } catch (error) {
          console.error('경기 기록 삭제 오류:', error);
          alert('경기 기록 삭제에 실패했습니다.');
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-neutral-900 pt-20 sm:pt-24 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-neutral-300 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-neutral-900 dark:to-neutral-800 pt-20 sm:pt-24 p-4 sm:p-6 md:p-8">
      <div className="max-w-3xl mx-auto animate-fade-in">
        <div className="mt-20 card p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-neutral-800 dark:text-gray-100">
                경기 기록
              </h1>
              <p className="text-xs text-neutral-500 dark:text-gray-400 mt-0.5">
                {history.length}개의 기록
              </p>
            </div>
            <button onClick={() => navigate('/')} className="btn-secondary text-xs sm:text-sm w-full sm:w-auto">
              홈으로
            </button>
          </div>

          {history.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-neutral-100 dark:bg-neutral-700 mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">📋</span>
              </div>
              <p className="text-sm text-neutral-500 dark:text-gray-400 mb-4">
                저장된 경기 기록이 없습니다
              </p>
              <button onClick={() => navigate('/')} className="btn-primary">
                게임하러 가기
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {history.map((game) => (
                <div
                  key={game.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 rounded-xl bg-neutral-50 dark:bg-neutral-700/50 border border-transparent hover:border-neutral-200 dark:hover:border-neutral-600 transition-all duration-200 gap-2 sm:gap-3"
                >
                  <div className="flex-1 w-full sm:w-auto min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-neutral-400 dark:text-gray-500">
                        {formatGameDate(game.timestamp)}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-neutral-300 dark:bg-neutral-600"></span>
                      <span className="text-xs text-neutral-600 dark:text-gray-300">
                        {game.moves.length}수
                      </span>
                      {game.winner && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-neutral-300 dark:bg-neutral-600"></span>
                          <span className="text-xs font-medium">
                            {game.winner === 'black' ? '⚫ 흑 승' : '⚪ 백 승'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 w-full sm:w-auto">
                    <button
                      onClick={() => handleReplay(game.id)}
                      className="btn-primary flex-1 sm:flex-none text-xs px-3 py-1.5"
                    >
                      복기
                    </button>
                    <button
                      onClick={(e) => handleDelete(game.id, e)}
                      className="btn-danger flex-1 sm:flex-none text-xs px-3 py-1.5"
                    >
                      삭제
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GameHistory;
