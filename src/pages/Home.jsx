import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Board from "../components/omok/Board.jsx";
import { loginAsGuest, isGuestLoggedIn, getGuestInfo } from '../utils/guestAuth';
import useGameStore from '../stores/useGameStore';
import useMultiplayerStore from '../stores/useMultiplayerStore';
import { saveGameHistory } from '../utils/gameHistory';

const Home = () => {
    const navigate = useNavigate();
    const [guestId, setGuestId] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const { winner, moves, board } = useGameStore();
    const { isMultiplayer, players } = useMultiplayerStore();

    useEffect(() => {
        const loggedIn = isGuestLoggedIn();
        setIsLoggedIn(loggedIn);
        
        if (loggedIn) {
            const info = getGuestInfo();
            if (info) {
                setGuestId(info.id);
            }
        }
    }, []);

    const handleGuestLogin = () => {
        const id = loginAsGuest();
        setGuestId(id);
        setIsLoggedIn(true);
    };

    const handleGoToRooms = () => {
        if (!isLoggedIn) {
            alert('게스트 로그인이 필요합니다.');
            return;
        }
        navigate('/rooms');
    };
    
    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-100 to-slate-50 dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900 pt-20 sm:pt-24">
            <div className="max-w-4xl mx-auto p-4 sm:p-6 md:p-8">
                {/* 히어로 섹션 */}
                <div className="text-center mb-6 sm:mb-8 animate-fade-in">
                    {!isLoggedIn ? (
                        <div className="card p-6 sm:p-10 max-w-md mx-auto">
                            <div className="w-16 h-16 rounded-2xl bg-neutral-900 dark:bg-white mx-auto mb-5 flex items-center justify-center">
                                <span className="text-white dark:text-neutral-900 text-2xl font-bold">五</span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-800 dark:text-gray-100 mb-2">
                                Strategia Mok
                            </h1>
                            <p className="text-sm text-neutral-500 dark:text-gray-400 mb-6">
                                렌주룰이 적용된 실시간 온라인 오목
                            </p>
                            <button
                                onClick={handleGuestLogin}
                                className="btn-success w-full py-3 text-base"
                            >
                                게스트로 시작하기
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-100 dark:bg-neutral-800">
                                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                <span className="text-xs text-neutral-500 dark:text-gray-400 font-mono">{guestId?.substring(0, 12)}...</span>
                            </div>
                            <button
                                onClick={handleGoToRooms}
                                className="btn-primary px-6 py-2.5"
                            >
                                공개방 입장
                            </button>
                        </div>
                    )}
                </div>
                {isLoggedIn && <Board />}
            </div>
        </div>
    );
};

export default Home;
