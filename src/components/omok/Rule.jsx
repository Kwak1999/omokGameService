import React from 'react';
import { createPortal } from 'react-dom';
import { FaTimes } from 'react-icons/fa';

const Rule = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return createPortal(
        <>
            <div
                className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm animate-fade-in"
                onClick={onClose}
            />
            <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-20 sm:pt-24 px-4 pointer-events-none">
                <div
                    className="relative card max-w-2xl w-full max-h-[calc(100vh-100px)] overflow-y-auto pointer-events-auto animate-slide-up"
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        onClick={onClose}
                        className="absolute top-3 right-3 sm:top-4 sm:right-4 border-none text-neutral-400 hover:text-neutral-600 bg-transparent dark:hover:text-gray-200 transition-colors z-10 p-1"
                        aria-label="닫기"
                    >
                        <FaTimes className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>

                    <div className="p-5 sm:p-6 pt-10 sm:pt-12">
                        <h2 className="text-xl sm:text-2xl font-bold mb-5 text-neutral-800 dark:text-gray-100">
                            렌주룰 (連珠ルール)
                        </h2>

                        <div className="space-y-4">
                            <div className="bg-neutral-50 dark:bg-neutral-700/50 p-4 sm:p-5 rounded-xl">
                                <h3 className="text-sm sm:text-base font-semibold mb-3 text-neutral-800 dark:text-gray-200">
                                    흑(선공) ⚫
                                </h3>
                                <ul className="space-y-2 text-xs sm:text-sm text-neutral-600 dark:text-gray-300">
                                    <li className="flex items-start gap-2">
                                        <span className="text-red-500 flex-shrink-0">✕</span>
                                        <span><strong>6목 이상(장목)</strong> 금지</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-red-500 flex-shrink-0">✕</span>
                                        <span><strong>금수 33</strong> — 열린 3이 동시에 2개 이상 생기는 수</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-red-500 flex-shrink-0">✕</span>
                                        <span><strong>금수 44</strong> — 열린 4가 동시에 2개 이상 생기는 수</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-neutral-50 dark:bg-neutral-700/50 p-4 sm:p-5 rounded-xl">
                                <h3 className="text-sm sm:text-base font-semibold mb-3 text-neutral-800 dark:text-gray-200">
                                    백(후공) ⚪
                                </h3>
                                <ul className="space-y-2 text-xs sm:text-sm text-neutral-600 dark:text-gray-300">
                                    <li className="flex items-start gap-2">
                                        <span className="text-emerald-500 flex-shrink-0">✓</span>
                                        <span><strong>5목 이상 연결</strong>하면 승리</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-emerald-500 flex-shrink-0">✓</span>
                                        <span><strong>제한 없음</strong> — 모든 수를 둘 수 있습니다</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="border-t border-neutral-200 dark:border-neutral-600 pt-4">
                                <h3 className="text-sm font-semibold mb-2 text-neutral-800 dark:text-gray-200">
                                    기본 규칙
                                </h3>
                                <ul className="space-y-1.5 text-xs sm:text-sm text-neutral-600 dark:text-gray-300">
                                    <li>• 보드 크기: 15×15</li>
                                    <li>• 승리 조건: 가로, 세로, 대각선 중 하나의 방향으로 5개 연속</li>
                                    <li>• 흑돌이 먼저 시작</li>
                                    <li>• 공개방에서 방장은 항상 흑돌</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>,
        document.body
    );
};

export default Rule;
