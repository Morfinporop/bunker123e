/**
 * Lobby Page - Waiting room before game starts
 * Shows players, room code, settings
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../GameContext';
import { CATASTROPHES_DATA } from '../types';

export default function LobbyPage() {
  const navigate = useNavigate();
  const { room, isHost, myPlayerId, startGame, changeCatastrophe, kickPlayer, clearSession } = useGame();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!room) return null;

  const activePlayers = room.players.filter(p => !p.isEliminated);

  // Redirect to game if already started
  if (room.phase !== 'lobby') {
    navigate('/game');
    return null;
  }

  const copyCode = () => {
    navigator.clipboard.writeText(room.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleStartGame = async () => {
    setLoading(true);
    setError('');
    const res = await startGame();
    setLoading(false);
    if (res.error) return setError(res.error);
    navigate('/game');
  };

  const handleLeave = () => {
    clearSession();
    navigate('/');
    window.location.reload();
  };

  const catastrophe = room.catastrophe;

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-green-500/3 rounded-full blur-3xl" />
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'linear-gradient(#00ff4420 1px, transparent 1px), linear-gradient(90deg, #00ff4420 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="text-green-500/60 text-xs font-mono tracking-widest uppercase mb-1">Лобби — Protocol-7</div>
            <h1 className="text-white font-black text-2xl md:text-3xl">{room.settings.roomName}</h1>
          </div>
          <button onClick={handleLeave} className="text-gray-500 hover:text-white text-sm font-mono transition-colors">
            ← Выйти
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Room info + Players */}
          <div className="lg:col-span-2 space-y-4">
            {/* Room Code */}
            <div className="glass-panel border border-green-900/30 rounded-2xl p-6">
              <div className="text-gray-400 text-xs font-mono tracking-widest uppercase mb-3">Код комнаты</div>
              <div className="flex items-center gap-4">
                <div className="text-5xl font-black font-mono tracking-[0.3em] text-green-400 glow-green">
                  {room.code}
                </div>
                <button
                  onClick={copyCode}
                  className="border border-green-900/50 hover:border-green-500 bg-green-500/5 hover:bg-green-500/10 text-green-400 text-xs font-mono px-4 py-2 rounded-lg transition-all"
                >
                  {copied ? '✓ Скопировано' : 'Копировать'}
                </button>
              </div>
              <p className="text-gray-600 text-xs font-mono mt-2">Поделитесь кодом с игроками</p>
            </div>

            {/* Players */}
            <div className="glass-panel border border-green-900/30 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="text-gray-400 text-xs font-mono tracking-widest uppercase">
                  Игроки ({room.players.length}/{room.settings.maxPlayers})
                </div>
                <div className="flex gap-1">
                  {Array.from({ length: room.settings.maxPlayers }).map((_, i) => (
                    <div key={i} className={`w-3 h-3 rounded-sm ${i < room.players.length ? 'bg-green-500' : 'bg-gray-800'}`} />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {room.players.map((player) => (
                  <div
                    key={player.id}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                      player.id === myPlayerId
                        ? 'border-green-500/40 bg-green-500/5'
                        : 'border-gray-800 bg-white/2'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                      player.isHost ? 'bg-green-500/20 text-green-400' : 'bg-gray-800 text-gray-400'
                    }`}>
                      {player.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-white text-sm font-medium truncate">
                        {player.name}
                        {player.id === myPlayerId && <span className="text-green-500 ml-1 text-xs">(вы)</span>}
                      </div>
                      <div className="text-gray-500 text-xs">
                        {player.isHost ? 'Ведущий' : 'Игрок'}
                        {!player.connected && <span className="text-yellow-600 ml-1">• офлайн</span>}
                      </div>
                    </div>
                    {isHost && !player.isHost && (
                      <button
                        onClick={() => kickPlayer(player.id)}
                        className="text-gray-600 hover:text-red-400 transition-colors text-xs"
                        title="Выгнать"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}

                {/* Empty slots */}
                {Array.from({ length: Math.max(0, room.settings.maxPlayers - room.players.length) }).slice(0, 4).map((_, i) => (
                  <div key={`empty-${i}`} className="flex items-center gap-3 p-3 rounded-xl border border-gray-900 border-dashed opacity-30">
                    <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center">
                      <span className="text-gray-700 text-lg">+</span>
                    </div>
                    <div className="text-gray-700 text-sm">Ожидание...</div>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="border border-red-900/50 bg-red-950/20 rounded-xl px-4 py-3 text-red-400 text-sm font-mono">
                {error}
              </div>
            )}
          </div>

          {/* Right: Settings + Catastrophe */}
          <div className="space-y-4">
            {/* Catastrophe preview */}
            <div className="glass-panel border border-green-900/30 rounded-2xl p-5">
              <div className="text-gray-400 text-xs font-mono tracking-widest uppercase mb-3">Сценарий</div>
              <div className="flex items-start gap-3 mb-3">
                <div className="text-2xl">☢️</div>
                <div>
                  <div className="text-white font-bold">{catastrophe.name}</div>
                  <div className="text-gray-500 text-xs mt-1 leading-relaxed">{catastrophe.description}</div>
                </div>
              </div>
              <div className="space-y-1 border-t border-gray-800 pt-3">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 font-mono">Срок:</span>
                  <span className="text-green-400 font-mono">{catastrophe.duration}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 font-mono">Угроза:</span>
                  <span className="text-gray-300 font-mono text-right ml-2">{catastrophe.threat}</span>
                </div>
              </div>
              {isHost && (
                <div className="mt-3">
                  <select
                    value={room.settings.catastropheId}
                    onChange={e => changeCatastrophe(e.target.value)}
                    className="input-field w-full text-xs"
                  >
                    {CATASTROPHES_DATA.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Game settings */}
            <div className="glass-panel border border-green-900/30 rounded-2xl p-5">
              <div className="text-gray-400 text-xs font-mono tracking-widest uppercase mb-3">Параметры</div>
              <div className="space-y-2">
                <div className="flex justify-between items-center py-1">
                  <span className="text-gray-500 text-xs font-mono">Мест в бункере</span>
                  <span className="text-green-400 font-mono font-bold">{room.settings.bunkerCapacity}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-gray-500 text-xs font-mono">Таймер раунда</span>
                  <span className="text-green-400 font-mono font-bold">{Math.floor(room.settings.roundTimer/60)}:{String(room.settings.roundTimer%60).padStart(2,'0')}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-gray-500 text-xs font-mono">Макс. игроков</span>
                  <span className="text-gray-300 font-mono">{room.settings.maxPlayers}</span>
                </div>
              </div>
            </div>

            {/* Host controls */}
            {isHost && (
              <div className="glass-panel border border-green-500/20 rounded-2xl p-5">
                <div className="text-green-500/60 text-xs font-mono tracking-widest uppercase mb-3">Панель ведущего</div>
                <div className="space-y-2">
                  <div className="text-gray-500 text-xs font-mono mb-3">
                    Игроков: {activePlayers.length}/{room.settings.maxPlayers}<br />
                    Минимум для старта: 2
                  </div>
                  <button
                    onClick={handleStartGame}
                    disabled={loading || room.players.length < 2}
                    className="btn-primary w-full disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Запуск...' : '▶ Начать игру'}
                  </button>
                </div>
              </div>
            )}

            {!isHost && (
              <div className="glass-panel border border-gray-800 rounded-2xl p-5 text-center">
                <div className="text-gray-400 text-xs font-mono mb-2">Ожидание ведущего...</div>
                <div className="w-6 h-6 border border-green-500/30 border-t-green-500 rounded-full animate-spin mx-auto" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
