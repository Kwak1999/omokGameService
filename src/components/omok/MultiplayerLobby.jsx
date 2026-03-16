import React, { useState, useEffect } from 'react';
import useMultiplayerStore from '../../stores/useMultiplayerStore';
import socketService from '../../services/socketService';

const MultiplayerLobby = ({ onClose }) => {
  const {
    isConnected,
    roomId,
    myPlayer,
    players,
    connect,
    createRoom,
    joinRoom,
    disconnect,
  } = useMultiplayerStore();

  const [serverUrl, setServerUrl] = useState(
    import.meta.env.VITE_SERVER_URL || ''
  );
  const [inputRoomId, setInputRoomId] = useState('');
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [showJoinRoom, setShowJoinRoom] = useState(false);

  useEffect(() => {
    if (!isConnected) {
      connect(serverUrl);
    }
  }, []);

  const handleCreateRoom = () => {
    createRoom((data) => {
      setShowCreateRoom(true);
      if (import.meta.env.DEV) {
        console.log('방 생성됨');
      }
    });
  };

  const handleJoinRoom = () => {
    if (!inputRoomId.trim()) {
      alert('방 ID를 입력해주세요.');
      return;
    }
    joinRoom(inputRoomId.trim(), (data) => {
      setShowJoinRoom(true);
      if (import.meta.env.DEV) {
        console.log('방 참가됨');
      }
    });
  };

  const handleDisconnect = () => {
    disconnect();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="card p-5 sm:p-6 max-w-md w-full max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg sm:text-xl font-bold text-neutral-800 dark:text-gray-100">
            멀티플레이어
          </h2>
          <button
            onClick={handleDisconnect}
            className="text-neutral-400 hover:text-neutral-600 dark:hover:text-gray-200 border-none bg-transparent p-1 transition"
          >
            ✕
          </button>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500' : 'bg-red-500'}`} />
          <span className="text-xs text-neutral-500 dark:text-gray-400">
            {isConnected ? '서버 연결됨' : '서버 연결 안 됨'}
          </span>
        </div>

        {roomId ? (
          <div className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl ring-1 ring-blue-100 dark:ring-blue-900">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
                방 ID (상대에게 공유)
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={roomId}
                  readOnly
                  className="flex-1 px-3 py-2 bg-white dark:bg-neutral-700 border border-blue-200 dark:border-blue-700 rounded-lg text-xs font-mono text-neutral-800 dark:text-gray-200"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(roomId);
                    alert('방 ID가 복사되었습니다!');
                  }}
                  className="btn-primary text-xs px-3 py-2"
                >
                  복사
                </button>
              </div>
            </div>

            <div className="bg-neutral-50 dark:bg-neutral-700/50 p-4 rounded-xl">
              <p className="text-xs font-medium mb-2 text-neutral-600 dark:text-gray-400">
                플레이어
              </p>
              <div className="space-y-2">
                {players.map((player, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <span className={`w-4 h-4 rounded-full ${
                      player.player === 'black' ? 'bg-black' : 'bg-white ring-1 ring-neutral-300'
                    }`} />
                    <span className="text-neutral-600 dark:text-gray-400 text-xs">
                      {player.player === 'black' ? '흑돌' : '백돌'}
                      {player.socketId === socketService?.getSocket()?.id && ' (나)'}
                    </span>
                  </div>
                ))}
                {players.length < 2 && (
                  <p className="text-xs text-neutral-400 italic">
                    상대방을 기다리는 중...
                  </p>
                )}
              </div>
            </div>

            {players.length === 2 && (
              <button onClick={onClose} className="btn-success w-full">
                게임 시작
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleCreateRoom}
                disabled={!isConnected}
                className={`text-sm py-3 ${isConnected ? 'btn-primary' : 'btn bg-neutral-200 text-neutral-400 dark:bg-neutral-700 dark:text-neutral-500 cursor-not-allowed'}`}
              >
                방 만들기
              </button>
              <button
                onClick={() => setShowJoinRoom(true)}
                disabled={!isConnected}
                className={`text-sm py-3 ${isConnected ? 'btn-success' : 'btn bg-neutral-200 text-neutral-400 dark:bg-neutral-700 dark:text-neutral-500 cursor-not-allowed'}`}
              >
                방 참가
              </button>
            </div>

            {showJoinRoom && (
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="방 ID를 입력하세요"
                  value={inputRoomId}
                  onChange={(e) => setInputRoomId(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-neutral-200 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-700 text-neutral-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
                <div className="flex gap-2">
                  <button onClick={handleJoinRoom} className="btn-success flex-1 text-sm">
                    참가
                  </button>
                  <button
                    onClick={() => { setShowJoinRoom(false); setInputRoomId(''); }}
                    className="btn-secondary text-sm"
                  >
                    취소
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MultiplayerLobby;
