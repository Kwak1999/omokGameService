import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaAlignJustify, FaTimes } from "react-icons/fa";
import useGameStore from '../stores/useGameStore';
import useMultiplayerStore from '../stores/useMultiplayerStore';
import Rule from './omok/Rule';

const Navbar = ({darkMode, setDarkMode}) => {
    const [nav, setNav] = useState(false)
    const [showRule, setShowRule] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { winner, board } = useGameStore();
    const { isMultiplayer, roomId, roomStatus } = useMultiplayerStore();
    
    const hasStonesOnBoard = board.some(row => row.some(cell => cell !== null));
    const isInPublicRoom = location.pathname.startsWith('/room/');
    const isGameInProgress = isMultiplayer && !winner && (hasStonesOnBoard || roomStatus === 'playing');

    const navLinks = [
        { to: '/', label: 'Home' },
        { to: '/rooms', label: '공개방' },
        { to: '/history', label: '경기 기록' },
    ];

    const isActive = (path) => location.pathname === path;
    
    return (
        <nav className='fixed w-full h-14 sm:h-16 z-50 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md border-b border-neutral-200/60 dark:border-neutral-700/60'>
            <div className='flex items-center justify-between w-full h-full px-4 sm:px-6 lg:px-10 max-w-7xl mx-auto'>
                <div className='flex items-center gap-8'>
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-lg bg-neutral-900 dark:bg-white flex items-center justify-center transition-transform group-hover:scale-105">
                            <span className="text-white dark:text-neutral-900 text-sm font-bold">五</span>
                        </div>
                        <span className="text-lg font-bold text-neutral-800 dark:text-gray-100 hidden sm:block">
                            Strategia Mok
                        </span>
                    </Link>

                    <ul className='hidden md:flex items-center gap-1'>
                        {navLinks.map(({ to, label }) => (
                            <li key={to} className="p-0">
                                <Link 
                                    to={to} 
                                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                                        isActive(to)
                                            ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                                            : 'text-neutral-600 dark:text-gray-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                                    } ${isGameInProgress ? 'pointer-events-none opacity-40' : ''}`}
                                    onClick={(e) => isGameInProgress && e.preventDefault()}
                                >
                                    {label}
                                </Link>
                            </li>
                        ))}
                        <li className="p-0">
                            <button
                                onClick={() => setShowRule(true)}
                                className="px-3 py-2 rounded-lg text-sm font-medium transition-all text-neutral-600 dark:text-gray-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800/50 border-none bg-transparent"
                            >
                                규칙
                            </button>
                        </li>
                    </ul>
                </div>

                <div className='flex items-center gap-3'>
                    <button
                        onClick={() => setDarkMode(!darkMode)}
                        className="relative w-12 h-6 rounded-full bg-neutral-200 dark:bg-neutral-700 border-none transition-colors cursor-pointer p-0"
                        aria-label="다크 모드 토글"
                    >
                        <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-200 flex items-center justify-center text-xs ${
                            darkMode ? 'left-[26px]' : 'left-0.5'
                        }`}>
                            {darkMode ? '🌙' : '☀️'}
                        </div>
                    </button>

                    <button
                        className='md:hidden p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition border-none bg-transparent'
                        onClick={() => setNav(!nav)}
                        aria-label="메뉴"
                    >
                        {!nav 
                            ? <FaAlignJustify className='w-4 h-4 text-neutral-700 dark:text-gray-300' /> 
                            : <FaTimes className='w-4 h-4 text-neutral-700 dark:text-gray-300' />
                        }
                    </button>
                </div>
            </div>

            {/* 모바일 메뉴 */}
            {nav && (
                <div className="md:hidden absolute top-14 sm:top-16 left-0 w-full bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border-b border-neutral-200/60 dark:border-neutral-700/60 animate-fade-in">
                    <div className="px-4 py-2 space-y-1">
                        {navLinks.map(({ to, label }) => (
                            <Link
                                key={to}
                                to={to}
                                onClick={() => !isGameInProgress && setNav(false)}
                                className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                                    isActive(to)
                                        ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                                        : 'text-neutral-600 dark:text-gray-400'
                                } ${isGameInProgress ? 'opacity-40 pointer-events-none' : ''}`}
                            >
                                {label}
                            </Link>
                        ))}
                        <button
                            onClick={() => { setShowRule(true); setNav(false); }}
                            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-600 dark:text-gray-400 border-none bg-transparent hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition"
                        >
                            규칙
                        </button>
                    </div>
                </div>
            )}

            <Rule isOpen={showRule} onClose={() => setShowRule(false)} />
        </nav>
    );
};

export default Navbar;
