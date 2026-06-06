import useStore from '../store/useStore';

export default function TopBar() {
  const { mode, setMode } = useStore();
  return (
    <header className="h-14 bg-dark-900 border-b border-dark-600 flex items-center px-6 shrink-0 no-print">
      <div className="flex items-center gap-2.5">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="text-accent">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" fill="none"/>
          <path d="M12 2.5l-2 5.5-5.5 .5 4 3.5-1.5 5.5 5-3 5 3-1.5-5.5 4-3.5-5.5-.5z" fill="currentColor" opacity="0.3"/>
        </svg>
        <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-accent-light to-accent bg-clip-text text-transparent">
          Playbook Live
        </span>
      </div>
      <div className="flex-1 flex justify-center">
        <div className="flex bg-dark-800 rounded-full p-1 border border-dark-600">
          <button
            onClick={() => setMode('prematch')}
            className={`px-6 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
              mode === 'prematch' ? 'bg-accent text-white shadow-lg shadow-accent/25' : 'text-gray-400 hover:text-white'
            }`}
          >
            Pre-Match Planning
          </button>
          <button
            onClick={() => setMode('postmatch')}
            className={`px-6 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
              mode === 'postmatch' ? 'bg-accent text-white shadow-lg shadow-accent/25' : 'text-gray-400 hover:text-white'
            }`}
          >
            Post-Match Analysis
          </button>
        </div>
      </div>
      <span className="text-xs text-gray-600 font-mono">v1.0</span>
    </header>
  );
}
