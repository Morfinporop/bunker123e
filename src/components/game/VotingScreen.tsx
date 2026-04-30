/**
 * Voting Screen - Players vote to eliminate someone
 */
import { useState } from 'react';
import { useGame } from '../../GameContext';

export default function VotingScreen() {
  const { room, isHost, myPlayerId, vote, endVoting } = useGame();
  const [myVote, setMyVote] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [ending, setEnding] = useState(false);

  if (!room) return null;

  const activePlayers = room.players.filter(p => !p.isEliminated);
  const myPlayer = room.players.find(p => p.id === myPlayerId);
  const hasVoted = myPlayerId ? myPlayerId in room.votes : false;

  // Count visible vote counts (without revealing who voted for whom)
  const totalVotes = Object.keys(room.votes).length;

  const handleVote = async (targetId: string) => {
    if (hasVoted || !room.votingActive || myPlayer?.isEliminated) return;
    const res = await vote(targetId);
    if (res.error) {
      setError(res.error);
    } else {
      setMyVote(targetId);
    }
  };

  const handleEndVoting = async () => {
    setEnding(true);
    const res = await endVoting();
    setEnding(false);
    if (res.error) setError(res.error);
  };

  // For host: show vote counts per player
  const voteCounts: Record<string, number> = {};
  if (isHost) {
    Object.values(room.votes).forEach(targetId => {
      voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
    });
  }

  return (
    <div className="space-y-4">
      {/* Voting header */}
      <div className="glass-panel border border-green-900/30 rounded-2xl p-6 text-center">
        <div className="text-4xl mb-3">🗳️</div>
        <h2 className="text-white font-black text-2xl mb-1">Голосование</h2>
        <p className="text-gray-500 text-sm font-mono">
          {room.votingActive
            ? 'Выберите игрока, которого нужно исключить из бункера'
            : 'Голосование завершено'}
        </p>
        <div className="mt-3 flex items-center justify-center gap-4">
          <div className="text-center">
            <div className="text-green-400 font-black text-2xl">{totalVotes}</div>
            <div className="text-gray-600 text-xs font-mono">проголосовало</div>
          </div>
          <div className="w-px h-8 bg-gray-800" />
          <div className="text-center">
            <div className="text-gray-400 font-black text-2xl">{activePlayers.length}</div>
            <div className="text-gray-600 text-xs font-mono">всего игроков</div>
          </div>
          <div className="w-px h-8 bg-gray-800" />
          <div className="text-center">
            <div className="text-white font-black text-2xl">{room.settings.bunkerCapacity}</div>
            <div className="text-gray-600 text-xs font-mono">мест в бункере</div>
          </div>
        </div>
      </div>

      {/* Candidates */}
      <div className="space-y-2">
        <div className="text-gray-400 text-xs font-mono tracking-widest uppercase mb-3">
          {myPlayer?.isEliminated ? 'Голоса игроков' : 'Выберите кандидата на исключение'}
        </div>

        {activePlayers.map((player) => {
          const isMyVoteTarget = myVote === player.id || room.votes[myPlayerId || ''] === player.id;
          const voteCount = voteCounts[player.id] || 0;
          const voteBar = activePlayers.length > 0 ? (voteCount / activePlayers.length) * 100 : 0;
          const isSelf = player.id === myPlayerId;
          const canVote = room.votingActive && !hasVoted && !myPlayer?.isEliminated && !isSelf;

          return (
            <div
              key={player.id}
              onClick={() => canVote && handleVote(player.id)}
              className={`glass-panel border rounded-xl p-4 flex items-center gap-4 transition-all duration-200 ${
                isMyVoteTarget
                  ? 'border-green-500/60 bg-green-950/20 shadow-[0_0_15px_rgba(34,197,94,0.1)]'
                  : canVote
                    ? 'border-gray-800 hover:border-green-900/60 hover:bg-green-950/10 cursor-pointer'
                    : 'border-gray-900 cursor-default'
              } ${isSelf ? 'opacity-50' : ''}`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${
                isMyVoteTarget ? 'bg-green-500/20 text-green-400' : 'bg-gray-800 text-gray-300'
              }`}>
                {player.name.charAt(0).toUpperCase()}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-white font-bold text-sm">{player.name}</span>
                  {isSelf && <span className="text-gray-500 text-xs font-mono">(вы)</span>}
                  {isMyVoteTarget && <span className="text-green-400 text-xs font-mono">✓ ваш голос</span>}
                </div>

                {/* Revealed cards summary */}
                {player.cards && (
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(player.cards)
                      .filter(([_, card]) => card.revealed && card.value)
                      .slice(0, 3)
                      .map(([key, card]) => (
                        <span key={key} className="text-xs bg-gray-900 border border-gray-800 rounded px-1.5 py-0.5 text-gray-400 font-mono">
                          {card.value}
                        </span>
                      ))}
                    {player.cards && Object.values(player.cards).filter(c => !c.revealed).length > 0 && (
                      <span className="text-xs text-gray-700 font-mono">
                        +{Object.values(player.cards).filter(c => !c.revealed).length} скрыто
                      </span>
                    )}
                  </div>
                )}

                {/* Vote bar (host only) */}
                {isHost && (
                  <div className="mt-2">
                    <div className="flex justify-between items-center mb-0.5">
                      <span className="text-gray-600 text-xs font-mono">{voteCount} голос{voteCount === 1 ? '' : voteCount < 5 ? 'а' : 'ов'}</span>
                    </div>
                    <div className="h-1 bg-gray-900 rounded-full">
                      <div
                        className="h-full bg-green-500 rounded-full transition-all duration-500"
                        style={{ width: `${voteBar}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {isMyVoteTarget && (
                <div className="text-green-500 text-xl">✓</div>
              )}

              {!isHost && !isMyVoteTarget && canVote && (
                <div className="text-gray-700 text-sm">→</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Status */}
      {hasVoted && !isHost && (
        <div className="glass-panel border border-green-900/30 rounded-xl p-4 text-center">
          <div className="text-green-400 font-mono text-sm">Ваш голос принят</div>
          <div className="text-gray-600 text-xs font-mono mt-1">
            Проголосовало: {totalVotes} из {activePlayers.length}
          </div>
        </div>
      )}

      {myPlayer?.isEliminated && (
        <div className="glass-panel border border-gray-800 rounded-xl p-4 text-center">
          <div className="text-gray-500 font-mono text-sm">Вы исключены и не можете голосовать</div>
        </div>
      )}

      {error && (
        <div className="border border-red-900/50 bg-red-950/20 rounded-xl p-3 text-red-400 text-sm font-mono">
          {error}
        </div>
      )}

      {/* Host end voting */}
      {isHost && (
        <div className="glass-panel border border-green-500/20 rounded-xl p-4">
          <button
            onClick={handleEndVoting}
            disabled={ending}
            className="btn-primary w-full"
          >
            {ending ? 'Подсчёт...' : '⚖️ Завершить голосование и объявить результат'}
          </button>
          <p className="text-gray-600 text-xs font-mono mt-2 text-center">
            Проголосовали {totalVotes} из {activePlayers.length} игроков
          </p>
        </div>
      )}
    </div>
  );
}
