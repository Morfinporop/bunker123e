/**
 * Home Page - Clean minimal design
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../GameContext';
import { BunkerIcon, PlayIcon, ArrowRightIcon } from '../components/Icons';

type View = 'main' | 'create' | 'join' | 'rules';

export default function HomePage() {
  const navigate = useNavigate();
  const { createRoom, joinRoom, connected } = useGame();
  const [view, setView] = useState<View>('main');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Create room state
  const [hostName, setHostName] = useState('');
  const [roomName, setRoomName] = useState('');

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
      roomName: roomName.trim() || `Бункер ${hostName}`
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
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-green-500/3 rounded-full blur-3xl" />
        <div className="absolute inset-0 opacity-3"
          style={{ backgroundImage: 'linear-gradient(#00ff4410 1px, transparent 1px), linear-gradient(90deg, #00ff4410 1px, transparent 1px)', backgroundSize: '80px 80px' }} />
        
        {/* Bunker silhouette background */}
        <div className="absolute bottom-0 left-0 right-0 h-96 opacity-5">
          <svg className="w-full h-full" viewBox="0 0 1200 400" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 400V200L200 100L400 150L600 50L800 150L1000 100L1200 200V400Z" fill="url(#bunker-grad)"/>
            <defs>
              <linearGradient id="bunker-grad" x1="600" y1="50" x2="600" y2="400" gradientUnits="userSpaceOnUse">
                <stop stopColor="#22c55e" stopOpacity="0.1"/>
                <stop offset="1" stopColor="#000000" stopOpacity="0"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-12">
        {/* Logo */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-4 mb-6">
            <BunkerIcon className="w-12 h-12 text-green-500" />
            <div className="h-12 w-px bg-green-900" />
            <span className="text-xs font-mono tracking-[0.5em] text-green-500/50 uppercase">Protocol-7</span>
          </div>
          <h1 className="text-7xl md:text-9xl font-black tracking-tighter mb-3">
            <span className="text-white">BUNKER</span>
            <span className="text-green-500 ml-4">7</span>
          </h1>
          <p className="text-gray-600 font-mono text-sm tracking-widest uppercase">Онлайн игра на выживание</p>
        </div>

        {/* Main view */}
        {view === 'main' && (
          <div className="w-full max-w-md space-y-4 animate-fade-in">
            <button
              onClick={() => { setView('create'); setError(''); }}
              disabled={!connected}
              className="w-full group relative overflow-hidden border border-green-500/50 bg-green-500/5 hover:bg-green-500/10 text-white font-bold py-6 px-8 rounded-xl transition-all duration-300 hover:border-green-500 hover:shadow-[0_0_30px_rgba(34,197,94,0.15)] disabled:opacity-30"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <PlayIcon className="w-5 h-5 text-green-400" />
                  <span className="tracking-wider">Создать комнату</span>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-green-400/50 group-hover:text-green-400 transition-colors" />
              </div>
            </button>

            <button
              onClick={() => { setView('join'); setError(''); }}
              disabled={!connected}
              className="w-full group relative overflow-hidden border border-gray-700 bg-white/2 hover:bg-white/5 text-white font-bold py-6 px-8 rounded-xl transition-all duration-300 hover:border-gray-500 disabled:opacity-30"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ArrowRightIcon className="w-5 h-5 text-gray-400" />
                  <span className="tracking-wider text-gray-300">Войти в комнату</span>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-gray-600 group-hover:text-gray-400 transition-colors" />
              </div>
            </button>

            {/* Rules button */}
            <button
              onClick={() => { setView('rules'); setError(''); }}
              className="w-full text-center py-3 text-gray-600 hover:text-green-500 text-sm font-mono tracking-wider transition-colors"
            >
              ПРАВИЛА ИГРЫ
            </button>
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
                <div>
                  <label className="block text-gray-400 text-xs font-mono mb-2 tracking-wider uppercase">Ваше имя *</label>
                  <input
                    value={hostName}
                    onChange={e => setHostName(e.target.value)}
                    placeholder="Ведущий"
                    className="input-field w-full"
                    maxLength={30}
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs font-mono mb-2 tracking-wider uppercase">Название комнаты (опционально)</label>
                  <input
                    value={roomName}
                    onChange={e => setRoomName(e.target.value)}
                    placeholder="Бункер выживания"
                    className="input-field w-full"
                    maxLength={40}
                  />
                </div>

                <div className="bg-black/40 border border-gray-900 rounded-lg p-3 text-xs font-mono text-gray-500">
                  <div className="flex justify-between mb-1">
                    <span>Макс. игроков:</span>
                    <span className="text-green-400">Случайно (6-12)</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span>Мест в бункере:</span>
                    <span className="text-green-400">Случайно (30-50%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Сценарий:</span>
                    <span className="text-green-400">Случайная катастрофа</span>
                  </div>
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
                    autoFocus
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

        {/* Rules view */}
        {view === 'rules' && (
          <div className="w-full max-w-2xl animate-fade-in">
            <div className="glass-panel rounded-2xl p-8 border border-green-900/30">
              <div className="flex items-center gap-3 mb-6">
                <button onClick={() => { setView('main'); setError(''); }} className="text-gray-500 hover:text-green-400 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h2 className="text-white font-bold text-xl tracking-wider">ПРАВИЛА ИГРЫ</h2>
              </div>

              <div className="space-y-6 text-gray-300 text-sm leading-relaxed">
                <div>
                  <h3 className="text-green-400 font-bold mb-2">СЦЕНАРИЙ</h3>
                  <p>Произошла глобальная катастрофа. Поверхность непригодна для жизни. Есть бункер, но мест в нём ограничено. Только самые ценные члены общества смогут выжить.</p>
                </div>

                <div>
                  <h3 className="text-green-400 font-bold mb-2">ПОДГОТОВКА</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-400">
                    <li>Каждый игрок получает 8 случайных характеристик (профессия, здоровье, хобби, багаж, фобия, навык, биология, доп. факт)</li>
                    <li>Характеристики скрыты и раскрываются постепенно в ходе игры</li>
                    <li>Ведущий управляет ходом игры через панель управления</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-green-400 font-bold mb-2">ИГРОВОЙ ПРОЦЕСС</h3>
                  <p className="mb-2">Игра проходит в Discord (голосовой канал), а браузер используется для визуальной части:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-400">
                    <li><strong className="text-white">Раунд обсуждения:</strong> Ведущий запускает таймер, игроки по очереди раскрывают карточки и аргументируют свою ценность для бункера</li>
                    <li><strong className="text-white">Обязательно:</strong> Каждый раунд игрок должен открыть минимум 1 профессию и 2 других характеристики (ведущий контролирует это в Discord)</li>
                    <li><strong className="text-white">Голосование:</strong> После обсуждения игроки голосуют за исключение одного участника</li>
                    <li><strong className="text-white">Исключение:</strong> Игрок с наибольшим числом голосов покидает бункер</li>
                    <li><strong className="text-white">Повтор:</strong> Процесс повторяется до тех пор, пока не останется нужное количество игроков</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-green-400 font-bold mb-2">РОЛЬ ВЕДУЩЕГО</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-400">
                    <li>Управляет ходом игры и переключает фазы</li>
                    <li>Запускает таймеры раундов (30, 60, 120 секунд по необходимости)</li>
                    <li>Следит за тем, чтобы игроки раскрывали нужное количество карт</li>
                    <li>Может вручную изменять характеристики игроков или перегенерировать карты</li>
                    <li>Объявляет начало голосования и завершает его</li>
                    <li>Может исключать/восстанавливать игроков вручную</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-green-400 font-bold mb-2">ПОБЕДА</h3>
                  <p>Игра завершается, когда количество выживших игроков равно количеству мест в бункере. Выжившие получают место в безопасном убежище и шанс на восстановление цивилизации.</p>
                </div>

                <div className="border-t border-gray-900 pt-4">
                  <p className="text-gray-600 text-xs font-mono">
                    Важно: Основная игра проходит в голосовом канале Discord. Браузер — это визуальная панель для управления комнатой, отображения характеристик и голосования.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
