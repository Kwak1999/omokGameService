import React, { useMemo } from 'react';
import { CELL_GAP } from '../../utils/constants';
import useGameStore from '../../stores/useGameStore';
import useMultiplayerStore from '../../stores/useMultiplayerStore';
import { checkRenjuRule } from '../../hooks/omok/useRenjuRule';

const Cell = ({ row, col }) => {
  const { 
    board, 
    selectedPosition, 
    setSelectedPosition,
    winner,
    currentPlayer
  } = useGameStore();
  
  const { isMultiplayer, myPlayer } = useMultiplayerStore();
  
  const cellValue = board[row][col];
  const isSelected = selectedPosition?.row === row && selectedPosition?.col === col;
  const isEmpty = cellValue === null;
  
  const isMyTurn = !isMultiplayer || myPlayer === currentPlayer;
  
  const isForbidden = useMemo(() => {
    if (!isEmpty || currentPlayer !== 'black' || winner) {
      return false;
    }
    const renjuCheck = checkRenjuRule(board, row, col, currentPlayer);
    return !renjuCheck.isValid;
  }, [board, row, col, currentPlayer, isEmpty, winner]);
  
  const clickableSize = 20;
  const left = col * CELL_GAP - clickableSize / 2;
  const top = row * CELL_GAP - clickableSize / 2;
  
  const handleClick = () => {
    if (winner) return;
    if (!isMyTurn) return;
    if (!isEmpty) return;
    
    const renjuCheck = checkRenjuRule(board, row, col, currentPlayer);
    if (!renjuCheck.isValid) {
      alert(renjuCheck.reason);
      return;
    }
    
    setSelectedPosition(row, col);
  };
  
  return (
    <>
      <div
        className={`absolute z-10 rounded-full transition-all ${
          isMyTurn && isEmpty && !winner
            ? 'cursor-pointer hover:bg-blue-300/20'
            : 'cursor-not-allowed'
        }`}
        style={{ left, top, width: clickableSize, height: clickableSize }}
        onClick={handleClick}
      />
      
      {isSelected && isEmpty && (
        <div
          className="absolute rounded-full z-20 animate-pulse"
          style={{
            left: col * CELL_GAP - 12,
            top: row * CELL_GAP - 12,
            width: 24,
            height: 24,
            border: '2px solid #3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.15)',
          }}
        />
      )}
      
      {isForbidden && (
        <div
          className="absolute z-25 text-red-500 font-bold text-xl pointer-events-none"
          style={{
            left: col * CELL_GAP - 10,
            top: row * CELL_GAP - 10,
            width: 20,
            height: 20,
            lineHeight: '20px',
            textAlign: 'center',
          }}
        >
          ✕
        </div>
      )}
      
      {cellValue && (
        <div
          className="absolute rounded-full z-30"
          style={{
            left: col * CELL_GAP - 14,
            top: row * CELL_GAP - 14,
            width: 28,
            height: 28,
            background: cellValue === 'black'
              ? 'radial-gradient(circle at 35% 35%, #555, #000)'
              : 'radial-gradient(circle at 35% 35%, #fff, #d1d5db)',
            boxShadow: '1px 2px 5px rgba(0,0,0,0.35)',
          }}
        />
      )}
    </>
  );
};

export default Cell;
