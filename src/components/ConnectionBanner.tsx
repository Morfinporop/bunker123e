import { useGame } from '../GameContext';

export default function ConnectionBanner() {
  const { connected } = useGame();

  if (connected) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-black/90 border-b border-green-900 py-2 px-4 text-center">
      <div className="flex items-center justify-center gap-2">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <span className="text-green-400 text-sm font-mono">Подключение к серверу...</span>
      </div>
    </div>
  );
}
