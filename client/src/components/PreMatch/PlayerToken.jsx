import { Group, Circle, Text, Rect } from 'react-konva';
import { useRef, useEffect, useState } from 'react';
import useStore from '../../store/useStore';
import { pctToPixel, pixelToPct } from '../../lib/pitchUtils';

function getAccentColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ef4444';
}

function isColorLight(colorStr) {
  if (!colorStr) return false;
  let hex = colorStr.trim();
  if (hex.startsWith('rgb')) {
    const rgb = hex.match(/\d+/g);
    if (rgb && rgb.length >= 3) {
      const r = parseInt(rgb[0], 10);
      const g = parseInt(rgb[1], 10);
      const b = parseInt(rgb[2], 10);
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
    }
  }
  if (!hex.startsWith('#')) {
    const lightNames = ['white', 'yellow', 'lime', 'cyan', 'lightgray', 'silver'];
    return lightNames.includes(hex.toLowerCase());
  }
  let c = hex.substring(1);
  if (c.length === 3) {
    c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  }
  if (c.length !== 6) return false;
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.65;
}

const TOKEN_R = 18;

export default function PlayerToken({ player, isOpponent = false }) {
  const groupRef = useRef(null);
  const updatePlayer = useStore((s) => s.updatePlayer);
  const updateOpponentPlayer = useStore((s) => s.updateOpponentPlayer);
  const activeTool = useStore((s) => s.activeTool);
  const openRoleModal = useStore((s) => s.openRoleModal);
  const setSelectedPlayer = useStore((s) => s.setSelectedPlayer);
  const [accentColor, setAccentColor] = useState(getAccentColor);

  // Re-read CSS variable whenever it changes
  useEffect(() => {
    const observer = new MutationObserver(() => setAccentColor(getAccentColor()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    return () => observer.disconnect();
  }, []);

  const { px, py } = pctToPixel(player.x, player.y);
  const intensity = useStore((s) => s.intensity);
  const isDraggable = activeTool === 'select';

  // Mock fatigue calculation based on intensity
  const getFatigueLevel = () => {
    if (isOpponent) return 100;
    if (intensity === 'High') return 65;
    if (intensity === 'Medium') return 85;
    return 95;
  };
  const fatigue = getFatigueLevel();

  const handleDragEnd = (e) => {
    const pos = pixelToPct(e.target.x(), e.target.y());
    if (isOpponent) {
      updateOpponentPlayer?.(player.id, { x: pos.x, y: pos.y });
    } else {
      updatePlayer(player.id, { x: pos.x, y: pos.y });
    }
  };

  const handleClick = () => {
    if (activeTool === 'select') {
      setSelectedPlayer(player.id);
      openRoleModal(player.id);
    }
  };

  // Dynamic contrast color for opponent: if our team is red, opponent is blue. Else opponent is red.
  const opponentColor = accentColor === '#ef4444' ? '#3b82f6' : '#ef4444';
  const mainColor = player.color || (isOpponent ? opponentColor : accentColor);
  const nameWidth = player.name.length * 6.5 + 8;
  
  // Calculate form aura
  const isTargetMan = player.role === 'Target Forward' || player.role === 'Poacher';
  const isOnFire = !isOpponent && player.recentRating != null && player.recentRating >= 8.0;
  const isPoorForm = !isOpponent && player.recentRating != null && player.recentRating <= 5.5;
  const glowColor = isOnFire ? '#facc15' : (isPoorForm ? '#ef4444' : `${mainColor}33`);

  // Contrast text color for jersey number
  const textColor = isColorLight(mainColor) ? '#000000' : '#ffffff';

  return (
    <Group
      ref={groupRef}
      x={px}
      y={py}
      draggable={isDraggable}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      onTap={handleClick}
    >
      {/* Form Aura / Glow effect */}
      {(isOnFire || isPoorForm) && (
        <Circle radius={TOKEN_R + 6} fill="transparent" stroke={glowColor} strokeWidth={3} dash={[4, 4]} opacity={0.8} />
      )}
      <Circle radius={TOKEN_R + 4} fill="transparent" stroke={`${mainColor}33`} strokeWidth={4} />
      {/* Main circle */}
      <Circle
        radius={TOKEN_R}
        fill={mainColor}
        stroke="rgba(255,255,255,0.85)"
        strokeWidth={2}
        shadowColor={mainColor}
        shadowBlur={12}
        shadowOffsetY={2}
        shadowOpacity={0.5}
      />
      {/* Jersey number */}
      <Text
        text={String(player.number || '')}
        fontSize={13}
        fontFamily="Inter"
        fontStyle="bold"
        fill={textColor}
        align="center"
        verticalAlign="middle"
        width={TOKEN_R * 2}
        height={TOKEN_R * 2}
        offsetX={TOKEN_R}
        offsetY={TOKEN_R}
      />
      {/* Name background */}
      <Rect
        x={-nameWidth / 2}
        y={TOKEN_R + 4}
        width={nameWidth}
        height={16}
        fill="rgba(0,0,0,0.65)"
        cornerRadius={4}
      />
      {/* Name label */}
      <Text
        text={player.name}
        fontSize={10}
        fontFamily="Inter"
        fontStyle="600"
        fill="white"
        align="center"
        width={nameWidth}
        offsetX={nameWidth / 2}
        y={TOKEN_R + 6}
      />
      {/* Fatigue Bar */}
      {!isOpponent && (
        <Group x={-15} y={TOKEN_R + 25}>
          <Rect width={30} height={3} fill="#1a1a1a" cornerRadius={1.5} />
          <Rect 
            width={30 * (fatigue / 100)} 
            height={3} 
            fill={fatigue < 70 ? '#ef4444' : '#10b981'} 
            cornerRadius={1.5} 
          />
        </Group>
      )}
    </Group>
  );
}

