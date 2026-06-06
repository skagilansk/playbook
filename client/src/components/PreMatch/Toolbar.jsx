import useStore from '../../store/useStore';

const tools = [
  { id: 'select', label: 'Select', icon: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 4l7 18 3-8 8-3z"/></svg>
  )},
  { id: 'arrow', label: 'Arrow', icon: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 19L19 5M19 5H9M19 5v10"/></svg>
  )},
  { id: 'dashed', label: 'Dashed', icon: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3">
      <path d="M5 19L19 5M19 5H12M19 5v7"/></svg>
  )},
  { id: 'curved', label: 'Curved', icon: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 20Q12 4 20 12"/><path d="M17 9l3 3-3 3"/></svg>
  )},
  { id: 'eraser', label: 'Eraser', icon: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 20H7L3 16l10-10 7 7-4 4"/><path d="M6 11l7 7"/></svg>
  )},
];

export default function Toolbar() {
  const { activeTool, setActiveTool, clearDrawings, showPassingNetwork, togglePassingNetwork, showDangerMap, toggleDangerMap, pitchTheme, setPitchTheme } = useStore();

  const themes = ['classic', 'dark', 'blueprint'];
  const nextTheme = () => {
    const idx = themes.indexOf(pitchTheme);
    setPitchTheme(themes[(idx + 1) % themes.length]);
  };

  return (
    <div className="flex items-center gap-1 bg-dark-800 rounded-lg p-1 border border-dark-600">
      {tools.map((t) => (
        <button
          key={t.id}
          onClick={() => setActiveTool(t.id)}
          title={t.label}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            activeTool === t.id
              ? 'bg-accent text-white shadow-md'
              : 'text-gray-400 hover:text-white hover:bg-dark-700'
          }`}
        >
          {t.icon}
          <span className="hidden lg:inline">{t.label}</span>
        </button>
      ))}
      <div className="w-px h-5 bg-dark-600 mx-1" />
      <button
        onClick={togglePassingNetwork}
        title="Toggle Passing Network"
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
          showPassingNetwork ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-400 hover:text-white hover:bg-dark-700'
        }`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
        </svg>
        <span className="hidden lg:inline">Network</span>
      </button>
      <button
        onClick={toggleDangerMap}
        title="Toggle Opponent Danger Map"
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
          showDangerMap ? 'bg-red-600 text-white shadow-md' : 'text-gray-400 hover:text-white hover:bg-dark-700'
        }`}
      >
        <span>🔥</span>
        <span className="hidden lg:inline">Heatmap</span>
      </button>
      <div className="w-px h-5 bg-dark-600 mx-1" />
      <button
        onClick={nextTheme}
        title={`Change Theme (Current: ${pitchTheme})`}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-gray-400 hover:text-white hover:bg-dark-700 transition-all"
        style={{ textTransform: 'capitalize' }}
      >
        <span>🎨</span>
        <span className="hidden lg:inline">{pitchTheme}</span>
      </button>
      <div className="w-px h-5 bg-dark-600 mx-1" />
      <button
        onClick={clearDrawings}
        className="px-3 py-1.5 rounded-md text-xs font-medium text-gray-400 hover:text-red-400 hover:bg-dark-700 transition-all"
      >
        Clear All
      </button>
    </div>
  );
}
