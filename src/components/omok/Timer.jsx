import React, { useEffect, useState } from 'react';
import useGameStore from '../../stores/useGameStore';
import useMultiplayerStore from '../../stores/useMultiplayerStore';
import socketService from '../../services/socketService';

const Timer = () => {
    const { currentPlayer, winner, resetGame } = useGameStore();
    const { isMultiplayer, myPlayer } = useMultiplayerStore();
    const MAIN_TIME = 40;
    const TURN_TIME = 20;
    
    const [blackTime, setBlackTime] = useState(MAIN_TIME);
    const [whiteTime, setWhiteTime] = useState(MAIN_TIME);
    const [blackTurnTime, setBlackTurnTime] = useState(null);
    const [whiteTurnTime, setWhiteTurnTime] = useState(null);
    const [blackMainTimeExhausted, setBlackMainTimeExhausted] = useState(false);
    const [whiteMainTimeExhausted, setWhiteMainTimeExhausted] = useState(false);

    const { board } = useGameStore();
    const gameStarted = board.some(row => row.some(cell => cell !== null));

    useEffect(() => {
        if (!gameStarted && !winner) {
            setBlackTime(MAIN_TIME);
            setWhiteTime(MAIN_TIME);
            setBlackTurnTime(null);
            setWhiteTurnTime(null);
            setBlackMainTimeExhausted(false);
            setWhiteMainTimeExhausted(false);
        }
    }, [gameStarted, winner]);

    useEffect(() => {
        if (!gameStarted || winner) return;

        const interval = setInterval(() => {
            if (!blackMainTimeExhausted && currentPlayer === 'black' && blackTime > 0) {
                setBlackTime((prev) => {
                    if (prev <= 1) {
                        setBlackMainTimeExhausted(true);
                        setBlackTurnTime(TURN_TIME);
                        return 0;
                    }
                    return prev - 1;
                });
            }
            
            if (!whiteMainTimeExhausted && currentPlayer === 'white' && whiteTime > 0) {
                setWhiteTime((prev) => {
                    if (prev <= 1) {
                        setWhiteMainTimeExhausted(true);
                        setWhiteTurnTime(TURN_TIME);
                        return 0;
                    }
                    return prev - 1;
                });
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [currentPlayer, gameStarted, winner, blackMainTimeExhausted, whiteMainTimeExhausted, blackTime, whiteTime]);

    useEffect(() => {
        if (!gameStarted || winner) return;

        const interval = setInterval(() => {
            if (blackMainTimeExhausted && currentPlayer === 'black' && blackTurnTime !== null && blackTurnTime > 0) {
                setBlackTurnTime((prev) => {
                    if (prev <= 1) {
                        const state = useGameStore.getState();
                        if (state.currentPlayer === 'black' && !state.winner) {
                            if (!isMultiplayer) {
                                useGameStore.setState({ currentPlayer: 'white' });
                            } else {
                                const multiplayerState = useMultiplayerStore.getState();
                                if (multiplayerState.roomId) {
                                    socketService.getSocket()?.emit('timeout', { roomId: multiplayerState.roomId });
                                }
                            }
                        }
                        return 0;
                    }
                    return prev - 1;
                });
            }
            
            if (whiteMainTimeExhausted && currentPlayer === 'white' && whiteTurnTime !== null && whiteTurnTime > 0) {
                setWhiteTurnTime((prev) => {
                    if (prev <= 1) {
                        const state = useGameStore.getState();
                        if (state.currentPlayer === 'white' && !state.winner) {
                            if (!isMultiplayer) {
                                useGameStore.setState({ currentPlayer: 'black' });
                            } else {
                                const multiplayerState = useMultiplayerStore.getState();
                                if (multiplayerState.roomId) {
                                    socketService.getSocket()?.emit('timeout', { roomId: multiplayerState.roomId });
                                }
                            }
                        }
                        return 0;
                    }
                    return prev - 1;
                });
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [currentPlayer, gameStarted, winner, blackMainTimeExhausted, whiteMainTimeExhausted, blackTurnTime, whiteTurnTime, isMultiplayer]);

    const { moves } = useGameStore();
    useEffect(() => {
        if (moves.length > 0) {
            const lastMove = moves[moves.length - 1];
            if (lastMove) {
                if (lastMove.player === 'black' && blackMainTimeExhausted && blackTurnTime !== null) {
                    setBlackTurnTime(TURN_TIME);
                }
                else if (lastMove.player === 'white' && whiteMainTimeExhausted && whiteTurnTime !== null) {
                    setWhiteTurnTime(TURN_TIME);
                }
            }
        }
    }, [moves.length, blackMainTimeExhausted, whiteMainTimeExhausted]);

    const prevPlayerRef = React.useRef(currentPlayer);
    useEffect(() => {
        if (!gameStarted || winner) return;
        
        if (prevPlayerRef.current !== currentPlayer) {
            if (currentPlayer === 'black' && blackMainTimeExhausted && blackTurnTime !== null) {
                setBlackTurnTime(TURN_TIME);
            } else if (currentPlayer === 'white' && whiteMainTimeExhausted && whiteTurnTime !== null) {
                setWhiteTurnTime(TURN_TIME);
            }
            prevPlayerRef.current = currentPlayer;
        }
    }, [currentPlayer, gameStarted, winner, blackMainTimeExhausted, whiteMainTimeExhausted, blackTurnTime, whiteTurnTime]);

    const [isMobile, setIsMobile] = React.useState(false);
    
    React.useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 640);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    if (!gameStarted || winner) return null;

    const formatTime = (seconds) => {
        if (seconds === null || seconds === undefined) return '00:00';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const isMyTurn = !isMultiplayer || myPlayer === currentPlayer;

    const blackCurrentTime = blackMainTimeExhausted && blackTurnTime !== null ? blackTurnTime : blackTime;
    const blackMaxTime = blackMainTimeExhausted ? TURN_TIME : MAIN_TIME;
    const blackPercentage = (blackCurrentTime / blackMaxTime) * 100;

    const whiteCurrentTime = whiteMainTimeExhausted && whiteTurnTime !== null ? whiteTurnTime : whiteTime;
    const whiteMaxTime = whiteMainTimeExhausted ? TURN_TIME : MAIN_TIME;
    const whitePercentage = (whiteCurrentTime / whiteMaxTime) * 100;

    return (
        <div 
            className="w-full max-w-md px-4 relative z-10"
            style={{ marginTop: isMobile ? '-20px' : '8px' }}
        >
            <div className="space-y-3">
                {/* 흑돌 */}
                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium text-neutral-600 dark:text-gray-400">
                            ⚫ 흑돌 {blackMainTimeExhausted 
                                ? `턴: ${formatTime(blackTurnTime)}` 
                                : `${formatTime(blackTime)}`}
                        </span>
                        {currentPlayer === 'black' && isMyTurn && (
                            <span className="text-[10px] text-red-500 font-semibold animate-pulse">진행 중</span>
                        )}
                    </div>
                    <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2 sm:h-2.5 overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-1000 ${
                                currentPlayer === 'black' && isMyTurn
                                    ? 'bg-gradient-to-r from-red-500 to-orange-500'
                                    : 'bg-neutral-300 dark:bg-neutral-600'
                            }`}
                            style={{ width: `${blackPercentage}%` }}
                        />
                    </div>
                </div>

                {/* 백돌 */}
                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium text-neutral-600 dark:text-gray-400">
                            ⚪ 백돌 {whiteMainTimeExhausted 
                                ? `턴: ${formatTime(whiteTurnTime)}` 
                                : `${formatTime(whiteTime)}`}
                        </span>
                        {currentPlayer === 'white' && isMyTurn && (
                            <span className="text-[10px] text-red-500 font-semibold animate-pulse">진행 중</span>
                        )}
                    </div>
                    <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2 sm:h-2.5 overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-1000 ${
                                currentPlayer === 'white' && isMyTurn
                                    ? 'bg-gradient-to-r from-red-500 to-orange-500'
                                    : 'bg-neutral-300 dark:bg-neutral-600'
                            }`}
                            style={{ width: `${whitePercentage}%` }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Timer;
