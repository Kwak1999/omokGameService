import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import socketService from '../services/socketService';
import useMultiplayerStore from '../stores/useMultiplayerStore';
import { isGuestLoggedIn } from '../utils/guestAuth';

const RoomList = () => {
  const navigate = useNavigate();
  const { connect, isConnected } = useMultiplayerStore();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [roomTitle, setRoomTitle] = useState('');

  useEffect(() => {
    if (!isGuestLoggedIn()) {
      navigate('/');
      return;
    }

    if (!isConnected) {
      const serverUrl = import.meta.env.VITE_SERVER_URL;
      if (serverUrl) {
        connect(serverUrl);
      } else {
        setLoading(false);
        return;
      }
    }

    const fetchRooms = async () => {
      try {
        const serverUrl = import.meta.env.VITE_SERVER_URL;
        if (!serverUrl) {
          console.error('서버 URL이 설정되지 않았습니다.');
          setLoading(false);
          return;
        }
        const response = await fetch(`${serverUrl}/api/rooms`);
        const data = await response.json();
        if (data.success) {
          setRooms(data.rooms);
        }
      } catch (error) {
        console.error('방 리스트 가져오기 실패:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();

    const socket = socketService.getSocket();
    if (socket) {
      socket.on('publicRoomsUpdated', (data) => {
        setRooms(data.rooms);
      });
    }

    return () => {
      if (socket) {
        socket.off('publicRoomsUpdated');
      }
    };
  }, [isConnected, connect, navigate]);

  const handleCreateRoom = () => {
    setShowCreateModal(true);
  };

  const handleConfirmCreate = () => {
    const socket = socketService.getSocket();
    if (!socket) {
      alert('서버에 연결되지 않았습니다.');
      return;
    }

    const title = roomTitle.trim() || null;
    
    socket.emit('createPublicRoom', { title }, (response) => {
      if (response.success && response.room) {
        setShowCreateModal(false);
        setRoomTitle('');
        setTimeout(() => {
          navigate(`/room/${response.room.id}`);
        }, 100);
      } else {
        alert('방 생성 실패: ' + (response.error || '알 수 없는 오류'));
      }
    });
  };

  const handleCancelCreate = () => {
    setShowCreateModal(false);
    setRoomTitle('');
  };

  const handleJoinRoom = (roomId) => {
    navigate(`/room/${roomId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-neutral-900 dark:to-neutral-800 pt-20 sm:pt-24 p-4 sm:p-6 md:p-8">
      <div className="max-w-3xl mx-auto animate-fade-in">
        <div className="mt-20 card p-4 sm:p-6">
          {/* 헤더 */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-neutral-800 dark:text-gray-100">
                공개방
              </h1>
              <p className="text-xs text-neutral-500 dark:text-gray-400 mt-0.5">
                {rooms.length}개의 방이 열려 있습니다
              </p>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button onClick={() => navigate('/')} className="btn-secondary flex-1 sm:flex-none text-xs sm:text-sm">
                홈으로
              </button>
              <button onClick={handleCreateRoom} className="btn-primary flex-1 sm:flex-none text-xs sm:text-sm">
                + 방 만들기
              </button>
            </div>
          </div>

          {/* 방 목록 */}
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-2 border-neutral-300 border-t-blue-500 rounded-full animate-spin"></div>
            </div>
          ) : rooms.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-neutral-100 dark:bg-neutral-700 mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">🎯</span>
              </div>
              <p className="text-sm text-neutral-500 dark:text-gray-400 mb-4">
                아직 생성된 방이 없습니다
              </p>
              <button onClick={handleCreateRoom} className="btn-primary">
                첫 번째 방 만들기
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 rounded-xl bg-neutral-50 dark:bg-neutral-700/50 border border-transparent hover:border-neutral-200 dark:hover:border-neutral-600 transition-all duration-200 gap-3 sm:gap-0 group"
                >
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${
                      room.playerCount >= 2 ? 'bg-amber-500' : 'bg-blue-500'
                    }`}>
                      {room.playerCount}/2
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-neutral-800 dark:text-gray-200 truncate">
                        {room.title || `방 ${room.id.substring(0, 8)}`}
                      </div>
                      <div className="text-xs text-neutral-400 dark:text-gray-500">
                        {room.playerCount >= 2 ? '대기 중' : '입장 가능'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleJoinRoom(room.id)}
                    disabled={room.playerCount > 2}
                    className={`w-full sm:w-auto text-xs sm:text-sm ${
                      room.playerCount > 2
                        ? 'btn bg-neutral-200 text-neutral-400 dark:bg-neutral-600 dark:text-neutral-500 cursor-not-allowed'
                        : 'btn-success'
                    }`}
                  >
                    {room.playerCount > 2 ? '가득 참' : '입장'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 방 만들기 모달 */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="card p-5 sm:p-6 max-w-md w-full animate-slide-up">
            <h2 className="text-lg sm:text-xl font-bold text-neutral-800 dark:text-gray-100 mb-4">
              방 만들기
            </h2>
            <div className="mb-5">
              <label className="block text-xs font-medium text-neutral-500 dark:text-gray-400 mb-1.5">
                방 제목 (선택)
              </label>
              <input
                type="text"
                value={roomTitle}
                onChange={(e) => setRoomTitle(e.target.value)}
                onKeyPress={(e) => { if (e.key === 'Enter') handleConfirmCreate(); }}
                placeholder="방 제목을 입력하세요"
                maxLength={50}
                className="w-full px-3 py-2.5 text-sm border border-neutral-200 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-700 text-neutral-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                autoFocus
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={handleCancelCreate} className="btn-secondary text-sm">
                취소
              </button>
              <button onClick={handleConfirmCreate} className="btn-primary text-sm">
                만들기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomList;
