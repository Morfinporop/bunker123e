/**
 * Host Panel - Full game master control panel
 * All controls for managing the game in real-time
 */
import { useState } from 'react';
import { useGame } from '../../GameContext';
import { CATASTROPHES_DATA } from '../../types';

export default function HostPanel() {
  const {
    room, startTimer, stopTimer, startVoting, endVoting,
    nextRound, setPhase, changeCatastrophe, reassignCards,
    restartGame, eliminatePlayer, restorePlayer, kickPlayer
  } = useGame();

  const [activeTab, setActiveTab] = useState<'control' | 'players' | 'settings'>('control');
  const [error, setError] = useState('');
  const [customTimer, setCustomTimer] = useState(120);

  if (!room) return null;

  const act = async (fn: () => Promise<{ error?: string }>) => {
    setError('');
    const res = await fn();
    if (res?.error) setError(res.error);
  };

  const activePlayers = room.players.filter(p => !p.isEliminated);
  const eliminatedPlayers = room.players.filter(p => p.isEliminated);

  return (
    <div className="glass-panel border border-green-500/20 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="border-b border-green-900/30 px-4 py-3 bg-green-950/20">
        <div className="text-green-400 text-xs font-mono tracking-widest uppercase">⚙ Панель ведущего</div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-900">
        {(['control', 'players', 'settings'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 text-xs font-mono transition-all ${
              activeTab === tab
                ? 'text-green-400 border-b border-green-500 bg-green-950/10'
                : 'text-gray-600 hover:text-gray-400'
            }`}
          >
            {tab === 'control' ? 'Управление' : tab === 'players' ? 'Игроки' : 'Настройки'}
          </button>
        ))}
      </div>

      <div className="p-4 space-y-3">
        {error && (
          <div className="border border-red-900/50 bg-red-950/20 rounded-lg px-3 py-2 text-red-400 text-xs font-mono">
            {error}
          </div>
        )}

        {/* CONTROL TAB */}
        {activeTab === 'control' && (
          <div className="space-y-3">
            {/* Current phase info */}
            <div className="bg-black/40 border border-gray-900 rounded-xl p-3 text-center">
              <div className="text-gray-500 text-xs font-mono uppercase tracking-wider mb-1">Текущая фаза</div>
              <div className="text-green-400 font-bold text-sm capitalize">
                {room.phase === 'catastrophe' ? 'Катастрофа' :
                 room.phase === 'game' ? `Игра • Раунд ${room.round}` :
                 room.phase === 'voting' ? 'Голосование' :
                 room.phase === 'results' ? 'Итоги' : room.phase}
              </div>
            </div>

            {/* Phase navigation */}
            <div className="space-y-1">
              <div className="text-gray-600 text-xs font-mono mb-2">Переход к фазе:</div>
              {[
                { id: 'catastrophe', label: '☢️ Катастрофа' },
                { id: 'game', label: '🎮 Игра' },
                { id: 'voting', label: '🗳️ Голосование' },
                { id: 'results', label: '🏆 Итоги' }
              ].map(p => (
                <button
                  key={p.id}
                  onClick={() => act(() => setPhase(p.id))}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono transition-all border ${
                    room.phase === p.id
                      ? 'border-green-500/50 bg-green-950/20 text-green-400'
                      : 'border-gray-800 hover:border-gray-700 text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {p.label}
                  {room.phase === p.id && <span className="ml-2 text-green-500">●</span>}
                </button>
              ))}
            </div>

            {/* Timer controls */}
            <div className="border-t border-gray-900 pt-3">
              <div className="text-gray-600 text-xs font-mono mb-2">Таймер:</div>
              <div className="flex gap-2 mb-2">
                {[60, 90, 120, 180, 300].map(t => (
                  <button
                    key={t}
                    onClick={() => setCustomTimer(t)}
                    className={`flex-1 py-1 text-xs font-mono rounded border transition-all ${
                      customTimer === t
                        ? 'border-green-500/50 text-green-400 bg-green-950/20'
                        : 'border-gray-800 text-gray-600 hover:text-gray-400'
                    }`}
                  >
                    {Math.floor(t/60)}:{String(t%60).padStart(2,'0')}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => act(() => startTimer(customTimer))}
                  className="py-2 text-xs font-mono border border-green-900/40 hover:border-green-500 bg-green-950/10 hover:bg-green-950/20 text-green-400 rounded-lg transition-all"
                >
                  ▶ Старт
                </button>
                <button
                  onClick={() => act(stopTimer)}
                  className="py-2 text-xs font-mono border border-gray-800 hover:border-gray-600 text-gray-500 hover:text-gray-300 rounded-lg transition-all"
                >
                  ■ Стоп
                </button>
              </div>
            </div>

            {/* Round control */}
            {room.phase === 'game' && (
              <div className="border-t border-gray-900 pt-3">
                <button
                  onClick={() => act(nextRound)}
                  className="w-full py-2 text-xs font-mono border border-green-900/40 hover:border-green-500 text-green-400 rounded-lg transition-all"
                >
                  → Следующий раунд
                </button>
              </div>
            )}

            {/* Voting controls */}
            <div className="border-t border-gray-900 pt-3 space-y-2">
              <button
                onClick={() => act(startVoting)}
                className="w-full py-2 text-xs font-mono border border-green-900/40 hover:border-green-500 text-green-400 rounded-lg transition-all"
              >
                🗳️ Начать голосование
              </button>
              {room.votingActive && (
                <button
                  onClick={() => act(endVoting)}
                  className="w-full py-2 text-xs font-mono border border-green-500/40 bg-green-950/20 text-green-400 rounded-lg transition-all"
                >
                  ⚖️ Завершить + исключить
                </button>
              )}
            </div>

            {/* Restart */}
            <div className="border-t border-gray-900 pt-3">
              <button
                onClick={() => act(restartGame)}
                className="w-full py-2 text-xs font-mono border border-gray-800 hover:border-gray-600 text-gray-500 hover:text-gray-300 rounded-lg transition-all"
              >
                🔄 Перезапустить игру
              </button>
            </div>

            {/* Voting status */}
            {room.votingActive && (
              <div className="bg-green-950/20 border border-green-900/40 rounded-lg p-2 text-center">
                <div className="text-green-400 text-xs font-mono animate-pulse">
                  ● Голосование активно
                </div>
                <div className="text-gray-500 text-xs font-mono">
                  {Object.keys(room.votes).length}/{activePlayers.length} голосов
                </div>
              </div>
            )}
          </div>
        )}

        {/* PLAYERS TAB */}
        {activeTab === 'players' && (
          <div className="space-y-2">
            <div className="text-gray-600 text-xs font-mono mb-2">
              Активных: {activePlayers.length} | Исключено: {eliminatedPlayers.length}
            </div>

            {room.players.map((player) => (
              <div key={player.id} className={`border rounded-xl p-3 transition-all ${
                player.isEliminated ? 'border-gray-900 opacity-50' : 'border-gray-800'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded bg-gray-800 flex items-center justify-center text-xs text-gray-400">
                    {player.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-xs font-bold truncate">{player.name}</div>
                    <div className="text-gray-600 text-xs font-mono">
                      {player.isHost ? 'Ведущий' : player.isEliminated ? 'Исключён' : 'Игрок'}
                      {!player.connected && ' • офлайн'}
                    </div>
                  </div>
                </div>

                {/* Votes received */}
                {room.votingActive && (() => {
                  const voteCount = Object.values(room.votes).filter(v => v === player.id).length;
                  return voteCount > 0 ? (
                    <div className="text-green-400 text-xs font-mono mb-2">Голосов: {voteCount}</div>
                  ) : null;
                })()}

                {/* Cards summary */}
                {player.cards && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {Object.entries(player.cards).map(([key, card]) => (
                      <span key={key} className={`text-xs px-1.5 py-0.5 rounded border font-mono ${
                        card.revealed ? 'border-green-900/40 text-green-400 bg-green-950/20' : 'border-gray-900 text-gray-700'
                      }`} title={card.revealed ? card.value || '' : 'Скрыто'}>
                        {card.label.slice(0,3)}
                      </span>
                    ))}
                  </div>
                )}

                {/* Actions */}
                {!player.isHost && (
                  <div className="flex gap-1">
                    {!player.isEliminated ? (
                      <button
                        onClick={() => act(() => eliminatePlayer(player.id))}
                        className="flex-1 py-1 text-xs font-mono border border-red-900/30 hover:border-red-600 text-red-400/60 hover:text-red-400 rounded transition-all"
                      >
                        Исключить
                      </button>
                    ) : (
                      <button
                        onClick={() => act(() => restorePlayer(player.id))}
                        className="flex-1 py-1 text-xs font-mono border border-green-900/30 hover:border-green-600 text-green-400/60 hover:text-green-400 rounded transition-all"
                      >
                        Вернуть
                      </button>
                    )}
                    <button
                      onClick={() => act(() => reassignCards(player.id))}
                      className="flex-1 py-1 text-xs font-mono border border-gray-800 hover:border-gray-600 text-gray-600 hover:text-gray-300 rounded transition-all"
                    >
                      🎲 Карты
                    </button>
                    <button
                      onClick={() => act(() => kickPlayer(player.id))}
                      className="py-1 px-2 text-xs font-mono border border-gray-900 hover:border-red-900 text-gray-700 hover:text-red-600 rounded transition-all"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="space-y-3">
            <div>
              <div className="text-gray-500 text-xs font-mono mb-2">Текущая катастрофа:</div>
              <div className="text-white text-sm font-bold mb-2">{room.catastrophe.name}</div>
              <select
                onChange={e => act(() => changeCatastrophe(e.target.value))}
                value={room.settings.catastropheId}
                className="input-field w-full text-xs"
              >
                {CATASTROPHES_DATA.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="border-t border-gray-900 pt-3">
              <div className="text-gray-500 text-xs font-mono mb-2">Информация о комнате:</div>
              <div className="space-y-1">
                {[
                  { label: 'Код комнаты', value: room.code },
                  { label: 'Игроков', value: `${room.players.length}/${room.settings.maxPlayers}` },
                  { label: 'Мест в бункере', value: room.settings.bunkerCapacity },
                  { label: 'Раунд', value: room.round },
                  { label: 'Голосование', value: room.votingActive ? 'Активно' : 'Неактивно' },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between py-1 border-b border-gray-900">
                    <span className="text-gray-600 text-xs font-mono">{item.label}</span>
                    <span className="text-gray-300 text-xs font-mono font-bold">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Game log */}
            {room.gameLog.length > 0 && (
              <div className="border-t border-gray-900 pt-3">
                <div className="text-gray-600 text-xs font-mono mb-2">Последние события:</div>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {room.gameLog.slice(-10).reverse().map((log, i) => (
                    <div key={i} className="text-xs font-mono text-gray-600">
                      <span className="text-gray-800">{new Date(log.time).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="ml-2">{log.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
