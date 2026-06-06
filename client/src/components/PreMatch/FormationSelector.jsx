import { useState } from 'react';
import useStore from '../../store/useStore';

const formationOptions = ['4-3-3', '4-4-2', '3-5-2', '4-2-3-1', '5-3-2'];

export default function FormationSelector({ isOpponent = false }) {
  const { formation, setFormation, setOpponentFormation } = useStore();
  
  // For now, opponent doesn't store its "current formation name" as a string in the store, 
  // so we might need to track it locally or just let it be stateless for this select.
  const [localOpponentFormation, setLocalOpponentFormation] = useState('4-4-2');

  const currentVal = isOpponent ? localOpponentFormation : formation;
  const accentClass = isOpponent ? 'focus:border-red-500' : 'focus:border-accent';
  const labelColor = isOpponent ? 'text-red-400' : 'text-gray-400';

  const handleChange = (val) => {
    if (isOpponent) {
      setLocalOpponentFormation(val);
      setOpponentFormation(val);
    } else {
      setFormation(val);
    }
  };

  return (
    <div className="flex items-center gap-2 bg-dark-800 rounded-lg px-3 py-1.5 border border-dark-600">
      <span className={`text-xs font-medium ${labelColor}`}>{isOpponent ? 'OPP' : 'OUR'}</span>
      <select
        value={currentVal}
        onChange={(e) => handleChange(e.target.value)}
        className={`bg-dark-700 text-white text-sm font-semibold rounded-md px-2 py-1 border border-dark-600
                   focus:outline-none cursor-pointer ${accentClass}`}
      >
        {formationOptions.map((f) => (
          <option key={f} value={f}>{f}</option>
        ))}
      </select>
    </div>
  );
}

