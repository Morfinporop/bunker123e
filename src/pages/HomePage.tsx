/**
 * Home Page - Create or Join a room
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../GameContext';
import { CATASTROPHES_DATA } from '../types';

type View = 'main' | 'create' | 'join';

export default function HomePage() {
  const navigate = useNavigate();
  const { createRoom, joinRoom, connected } = useGame();
  const [view, setView] = useState<View>('main');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Create room state
  const [hostName, setHostName] = useState('');
  const [roomName, setRoomName] = useState('');
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [bunkerCapacity, setBunkerCapacity] = useState(4);
  const [roundTimer, setRoundTimer] = useState(120);
  const [catastropheId, setCatastropheId] = useState('nuclear');

  // Join room state
  const [joinCode, setJoinCode] = useState('');
  const [joinName, setJoinName] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connected) return setError('Нет подключения к серверу');
    if (!hostName.trim()) return setError('Введите ваше имя');
    setLoading(true);
    setError('');
    const res = await createRoom(hostName.trim(), {
      roomName: roomName.trim() || `Бункер ${hostName}`,
      maxPlayers, bunkerCapacity, roundTimer, catastropheId
    });
    setLoading(false);
    if (res.error) return setError(res.error);
    navigate('/lobby');
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connected) return setError('Нет подключения к серверу');
    if (!joinCode.trim()) return setError('Введите код комнаты');
    if (!joinName.trim()) return setError('Введите ваше имя');
    setLoading(true);
    setError('');
    const res = await joinRoom(joinCode.trim().toUpperCase(), joinName.trim());
    setLoading(false);
    if (res.error) return setError(res.error);
    navigate('/lobby');
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden flex flex-col">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-green-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-green-900/10 rounded-full blur-3xl" />
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-green-800/5 rounded-full blur-2xl" />
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'linear-gradient(#00ff4420 1px, transparent 1px), linear-gradient(90deg, #00ff4420 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-12">
        {/* Logo */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-8 h-8 border-2 border-green-500 rotate-45 flex items-center justify-center">
              <div className="w-3 h-3 bg-green-500 rotate-45" />
            </div>
            <span className="text-xs font-mono tracking-[0.4em] text-green-500/60 uppercase">Protocol-7</span>
            <div className="w-8 h-8 border-2 border-green-500 rotate-45 flex items-center justify-center">
              <div className="w-3 h-3 bg-green-500 rotate-45" />
            </div>
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tight mb-2 relative">
            <span className="text-white">BUNKER</span>
            <span className="text-green-500 ml-3">7</span>
          </h1>
          <p className="text-gray-500 font-mono text-sm tracking-widest uppercase">Онлайн игра на выживание</p>
          {!connected && (
            <div className="mt-3 flex items-center justify-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-red-400 text-xs font-mono">Подключение к серверу...</span>
            </div>
          )}
          {connected && (
            <div className="mt-3 flex items-center justify-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-green-500/60 text-xs font-mono">Сервер активен</span>
            </div>
          )}
        </div>

        {/* Main view */}
        {view === 'main' && (
          <div className="w-full max-w-sm space-y-4 animate-fade-in">
            <button
              onClick={() => { setView('create'); setError(''); }}
              className="w-full group relative overflow-hidden border border-green-500/50 bg-green-500/5 hover:bg-green-500/10 text-white font-bold py-5 px-8 rounded-xl transition-all duration-300 hover:border-green-500 hover:shadow-[0_0_30px_rgba(34,197,94,0.2)]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 via-green-500/5 to-green-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
              <div className="flex items-center justify-center gap-3">
                <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="tracking-wider">Создать комнату</span>
              </div>
            </button>

            <button
              onClick={() => { setView('join'); setError(''); }}
              className="w-full group relative overflow-hidden border border-gray-700 bg-white/2 hover:bg-white/5 text-white font-bold py-5 px-8 rounded-xl transition-all duration-300 hover:border-gray-500"
            >
              <div className="flex items-center justify-center gap-3">
                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="tracking-wider text-gray-300">Войти в комнату</span>
              </div>
            </button>

            {/* Description */}
            <div className="mt-8 text-center space-y-2">
              <p className="text-gray-600 text-xs font-mono">Катастрофа. Ограниченные места в бункере.</p>
              <p className="text-gray-600 text-xs font-mono">Раскрывай карты. Убеждай. Выживай.</p>
            </div>
          </div>
        )}

        {/* Create Room view */}
        {view === 'create' && (
          <div className="w-full max-w-lg animate-fade-in">
            <div className="glass-panel rounded-2xl p-6 border border-green-900/30">
              <div className="flex items-center gap-3 mb-6">
                <button onClick={() => { setView('main'); setError(''); }} className="text-gray-500 hover:text-green-400 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h2 className="text-white font-bold text-xl tracking-wider">СОЗДАТЬ КОМНАТУ</h2>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-gray-400 text-xs font-mono mb-2 tracking-wider uppercase">Ваше имя *</label>
                    <input
                      value={hostName}
                      onChange={e => setHostName(e.target.value)}
                      placeholder="Ведущий"
                      className="input-field w-full"
                      maxLength={30}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-xs font-mono mb-2 tracking-wider uppercase">Название комнаты</label>
                    <input
                      value={roomName}
                      onChange={e => setRoomName(e.target.value)}
                      placeholder="Бункер выживания"
                      className="input-field w-full"
                      maxLength={40}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-400 text-xs font-mono mb-2 tracking-wider uppercase">Макс. игроков</label>
                    <select
                      value={maxPlayers}
                      onChange={e => setMaxPlayers(Number(e.target.value))}
                      className="input-field w-full"
                    >
                      {[4,5,6,7,8,10,12,15,20].map(n => (
                        <option key={n} value={n}>{n} игроков</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-400 text-xs font-mono mb-2 tracking-wider uppercase">Мест в бункере</label>
                    <select
                      value={bunkerCapacity}
                      onChange={e => setBunkerCapacity(Number(e.target.value))}
                      className="input-field w-full"
                    >
                      {[2,3,4,5,6,7,8].map(n => (
                        <option key={n} value={n}>{n} мест</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-400 text-xs font-mono mb-2 tracking-wider uppercase">Таймер раунда (сек)</label>
                  <select
                    value={roundTimer}
                    onChange={e => setRoundTimer(Number(e.target.value))}
                    className="input-field w-full"
                  >
                    {[60,90,120,180,240,300].map(n => (
                      <option key={n} value={n}>{n} секунд ({Math.floor(n/60)}:{String(n%60).padStart(2,'0')})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-400 text-xs font-mono mb-2 tracking-wider uppercase">Сценарий катастрофы</label>
                  <select
                    value={catastropheId}
                    onChange={e => setCatastropheId(e.target.value)}
                    className="input-field w-full"
                  >
                    {CATASTROPHES_DATA.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <p className="text-gray-600 text-xs mt-1 font-mono">
                    {CATASTROPHES_DATA.find(c => c.id === catastropheId)?.description.slice(0, 80)}...
                  </p>
                </div>

                {error && (
                  <div className="border border-red-900/50 bg-red-950/30 rounded-lg px-4 py-3 text-red-400 text-sm font-mono">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !connected}
                  className="btn-primary w-full"
                >
                  {loading ? 'Создание...' : 'Создать комнату'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Join Room view */}
        {view === 'join' && (
          <div className="w-full max-w-sm animate-fade-in">
            <div className="glass-panel rounded-2xl p-6 border border-green-900/30">
              <div className="flex items-center gap-3 mb-6">
                <button onClick={() => { setView('main'); setError(''); }} className="text-gray-500 hover:text-green-400 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h2 className="text-white font-bold text-xl tracking-wider">ВОЙТИ В КОМНАТУ</h2>
              </div>

              <form onSubmit={handleJoin} className="space-y-4">
                <div>
                  <label className="block text-gray-400 text-xs font-mono mb-2 tracking-wider uppercase">Код комнаты</label>
                  <input
                    value={joinCode}
                    onChange={e => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="ABC123"
                    className="input-field w-full text-center text-2xl tracking-[0.5em] font-mono font-bold"
                    maxLength={6}
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs font-mono mb-2 tracking-wider uppercase">Ваше имя</label>
                  <input
                    value={joinName}
                    onChange={e => setJoinName(e.target.value)}
                    placeholder="Игрок"
                    className="input-field w-full"
                    maxLength={30}
                  />
                </div>

                {error && (
                  <div className="border border-red-900/50 bg-red-950/30 rounded-lg px-4 py-3 text-red-400 text-sm font-mono">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !connected}
                  className="btn-primary w-full"
                >
                  {loading ? 'Вход...' : 'Войти'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Rules hint */}
        {view === 'main' && (
          <div className="mt-12 max-w-2xl w-full">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { icon: '🏠', title: 'Создай комнату', desc: 'Настрой параметры бункера и пригласи игроков' },
                { icon: '🃏', title: 'Раскрывай карты', desc: 'Каждый игрок имеет 8 скрытых характеристик' },
                { icon: '🗳️', title: 'Голосуй', desc: 'Только сильнейшие попадут в бункер' }
              ].map((item, i) => (
                <div key={i} className="glass-panel border border-green-900/20 rounded-xl p-4 text-center">
                  <div className="text-2xl mb-2">{item.icon}</div>
                  <div className="text-white font-bold text-sm mb-1">{item.title}</div>
                  <div className="text-gray-500 text-xs">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
