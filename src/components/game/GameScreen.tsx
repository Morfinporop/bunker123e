/**
 * Game Screen - Main gameplay with card reveals, timer, and player management
 */
import { useState, useEffect } from 'react';
import { useGame } from '../../GameContext';
import { Player, PlayerCards } from '../../types';

const CARD_ORDER = ['profession', 'health', 'hobby', 'luggage', 'phobia', 'skill', 'biology', 'extra'] as const;
type CardKey = typeof CARD_ORDER[number];

const CARD_ICONS: Record<CardKey, string> = {
  profession: '💼',
  health: '❤️',
  hobby: '🎯',
  luggage: '🎒',
  phobia: '😨',
  skill: '⚡',
  biology: '🧬',
  extra: '🔮'
};

function TimerDisplay({ timerEndAt, timerDuration }: { timerEndAt: number | null; timerDuration: number | null }) {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (!timerEndAt) { setTimeLeft(0); return; }
    const update = () => {
      const left = Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000));
      setTimeLeft(left);
    };
    update();
    const id = setInterval(update, 100);
    return () => clearInterval(id);
  }, [timerEndAt]);

  if (!timerEndAt) return null;

  const total = timerDuration || 120;
  const pct = (timeLeft / total) * 100;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const isUrgent = timeLeft <= 15;

  return (
    <div className="glass-panel border border-green-900/30 rounded-xl p-4 mb-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-400 text-xs font-mono uppercase tracking-wider">Таймер раунда</span>
        <span className={`text-2xl font-black font-mono ${isUrgent ? 'text-red-400 animate-pulse' : 'text-green-400'}`}>
          {mins}:{String(secs).padStart(2, '0')}
        </span>
      </div>
      <div className="h-1.5 bg-gray-900 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${isUrgent ? 'bg-red-500' : 'bg-green-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function PlayerCard({ player, isMe, isHost, isSpeaker }: { player: Player; isMe: boolean; isHost: boolean; isSpeaker: boolean }) {
  const { revealCard, revealAllCards, eliminatePlayer, restorePlayer, setSpeaker, playerRevealCard } = useGame();
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  const cards = player.cards;
  if (!cards) return null;

  const revealedCount = Object.values(cards).filter(c => c.revealed).length;

  const handleRevealCard = async (cardKey: string) => {
    if (isHost) {
      await revealCard(player.id, cardKey);
    } else if (isMe) {
      await playerRevealCard(cardKey);
    }
  };

  return (
    <div className={`glass-panel rounded-2xl border transition-all duration-300 ${
      isSpeaker ? 'border-green-500/60 shadow-[0_0_20px_rgba(34,197,94,0.15)]' : 
      player.isEliminated ? 'border-gray-800 opacity-50' : 'border-green-900/30'
    }`}>
      {/* Player header */}
      <div className={`px-4 py-3 border-b ${isSpeaker ? 'border-green-900/50' : 'border-gray-900'} flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm ${
            player.isEliminated ? 'bg-gray-900 text-gray-600' :
            isSpeaker ? 'bg-green-500/20 text-green-400' : 'bg-gray-800 text-gray-300'
          }`}>
            {player.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-bold ${player.isEliminated ? 'line-through text-gray-600' : 'text-white'}`}>
                {player.name}
              </span>
              {isMe && <span className="text-green-500/60 text-xs font-mono">(вы)</span>}
              {isSpeaker && <span className="text-green-400 text-xs font-mono animate-pulse">● говорит</span>}
              {player.isEliminated && <span className="text-gray-600 text-xs">исключён</span>}
            </div>
            <div className="text-gray-600 text-xs font-mono">
              {revealedCount}/{Object.keys(cards).length} карт открыто
            </div>
          </div>
        </div>
        {isHost && (
          <div className="flex gap-1">
            {!player.isHost && (
              <>
                <button
                  onClick={() => setSpeaker(player.id)}
                  title="Сделать говорящим"
                  className="text-xs px-2 py-1 border border-green-900/40 hover:border-green-500 rounded text-green-400/60 hover:text-green-400 transition-all font-mono"
                >
                  🎤
                </button>
                {!player.isEliminated ? (
                  <button
                    onClick={() => eliminatePlayer(player.id)}
                    title="Исключить"
                    className="text-xs px-2 py-1 border border-red-900/30 hover:border-red-600 rounded text-red-400/60 hover:text-red-400 transition-all font-mono"
                  >
                    ✕
                  </button>
                ) : (
                  <button
                    onClick={() => restorePlayer(player.id)}
                    title="Восстановить"
                    className="text-xs px-2 py-1 border border-green-900/30 hover:border-green-500 rounded text-green-400/60 hover:text-green-400 transition-all font-mono"
                  >
                    ↩
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Cards grid */}
      <div className="p-3 grid grid-cols-4 gap-2">
        {CARD_ORDER.map((cardKey) => {
          const card = (cards as PlayerCards)[cardKey];
          const isExpanded = expandedCard === cardKey;
          const canReveal = !card.revealed && (isHost || isMe) && !player.isEliminated;

          return (
            <div
              key={cardKey}
              onClick={() => {
                if (card.revealed) {
                  setExpandedCard(isExpanded ? null : cardKey);
                } else if (canReveal) {
                  handleRevealCard(cardKey);
                }
              }}
              className={`relative rounded-lg p-2 border text-center transition-all duration-200 cursor-pointer select-none ${
                card.revealed
                  ? 'border-green-900/40 bg-green-950/20 hover:border-green-500/50'
                  : canReveal
                    ? 'border-gray-700 bg-gray-900/50 hover:border-green-500/40 hover:bg-green-950/10'
                    : 'border-gray-900 bg-gray-950/30 cursor-default'
              }`}
            >
              <div className="text-lg mb-0.5">{CARD_ICONS[cardKey]}</div>
              <div className="text-xs text-gray-500 font-mono truncate">{card.label}</div>
              {card.revealed && card.value ? (
                <div className="text-green-400 text-xs font-bold mt-0.5 truncate" title={card.value}>
                  {card.value}
                </div>
              ) : (
                <div className="text-gray-700 text-xs mt-0.5">
                  {canReveal ? 'раскрыть' : '???'}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Host: Reveal all */}
      {isHost && !player.isEliminated && (
        <div className="px-3 pb-3">
          <button
            onClick={() => revealAllCards(player.id)}
            className="w-full text-xs py-1.5 border border-gray-800 hover:border-green-900 text-gray-500 hover:text-green-400 rounded-lg transition-all font-mono"
          >
            Открыть все карты
          </button>
        </div>
      )}
    </div>
  );
}

export default function GameScreen() {
  const { room, isHost, myPlayerId } = useGame();
  if (!room) return null;

  const activePlayers = room.players.filter(p => !p.isEliminated);
  const eliminatedPlayers = room.players.filter(p => p.isEliminated);
  const speaker = room.players.find(p => p.id === room.currentSpeaker);
  const myPlayer = room.players.find(p => p.id === myPlayerId);

  return (
    <div className="space-y-4">
      {/* Timer */}
      <TimerDisplay timerEndAt={room.timerEndAt} timerDuration={room.timerDuration} />

      {/* Current speaker banner */}
      {speaker && (
        <div className="border border-green-500/30 bg-green-950/10 rounded-xl px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400 font-bold">
            {speaker.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="text-green-400 font-bold text-sm">{speaker.name}</div>
            <div className="text-gray-500 text-xs font-mono">сейчас говорит — раунд {room.round}</div>
          </div>
          <div className="ml-auto flex gap-0.5">
            {[0,1,2,3].map(i => (
              <div key={i} className="w-0.5 bg-green-500 rounded-full animate-bounce"
                style={{ height: `${8 + Math.random() * 12}px`, animationDelay: `${i*100}ms` }} />
            ))}
          </div>
        </div>
      )}

      {/* My cards (if player) */}
      {!isHost && myPlayer && (
        <div>
          <div className="text-gray-400 text-xs font-mono tracking-widest uppercase mb-3">Ваши карточки</div>
          <PlayerCard
            player={myPlayer}
            isMe={true}
            isHost={false}
            isSpeaker={room.currentSpeaker === myPlayerId}
          />
        </div>
      )}

      {/* All players */}
      <div>
        <div className="text-gray-400 text-xs font-mono tracking-widest uppercase mb-3">
          Выжившие ({activePlayers.length})
        </div>
        <div className="space-y-3">
          {activePlayers.filter(p => p.id !== myPlayerId || isHost).map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              isMe={player.id === myPlayerId}
              isHost={isHost}
              isSpeaker={room.currentSpeaker === player.id}
            />
          ))}
        </div>
      </div>

      {/* Eliminated */}
      {eliminatedPlayers.length > 0 && (
        <div>
          <div className="text-gray-600 text-xs font-mono tracking-widest uppercase mb-3">
            Исключены ({eliminatedPlayers.length})
          </div>
          <div className="space-y-2">
            {eliminatedPlayers.map((player) => (
              <PlayerCard
                key={player.id}
                player={player}
                isMe={player.id === myPlayerId}
                isHost={isHost}
                isSpeaker={false}
              />
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
