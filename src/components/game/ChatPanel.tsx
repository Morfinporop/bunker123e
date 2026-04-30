/**
 * Chat Panel - Real-time chat for all players
 */
import { useState, useEffect, useRef } from 'react';
import { useGame } from '../../GameContext';

export default function ChatPanel() {
  const { chatMessages, sendChat, room, myPlayerId } = useGame();
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    sendChat(message.trim());
    setMessage('');
  };

  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="glass-panel border border-green-900/20 rounded-2xl overflow-hidden flex flex-col" style={{ height: '500px' }}>
      {/* Header */}
      <div className="border-b border-gray-900 px-4 py-3 flex items-center gap-2">
        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
        <span className="text-gray-400 text-xs font-mono tracking-wider uppercase">Чат комнаты</span>
        <span className="ml-auto text-gray-700 text-xs font-mono">#{room?.code}</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {chatMessages.length === 0 && (
          <div className="text-center text-gray-700 text-xs font-mono mt-8">
            Начните обсуждение...
          </div>
        )}
        {chatMessages.map((msg, i) => {
          const isMe = msg.playerId === myPlayerId;
          return (
            <div key={i} className={`flex flex-col gap-0.5 ${isMe ? 'items-end' : 'items-start'}`}>
              <div className="flex items-baseline gap-2">
                <span className={`text-xs font-bold font-mono ${isMe ? 'text-green-400' : 'text-gray-400'}`}>
                  {isMe ? 'Вы' : msg.playerName}
                </span>
                <span className="text-gray-700 text-xs font-mono">{formatTime(msg.time)}</span>
              </div>
              <div className={`max-w-[85%] px-3 py-2 rounded-xl text-sm ${
                isMe
                  ? 'bg-green-950/40 border border-green-900/40 text-green-100'
                  : 'bg-gray-900/60 border border-gray-800 text-gray-300'
              }`}>
                {msg.message}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-900 p-3">
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Сообщение..."
            className="flex-1 bg-black/60 border border-gray-800 hover:border-gray-700 focus:border-green-900 rounded-lg px-3 py-2 text-white text-xs font-mono outline-none transition-colors placeholder:text-gray-700"
            maxLength={200}
          />
          <button
            type="submit"
            disabled={!message.trim()}
            className="border border-green-900/40 hover:border-green-500 bg-green-950/20 hover:bg-green-950/40 text-green-400 px-3 py-2 rounded-lg transition-all text-xs disabled:opacity-30 disabled:cursor-not-allowed"
          >
            →
          </button>
        </form>
      </div>
    </div>
  );
}
