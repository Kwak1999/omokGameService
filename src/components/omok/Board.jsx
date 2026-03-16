import React, { useState } from 'react';
import Cell from './Cell';
import { BOARD_SIZE, CELL_GAP, BOARD_LENGTH, STAR_POSITIONS } from '../../utils/constants';
import useGameStore from '../../stores/useGameStore';
import useMultiplayerStore from '../../stores/useMultiplayerStore';
import MultiplayerLobby from './MultiplayerLobby';
import socketService from '../../services/socketService';
import { saveGameHistory } from '../../utils/gameHistory';
import { getGuestId } from '../../utils/guestAuth';
import Timer from './Timer';

const Board = ({ isPublicRoom = false, onToggleReady, onStartGame, roomData = null }) => {
    const {
        selectedPosition,
        placeStone,
        currentPlayer,
        clearSelectedPosition,
        winner,
        resetGame,
        moves,
        board
    } = useGameStore();

    const { isMultiplayer, myPlayer, gameEndedPlayer, surrender, players } = useMultiplayerStore();
    const [showLobby, setShowLobby] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    const displayPlayer = winner && gameEndedPlayer ? gameEndedPlayer : myPlayer;

    const socket = socketService?.getSocket();
    const mySocketId = socket?.id;
    const isHost = isPublicRoom && roomData?.hostId === mySocketId;
    const guestPlayer = isPublicRoom ? roomData?.players?.find(p => p.socketId !== roomData?.hostId) : null;
    const guestReady = guestPlayer?.isReady || false;
    const myPublicPlayer = isPublicRoom ? roomData?.players?.find(p => p.socketId === mySocketId) : null;
    const isPlaying = isPublicRoom && roomData?.status === 'playing';

    const hasStonesOnBoard = board.some(row => row.some(cell => cell !== null));
    const isPrivateGameStarted = !isPublicRoom && isMultiplayer && hasStonesOnBoard;

    React.useEffect(() => {
        if (!winner) {
            setIsSaved(false);
        }
    }, [winner]);

    const handlePlaceStone = () => {
        if (selectedPosition) {
            placeStone();
        }
    };

    const handleCancel = () => {
        clearSelectedPosition();
    };

    const handleSaveGame = async () => {
        const guestId = getGuestId();
        if (!guestId) {
            alert('게스트 로그인이 필요합니다.');
            return;
        }

        if (!winner || moves.length === 0) {
            alert('저장할 경기 기록이 없습니다.');
            return;
        }

        try {
            const saved = await saveGameHistory(guestId, {
                moves,
                winner,
                players: isMultiplayer ? (players || []) : [],
                roomId: isPublicRoom && roomData ? roomData.id : null,
            });

            if (saved) {
                setIsSaved(true);
                alert('경기 기록이 저장되었습니다.');
            } else {
                alert('경기 기록 저장에 실패했습니다.');
            }
        } catch (error) {
            console.error('경기 기록 저장 오류:', error);
            alert('경기 기록 저장에 실패했습니다.');
        }
    };

    const [boardScale, setBoardScale] = React.useState(1);
    const [isMobile, setIsMobile] = React.useState(true);
    const [boardPadding, setBoardPadding] = React.useState(6);
    const [borderPx, setBorderPx] = React.useState(2);
    const [isCalculated, setIsCalculated] = React.useState(false);

    React.useEffect(() => {
        const calculateScale = () => {
            if (typeof window === 'undefined' || !window.innerWidth) {
                return;
            }

            const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 375;
            const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 667;
            const isMobileView = viewportWidth < 640;
            setIsMobile(isMobileView);

            if (viewportWidth >= 768) {
                setBoardPadding(12);
            } else if (viewportWidth >= 640) {
                setBoardPadding(8);
            } else {
                setBoardPadding(6);
            }

            setBorderPx(viewportWidth >= 640 ? 4 : 2);

            if (!isMobileView) {
                setBoardScale(1);
                setIsCalculated(true);
                return;
            }

            const horizontalPadding = Math.max(viewportWidth * 0.05, 8);
            const verticalPadding = Math.max(viewportHeight * 0.25, 180);

            const availableWidth = Math.max(viewportWidth - horizontalPadding * 2, 120);
            const availableHeight = Math.max(viewportHeight - verticalPadding, 250);

            const currentPadding = 6;
            const boardWithPadding = BOARD_LENGTH + currentPadding * 2;

            const scaleByWidth = availableWidth / boardWithPadding;
            const scaleByHeight = availableHeight / boardWithPadding;

            const scale = Math.min(scaleByWidth, scaleByHeight, 1);
            setBoardScale(Math.max(scale, 0.35));
            setIsCalculated(true);
        };

        calculateScale();

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', calculateScale);
        }

        const timeoutId = setTimeout(calculateScale, 100);

        window.addEventListener('resize', calculateScale);
        window.addEventListener('orientationchange', () => {
            setTimeout(calculateScale, 100);
        });

        return () => {
            clearTimeout(timeoutId);
            document.removeEventListener('DOMContentLoaded', calculateScale);
            window.removeEventListener('resize', calculateScale);
            window.removeEventListener('orientationchange', calculateScale);
        };
    }, []);

    return (
        <div className="min-h-screen flex flex-col items-center bg-gradient-to-b from-slate-50 to-slate-100 dark:from-neutral-900 dark:to-neutral-800 pt-20 sm:pt-24 pb-4 sm:pb-8 px-2 sm:px-4 md:px-6">
            {showLobby && <MultiplayerLobby onClose={() => setShowLobby(false)} />}

            <div className="flex flex-col items-center gap-3 sm:gap-4 w-full max-w-2xl flex-shrink-0">
                {/* 멀티플레이어 표시 */}
                {isMultiplayer && (
                    <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 w-full">
                        <div className="px-3 py-1.5 bg-violet-50 dark:bg-violet-900/20 rounded-lg ring-1 ring-violet-200 dark:ring-violet-800">
                            <span className="text-xs font-semibold text-violet-700 dark:text-violet-300">
                                멀티플레이어
                            </span>
                        </div>
                        {displayPlayer && (
                            <span className="text-xs text-neutral-500 dark:text-gray-400">
                                내 돌: {displayPlayer === 'black' ? '⚫ 흑돌' : '⚪ 백돌'}
                            </span>
                        )}
                    </div>
                )}

                {/* 상태 표시 */}
                {winner ? (
                    isMultiplayer && displayPlayer ? (
                        displayPlayer === winner ? (
                            <div className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 animate-pulse text-center">
                                🎉 {winner === 'black' ? '⚫ 흑돌' : '⚪ 백돌'} 승리!
                            </div>
                        ) : (
                            <div className="text-xl sm:text-2xl font-bold text-red-500 dark:text-red-400 animate-pulse text-center">
                                😢 패배 — {winner === 'black' ? '⚫ 흑돌' : '⚪ 백돌'} 승리
                            </div>
                        )
                    ) : (
                        <div className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 animate-pulse text-center">
                            🎉 {winner === 'black' ? '⚫ 흑돌' : '⚪ 백돌'} 승리!
                        </div>
                    )
                ) : (
                    <div className="text-sm sm:text-base font-semibold text-neutral-700 dark:text-gray-300 text-center">
                        {isMultiplayer && myPlayer === currentPlayer ? (
                            <span className="text-emerald-600 dark:text-emerald-400">✅ 당신의 차례입니다</span>
                        ) : isMultiplayer ? (
                            <span className="text-neutral-400 dark:text-gray-500">상대방의 차례입니다...</span>
                        ) : (
                            <>
                                현재:
                                <span className="ml-1.5">{currentPlayer === 'black' ? '⚫ 흑돌' : '⚪ 백돌'}</span>
                            </>
                        )}
                    </div>
                )}

                {/* 보드 */}
                {(() => {
                    const bPx = isMobile ? 2 : 4;
                    const scale = isMobile ? Math.min(boardScale, 1) : 1;
                    const outerSize = BOARD_LENGTH + boardPadding * 2 + bPx * 2;

                    return (
                        <div className="flex-shrink-0" style={{ width: outerSize, height: outerSize }}>
                            <div
                                className="rounded-xl shadow-lg inline-block relative z-0"
                                style={{
                                    borderStyle: "solid",
                                    borderWidth: bPx,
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
                                            <Cell key={`cell-${row}-${col}`} row={row} col={col} />
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })()}

                {/* 버튼 영역 */}
                <div
                    className="flex flex-wrap gap-2 justify-center w-full px-2 sm:px-4 relative z-10"
                    style={{
                        marginTop: isMobile && boardScale < 1
                            ? `${Math.max(-((BOARD_LENGTH + 12) * (1 - boardScale)) + 30, -20)}px`
                            : '0px',
                    }}
                >
                    {isMultiplayer && !winner && (isPlaying || isPrivateGameStarted) && (
                        <button
                            onClick={() => {
                                if (window.confirm('정말 기권하시겠습니까? 상대방이 승리합니다.')) {
                                    surrender((response) => {
                                        if (!response.success) {
                                            alert('기권 실패: ' + response.error);
                                        }
                                    });
                                }
                            }}
                            className="btn-danger text-sm"
                        >
                            기권
                        </button>
                    )}
                    {winner ? (
                        <>
                            {!isSaved && (
                                <button onClick={handleSaveGame} className="btn bg-violet-500 text-white hover:bg-violet-600 focus:ring-violet-400 shadow-sm hover:shadow-md active:scale-[0.98] text-sm">
                                    저장하기
                                </button>
                            )}
                            {isSaved && (
                                <button disabled className="btn bg-neutral-200 text-neutral-400 dark:bg-neutral-700 dark:text-neutral-500 text-sm">
                                    저장됨 ✓
                                </button>
                            )}
                            {isPublicRoom && isHost ? (
                                <button
                                    onClick={() => {
                                        resetGame((response) => {
                                            if (!response.success) {
                                                alert('새 게임 시작 실패: ' + response.error);
                                            }
                                        });
                                    }}
                                    disabled={!guestReady}
                                    className={`text-sm ${guestReady ? 'btn-success' : 'btn bg-neutral-200 text-neutral-400 dark:bg-neutral-700 dark:text-neutral-500 cursor-not-allowed'}`}
                                    title={!guestReady ? '참가자가 Ready 상태가 되어야 합니다' : ''}
                                >
                                    새 게임
                                </button>
                            ) : !isPublicRoom ? (
                                <button onClick={resetGame} className="btn-success text-sm">
                                    새 게임
                                </button>
                            ) : null}
                        </>
                    ) : (
                        isPublicRoom && roomData && roomData.players.length === 2 ? (
                            !isPlaying ? (
                                isHost ? (
                                    <button
                                        onClick={onStartGame}
                                        disabled={!guestReady}
                                        className={`text-sm ${guestReady ? 'btn-primary' : 'btn bg-neutral-200 text-neutral-400 dark:bg-neutral-700 dark:text-neutral-500 cursor-not-allowed'}`}
                                        title={!guestReady ? '참가자가 Ready 상태가 되어야 합니다' : ''}
                                    >
                                        START
                                    </button>
                                ) : (
                                    <button
                                        onClick={onToggleReady}
                                        className={`text-sm ${
                                            myPublicPlayer?.isReady
                                                ? 'btn bg-amber-500 text-white hover:bg-amber-600 focus:ring-amber-400 shadow-sm active:scale-[0.98]'
                                                : 'btn-success'
                                        }`}
                                    >
                                        {myPublicPlayer?.isReady ? 'Ready 취소' : 'Ready'}
                                    </button>
                                )
                            ) : (
                                <>
                                    <button
                                        onClick={handlePlaceStone}
                                        disabled={!selectedPosition || (isMultiplayer && myPlayer !== currentPlayer)}
                                        className={`text-sm ${
                                            selectedPosition && (!isMultiplayer || myPlayer === currentPlayer)
                                                ? 'btn-primary'
                                                : 'btn bg-neutral-200 text-neutral-400 dark:bg-neutral-700 dark:text-neutral-500 cursor-not-allowed'
                                        }`}
                                    >
                                        착수
                                    </button>
                                    {selectedPosition && (
                                        <button onClick={handleCancel} className="btn-secondary text-sm">
                                            취소
                                        </button>
                                    )}
                                </>
                            )
                        ) : (
                            <>
                                <button
                                    onClick={handlePlaceStone}
                                    disabled={!selectedPosition || (isMultiplayer && myPlayer !== currentPlayer)}
                                    className={`text-sm ${
                                        selectedPosition && (!isMultiplayer || myPlayer === currentPlayer)
                                            ? 'btn-primary'
                                            : 'btn bg-neutral-200 text-neutral-400 dark:bg-neutral-700 dark:text-neutral-500 cursor-not-allowed'
                                    }`}
                                >
                                    착수
                                </button>
                                {selectedPosition && (
                                    <button onClick={handleCancel} className="btn-secondary text-sm">
                                        취소
                                    </button>
                                )}
                            </>
                        )
                    )}
                </div>

                {/* 타이머 */}
                {(isMultiplayer && (isPlaying || isPrivateGameStarted) && !winner) && (
                    <Timer />
                )}
                {!isMultiplayer && !winner && board.some(row => row.some(cell => cell !== null)) && (
                    <Timer />
                )}

                {/* 하단 버튼 */}
                {isPublicRoom && roomData && roomData.players.length === 2 && winner && !isHost ? (
                    <div className="flex gap-2 justify-center">
                        <button
                            onClick={onToggleReady}
                            className={`text-sm ${
                                myPublicPlayer?.isReady
                                    ? 'btn bg-amber-500 text-white hover:bg-amber-600 focus:ring-amber-400 shadow-sm active:scale-[0.98]'
                                    : 'btn-success'
                            }`}
                        >
                            {myPublicPlayer?.isReady ? 'Ready 취소' : 'Ready'}
                        </button>
                    </div>
                ) : !isPublicRoom && !winner ? (
                    <button
                        onClick={() => setShowLobby(!showLobby)}
                        disabled={isMultiplayer && !winner}
                        className={`text-sm ${
                            isMultiplayer && !winner
                                ? 'btn bg-neutral-200 text-neutral-400 dark:bg-neutral-700 dark:text-neutral-500 cursor-not-allowed'
                                : isMultiplayer
                                ? 'btn bg-violet-500 text-white hover:bg-violet-600 focus:ring-violet-400 shadow-sm active:scale-[0.98]'
                                : 'btn bg-indigo-500 text-white hover:bg-indigo-600 focus:ring-indigo-400 shadow-sm active:scale-[0.98]'
                        }`}
                    >
                        {isMultiplayer ? '멀티플레이어 설정' : '멀티플레이어 시작'}
                    </button>
                ) : null}
            </div>
        </div>
    );
};

export default Board;
