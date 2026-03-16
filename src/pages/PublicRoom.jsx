import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Board from '../components/omok/Board';
import socketService from '../services/socketService';
import useMultiplayerStore from '../stores/useMultiplayerStore';
import useGameStore from '../stores/useGameStore';
import { isGuestLoggedIn, getGuestId } from '../utils/guestAuth';
import { saveGameHistory } from '../utils/gameHistory';

const PublicRoom = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { connect, isConnected } = useMultiplayerStore();
  const { syncMultiplayerState } = useGameStore();
  const { winner, moves, board } = useGameStore();
  const { players } = useMultiplayerStore();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasLeftRoom, setHasLeftRoom] = useState(false);
  const hasJoinedRoomRef = useRef(false);
  const hasLeftRoomRef = useRef(false);

  useEffect(() => {
    if (!isGuestLoggedIn()) {
      setError('게스트 로그인이 필요합니다.');
      setLoading(false);
      return;
    }

    if (!isConnected) {
      const serverUrl = import.meta.env.VITE_SERVER_URL;
      if (serverUrl) {
        connect(serverUrl);
      } else {
        setError('서버 URL이 설정되지 않았습니다.');
        return;
      }
    }

    const socket = socketService.getSocket();
    if (!socket) {
      setError('서버에 연결되지 않았습니다.');
      setLoading(false);
      return;
    }

    const joinRoom = () => {
      if (hasLeftRoomRef.current) {
        setLoading(false);
        return;
      }
      
      socket.emit('joinPublicRoom', { roomId }, (response) => {
        if (hasLeftRoomRef.current) {
          setLoading(false);
          return;
        }
        
        if (response && response.success) {
          setRoom(response.room);
          hasJoinedRoomRef.current = true;
          useGameStore.getState().resetGame();
          useMultiplayerStore.setState({
            isMultiplayer: true,
            roomId: response.room.id,
            roomStatus: response.room.status,
            myPlayer: response.room.players.find(p => p.socketId === socket.id)?.playerType || null,
            players: response.room.players,
            gameEndedPlayer: null,
          });
          setLoading(false);
        } else {
          setError(response?.error || '방 참가 실패');
          setLoading(false);
        }
      });
    };

    if (socket.connected) {
      joinRoom();
    } else {
      socket.once('connect', () => {
        joinRoom();
      });
    }

    socket.on('error', (error) => {
      if (import.meta.env.DEV) {
        console.error('Socket 에러:', error);
      }
      if (error?.message) {
        alert(error.message);
      }
    });

    socket.on('roomUpdated', (data) => {
      if (data.success) {
        if (hasLeftRoom || !hasJoinedRoomRef.current) {
          return;
        }
        
        const mySocketId = socket.id;
        const isStillInRoom = data.room.players.some(p => p.socketId === mySocketId);
        if (!isStillInRoom) {
          return;
        }
        
        setRoom(data.room);
        const currentState = useMultiplayerStore.getState();
        const newMyPlayer = data.room.players.find(p => p.socketId === mySocketId)?.playerType || null;
        useMultiplayerStore.setState({
          roomStatus: data.room.status,
          myPlayer: currentState.gameEndedPlayer ? currentState.myPlayer : newMyPlayer,
          players: data.room.players,
        });
      }
    });

    socket.on('gameStarted', (data) => {
      if (data.success) {
        setRoom(data.room);
        useMultiplayerStore.setState({ 
          gameEndedPlayer: null,
          roomStatus: data.room.status,
        });
        syncMultiplayerState(
          data.board,
          data.currentPlayer,
          null,
          []
        );
      }
    });

    socket.on('roomDeleted', () => {
      alert('방이 삭제되었습니다.');
      navigate('/rooms');
    });

    return () => {
      const currentSocket = socketService.getSocket();
      
      if (!hasLeftRoomRef.current && hasJoinedRoomRef.current && currentSocket) {
        hasLeftRoomRef.current = true;
        hasJoinedRoomRef.current = false;
        
        currentSocket.emit('leavePublicRoom', { roomId }, () => {});
        
        useMultiplayerStore.setState({
          isMultiplayer: false,
          roomId: null,
          roomStatus: null,
          myPlayer: null,
          players: [],
        });
      }
      
      socket.off('error');
      socket.off('roomUpdated');
      socket.off('gameStarted');
      socket.off('roomDeleted');
    };
  }, [roomId, isConnected, connect, navigate, syncMultiplayerState, hasLeftRoom]);

  const handleToggleReady = () => {
    const socket = socketService.getSocket();
    if (!socket) return;

    socket.emit('toggleReady', { roomId }, (response) => {
      if (!response.success) {
        alert('Ready 상태 변경 실패: ' + response.error);
      }
    });
  };

  const handleStartGame = () => {
    const socket = socketService.getSocket();
    if (!socket) return;

    socket.emit('startGame', { roomId }, (response) => {
      if (!response.success) {
        alert('게임 시작 실패: ' + response.error);
      }
    });
  };

  const handleLeaveRoom = () => {
    const socket = socketService.getSocket();
    if (!socket) return;

    if (hasLeftRoom) return;

    if (room?.status === 'playing') {
      const shouldLeave = window.confirm('게임 진행 중입니다. 방에서 나가시겠습니까?');
      if (!shouldLeave) return;
    }

    setHasLeftRoom(true);
    hasLeftRoomRef.current = true;
    hasJoinedRoomRef.current = false;

    useMultiplayerStore.setState({
      isMultiplayer: false,
      roomId: null,
      roomStatus: null,
      myPlayer: null,
      players: [],
    });

    socket.emit('leavePublicRoom', { roomId }, (response) => {
      if (!response?.success) {
        alert('방 나가기 실패: ' + (response?.error || '알 수 없는 오류'));
        setHasLeftRoom(false);
        hasLeftRoomRef.current = false;
        hasJoinedRoomRef.current = true;
        useMultiplayerStore.setState({
          isMultiplayer: true,
          roomId: roomId,
          roomStatus: room?.status || null,
          myPlayer: room?.players?.find(p => p.socketId === socket.id)?.playerType || null,
          players: room?.players || [],
        });
        return;
      }
      navigate('/rooms');
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-neutral-900 flex items-center justify-center pt-20 sm:pt-24">
        <div className="w-8 h-8 border-2 border-neutral-300 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-neutral-900 flex items-center justify-center pt-20 sm:pt-24">
        <div className="card p-6 max-w-sm text-center animate-fade-in">
          <div className="text-red-500 dark:text-red-400 text-sm mb-4">{error}</div>
          <button onClick={() => navigate('/rooms')} className="btn-primary w-full">
            방 목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  if (!room) {
    return null;
  }

  const socket = socketService.getSocket();
  const mySocketId = socket?.id;
  const isHost = room.hostId === mySocketId;
  const myPlayer = room.players.find(p => p.socketId === mySocketId);
  const guestPlayer = room.players.find(p => p.socketId !== room.hostId);
  const guestReady = guestPlayer?.isReady || false;
  const allReady = room.players.length === 2 && room.players.every(p => p.isReady);
  const isPlaying = room.status === 'playing';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-neutral-900 pt-16 sm:pt-16">
      {/* 방 정보 바 */}
      <div className="bg-white dark:bg-neutral-800 border-b border-neutral-200/60 dark:border-neutral-700/60 px-3 sm:px-4 py-2.5 sm:py-3">
        <div className="max-w-6xl mx-auto flex items-center gap-2">
          <button onClick={handleLeaveRoom} className="btn-secondary text-xs px-2.5 py-1.5 flex-shrink-0">
            ← 목록
          </button>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-xs sm:text-sm text-neutral-800 dark:text-gray-200 truncate">
              {room.title || `방 ${room.id.substring(0, 10)}`}
            </div>
          </div>

          {/* 플레이어 칩 */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {room.players.map((player, index) => (
              <div
                key={index}
                className={`px-2 py-1 rounded-md text-[10px] sm:text-xs font-medium whitespace-nowrap ${
                  player.socketId === mySocketId
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 ring-1 ring-blue-200 dark:ring-blue-800'
                    : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-gray-400'
                }`}
              >
                {player.playerType === 'black' ? '⚫' : '⚪'}
                {player.isReady && ' ✓'}
                {player.socketId === mySocketId && ' 나'}
              </div>
            ))}
          </div>

          <button onClick={handleLeaveRoom} className="btn-danger text-xs px-2.5 py-1.5 flex-shrink-0">
            나가기
          </button>
        </div>
      </div>

      {/* 게임 영역 */}
      {room.players.length === 2 ? (
        <div className="flex-1 overflow-hidden">
          <Board 
            isPublicRoom={true}
            onToggleReady={handleToggleReady}
            onStartGame={handleStartGame}
            roomData={room}
          />
        </div>
      ) : (
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center animate-fade-in">
            <div className="w-12 h-12 border-2 border-neutral-300 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-sm text-neutral-500 dark:text-gray-400">
              상대방을 기다리는 중... ({room.players.length}/2)
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicRoom;
