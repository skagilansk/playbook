import React, { useRef, useState } from 'react';
import { Group, Circle, Text, Rect } from 'react-konva';
import { useBoardStore } from '../store/useBoardStore';
import { usePlaybackStore } from '../store/usePlaybackStore';
import { percentToPx, pxToPercent } from '../utils/normalize';
import { useThrottle } from '../hooks/useThrottle';

const RADIUS = 15;

const Player = ({ player, dimensions, disabled }) => {
  const { updatePlayerPosition, lockPlayer, unlockPlayer, socket } = useBoardStore();
  const { isRecording, recordFrame } = usePlaybackStore();
  const groupRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const x = percentToPx(player.x, dimensions.width);
  const y = percentToPx(player.y, dimensions.height);

  const isLockedByOther = player.lockedBy && player.lockedBy !== socket?.id;

  const fill       = player.team === 'red'  ? '#dc2626' : '#2563eb';
  const fillLight  = player.team === 'red'  ? '#ef4444' : '#3b82f6';
  const shadowCol  = player.team === 'red'  ? '#ef4444' : '#3b82f6';

  const throttleEmit = useThrottle((xPct, yPct) => {
    updatePlayerPosition(player.id, xPct, yPct, true);
    if (isRecording) {
      recordFrame(useBoardStore.getState().players, useBoardStore.getState().drawings);
    }
  }, 33);

  const handleDragStart = () => {
    if (disabled || isLockedByOther) return;
    setIsDragging(true);
    lockPlayer(player.id);
  };

  const handleDragMove = (e) => {
    if (disabled || isLockedByOther) return;
    const xPct = pxToPercent(e.target.x(), dimensions.width);
    const yPct = pxToPercent(e.target.y(), dimensions.height);
    throttleEmit(xPct, yPct);
  };

  const handleDragEnd = (e) => {
    if (disabled || isLockedByOther) return;
    setIsDragging(false);
    const xPct = pxToPercent(e.target.x(), dimensions.width);
    const yPct = pxToPercent(e.target.y(), dimensions.height);
    updatePlayerPosition(player.id, xPct, yPct, true);
    if (isRecording) {
      recordFrame(useBoardStore.getState().players, useBoardStore.getState().drawings);
    }
    unlockPlayer(player.id);
  };

  // Short name for under-token label (last name only)
  const shortName = (player.name || '').split(' ').slice(-1)[0];

  return (
    <Group
      x={x}
      y={y}
      draggable={!disabled && !isLockedByOther}
      onDragStart={handleDragStart}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
      ref={groupRef}
      opacity={isLockedByOther ? 0.45 : 1}
    >
      {/* Glow ring when dragging */}
      {isDragging && (
        <Circle
          radius={RADIUS + 5}
          fill={shadowCol}
          opacity={0.25}
        />
      )}

      {/* Main token circle */}
      <Circle
        radius={RADIUS}
        fill={isDragging ? fillLight : fill}
        stroke="#ffffff"
        strokeWidth={isDragging ? 2.5 : 1.8}
        shadowColor={shadowCol}
        shadowBlur={isDragging ? 16 : 6}
        shadowOpacity={0.6}
      />

      {/* Jersey number */}
      <Text
        text={player.label}
        fontSize={player.label.length > 1 ? 9 : 11}
        fontFamily="'Inter', 'Arial', sans-serif"
        fontStyle="bold"
        fill="white"
        align="center"
        verticalAlign="middle"
        width={RADIUS * 2}
        height={RADIUS * 2}
        x={-RADIUS}
        y={-RADIUS}
      />

      {/* Player name label below token */}
      <Rect
        x={-22}
        y={RADIUS + 2}
        width={44}
        height={13}
        fill="rgba(0,0,0,0.55)"
        cornerRadius={3}
      />
      <Text
        text={shortName}
        fontSize={8}
        fontFamily="'Inter', 'Arial', sans-serif"
        fill="rgba(255,255,255,0.92)"
        align="center"
        width={44}
        height={13}
        x={-22}
        y={RADIUS + 2}
        verticalAlign="middle"
      />
    </Group>
  );
};

export default Player;
