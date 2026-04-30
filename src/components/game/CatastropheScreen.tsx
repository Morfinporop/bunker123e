/**
 * Catastrophe Screen - Shows the disaster scenario with dramatic reveal
 */
import { useState, useEffect } from 'react';
import { useGame } from '../../GameContext';

export default function CatastropheScreen() {
  const { room, isHost, nextPhase } = useGame();
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setRevealed(true), 500);
    return () => clearTimeout(timer);
  }, []);

  if (!room) return null;
  const { catastrophe, settings } = room;

  const catIcons: Record<string, string> = {
    nuclear: '☢️',
    pandemic: '🦠',
    asteroid: '☄️',
    ai_revolt: '🤖',
    climate: '🌊',
    zombie: '💀'
  };

  const icon = catIcons[catastrophe.id] || '⚠️';

  const handleNext = async () => {
    const res = await nextPhase();
    if (res?.error) setError(res.error);
  };

  return (
    <div className="space-y-6">
      {/* Main catastrophe card */}
      <div className={`glass-panel border border-green-900/40 rounded-2xl p-8 transition-all duration-1000 ${revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        {/* Catastrophe header */}
        <div className="text-center mb-8">
          <div className={`text-7xl mb-4 transition-all duration-700 delay-300 ${revealed ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
            {icon}
          </div>
          <div className="text-green-500/60 text-xs font-mono tracking-widest uppercase mb-2">Сценарий катастрофы</div>
          <h2 className={`text-4xl font-black text-white mb-1 transition-all duration-700 delay-500 ${revealed ? 'opacity-100' : 'opacity-0'}`}>
            {catastrophe.name}
          </h2>
          <div className="h-px bg-gradient-to-r from-transparent via-green-500/30 to-transparent mt-4" />
        </div>

        {/* Description */}
        <div className={`mb-6 transition-all duration-700 delay-700 ${revealed ? 'opacity-100' : 'opacity-0'}`}>
          <p className="text-gray-300 text-base leading-relaxed text-center font-mono">
            {catastrophe.description}
          </p>
        </div>

        {/* Stats grid */}
        <div className={`grid grid-cols-1 sm:grid-cols-3 gap-4 transition-all duration-700 delay-1000 ${revealed ? 'opacity-100' : 'opacity-0'}`}>
          <div className="bg-black/40 border border-green-900/30 rounded-xl p-4 text-center">
            <div className="text-green-500/60 text-xs font-mono uppercase tracking-wider mb-1">Срок изоляции</div>
            <div className="text-white font-bold text-lg">{catastrophe.duration}</div>
          </div>
          <div className="bg-black/40 border border-red-900/20 rounded-xl p-4 text-center">
            <div className="text-red-400/60 text-xs font-mono uppercase tracking-wider mb-1">Основная угроза</div>
            <div className="text-gray-300 font-bold text-sm">{catastrophe.threat}</div>
          </div>
          <div className="bg-black/40 border border-green-900/30 rounded-xl p-4 text-center">
            <div className="text-green-500/60 text-xs font-mono uppercase tracking-wider mb-1">Мест в бункере</div>
            <div className="text-white font-bold text-xl">{settings.bunkerCapacity}</div>
          </div>
        </div>

        {/* Bunker capacity warning */}
        <div className={`mt-6 border border-yellow-900/30 bg-yellow-950/10 rounded-xl p-4 text-center transition-all duration-700 delay-1200 ${revealed ? 'opacity-100' : 'opacity-0'}`}>
          <p className="text-yellow-600/80 text-sm font-mono">
            ⚠️ В бункер могут попасть только <strong className="text-yellow-500">{settings.bunkerCapacity}</strong> из <strong className="text-yellow-500">{room.players.length}</strong> игроков.
            Остальные останутся снаружи.
          </p>
        </div>
      </div>

      {/* Players list preview */}
      <div className="glass-panel border border-green-900/20 rounded-2xl p-5">
        <div className="text-gray-400 text-xs font-mono tracking-widest uppercase mb-4">
          Участники выживания ({room.players.length})
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {room.players.map((player) => (
            <div key={player.id} className="flex items-center gap-2 p-2 rounded-lg bg-black/30 border border-gray-900">
              <div className="w-7 h-7 rounded-md bg-green-900/30 flex items-center justify-center text-xs font-bold text-green-400">
                {player.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-white text-xs font-medium truncate">{player.name}</div>
                <div className="text-gray-600 text-xs">{player.isHost ? 'Ведущий' : 'Игрок'}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Host controls */}
      {isHost && (
        <div className="glass-panel border border-green-500/20 rounded-2xl p-5">
          <div className="text-green-500/60 text-xs font-mono tracking-widest uppercase mb-3">Управление ведущего</div>
          {error && <div className="text-red-400 text-xs font-mono mb-3">{error}</div>}
          <button onClick={handleNext} className="btn-primary w-full">
            ▶ Начать игру — раунд 1
          </button>
          <p className="text-gray-600 text-xs font-mono mt-2 text-center">Игроки изучили катастрофу и готовы начать</p>
        </div>
      )}

      {!isHost && (
        <div className="glass-panel border border-gray-800 rounded-2xl p-5 text-center">
          <p className="text-gray-500 text-sm font-mono">Ведущий запустит игру...</p>
          <div className="mt-3 flex justify-center gap-1">
            {[0,1,2].map(i => (
              <div key={i} className="w-1.5 h-1.5 bg-green-500/40 rounded-full animate-pulse" style={{ animationDelay: `${i*200}ms` }} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
