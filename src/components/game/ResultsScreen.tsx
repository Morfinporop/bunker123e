/**
 * Results Screen - Final screen showing survivors and eliminated players
 */
import { useGame } from '../../GameContext';
import { useNavigate } from 'react-router-dom';

export default function ResultsScreen() {
  const navigate = useNavigate();
  const { room, isHost, restartGame, clearSession } = useGame();

  if (!room) return null;

  const survivors = room.players.filter(p => !p.isEliminated);
  const eliminated = room.players.filter(p => p.isEliminated);

  const handleRestart = async () => {
    const res = await restartGame();
    if (!res.error) navigate('/lobby');
  };

  const handleLeave = () => {
    clearSession();
    navigate('/');
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      {/* Results header */}
      <div className="glass-panel border border-green-900/30 rounded-2xl p-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-green-950/20 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <div className="text-5xl mb-4">🏆</div>
          <h2 className="text-white font-black text-3xl mb-2">Игра завершена!</h2>
          <p className="text-gray-500 font-mono text-sm">
            {survivors.length} из {room.players.length} игроков выживут в бункере
          </p>
        </div>
      </div>

      {/* Catastrophe reminder */}
      <div className="glass-panel border border-green-900/20 rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <div className="text-2xl">☢️</div>
          <div>
            <div className="text-white font-bold text-sm">{room.catastrophe.name}</div>
            <div className="text-gray-500 text-xs font-mono mt-1">
              Срок изоляции: {room.catastrophe.duration} | Мест в бункере: {room.settings.bunkerCapacity}
            </div>
          </div>
        </div>
      </div>

      {/* Survivors */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <div className="text-green-400 text-xs font-mono tracking-widest uppercase">
            Выжившие ({survivors.length})
          </div>
        </div>
        <div className="space-y-2">
          {survivors.map((player, idx) => (
            <div key={player.id} className="glass-panel border border-green-500/30 bg-green-950/10 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center text-green-400 font-bold">
                  {idx + 1}
                </div>
                <div className="font-bold text-white">{player.name}</div>
                {player.isHost && <span className="text-gray-500 text-xs font-mono">Ведущий</span>}
              </div>
              {/* Show all revealed cards */}
              {player.cards && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {Object.entries(player.cards)
                    .filter(([_, card]) => card.revealed && card.value)
                    .map(([key, card]) => (
                      <div key={key} className="bg-black/30 border border-green-900/30 rounded-lg p-2 text-center">
                        <div className="text-gray-500 text-xs font-mono mb-0.5">{card.label}</div>
                        <div className="text-green-400 text-xs font-bold">{card.value}</div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Eliminated */}
      {eliminated.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 bg-gray-700 rounded-full" />
            <div className="text-gray-500 text-xs font-mono tracking-widest uppercase">
              Исключены ({eliminated.length})
            </div>
          </div>
          <div className="space-y-2">
            {eliminated.map((player) => (
              <div key={player.id} className="glass-panel border border-gray-800 rounded-xl p-4 opacity-60">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center text-gray-600 font-bold">
                    {player.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="font-bold text-gray-400 line-through">{player.name}</div>
                </div>
                {player.cards && (
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(player.cards)
                      .filter(([_, card]) => card.revealed && card.value)
                      .map(([key, card]) => (
                        <span key={key} className="text-xs bg-gray-900 border border-gray-800 rounded px-1.5 py-0.5 text-gray-600 font-mono">
                          {card.value}
                        </span>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Game log */}
      {room.gameLog.length > 0 && (
        <div className="glass-panel border border-gray-900 rounded-2xl p-4">
          <div className="text-gray-500 text-xs font-mono tracking-widest uppercase mb-3">Журнал игры</div>
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {room.gameLog.slice(-20).reverse().map((log, i) => (
              <div key={i} className="flex items-center gap-2 text-xs font-mono">
                <span className="text-gray-700">{new Date(log.time).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}</span>
                <span className="text-gray-500">{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        {isHost && (
          <button onClick={handleRestart} className="btn-primary flex-1">
            🔄 Начать заново
          </button>
        )}
        <button
          onClick={handleLeave}
          className="flex-1 border border-gray-700 hover:border-gray-500 text-gray-400 hover:text-white py-3 rounded-xl font-bold transition-all"
        >
          ← На главную
        </button>
      </div>
    </div>
  );
}
