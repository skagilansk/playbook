import { Stage, Layer, Rect, Line, Circle, Arc, Group, Text } from 'react-konva';
import { useRef, useEffect, useCallback, useState } from 'react';
import useStore from '../../store/useStore';
import { PITCH_W, PITCH_H, MARGIN, FIELD, pctToPixel, pixelToPct } from '../../lib/pitchUtils';
import Toolbar from './Toolbar';
import FormationSelector from './FormationSelector';
import DrawingLayer from './DrawingLayer';
import PlayerToken from './PlayerToken';
import BallToken from './BallToken';
import CanvasRecorder from './CanvasRecorder';
import TacticalTabs from './TacticalTabs';
import ReplayWindow from './ReplayWindow';
import DangerMap from './DangerMap';
import PassingNetwork from './PassingNetwork';

const STRIPE_COUNT = 12;
const LINE_W = 1.5;

// Pitch field dimensions
const FX = FIELD.x, FY = FIELD.y, FW = FIELD.w, FH = FIELD.h;
const CX = FX + FW / 2, CY = FY + FH / 2;
const PA_W = FW * 0.55, PA_H = FH * 0.17;
const GA_W = FW * 0.24, GA_H = FH * 0.065;
const GOAL_W = FW * 0.16, GOAL_H = 14;

export default function PitchCanvas() {
  const stageRef = useRef(null);
  const players = useStore((s) => s.players.filter((p) => !p.isSub));
  const opponentPlayers = useStore((s) => s.opponentPlayers.filter((p) => !p.isSub));
  const activeTool = useStore((s) => s.activeTool);
  const intensity = useStore((s) => s.intensity);
  const pitchTheme = useStore((s) => s.pitchTheme);

  // Theme configuration
  const THEME_COLORS = {
    classic: { a: '#1a6b2f', b: '#1d7a35', outer: '#0f1a12', line: 'rgba(255,255,255,0.65)' },
    dark: { a: '#1c1c1c', b: '#151515', outer: '#0d0d0d', line: 'rgba(255,255,255,0.2)' },
    blueprint: { a: '#0f172a', b: '#1e293b', outer: '#020617', line: '#38bdf8' }
  };
  const colors = THEME_COLORS[pitchTheme] || THEME_COLORS.classic;

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-dark-900 overflow-hidden relative">
      
      <div className="flex items-center gap-4 mb-2 mt-4">
        <FormationSelector />
        <div style={{ width: 1, height: 24, background: '#333' }} />
        <FormationSelector isOpponent />
        <Toolbar />
        <CanvasRecorder 
          stageRef={stageRef} 
          isRecording={useStore(s => s.isRecording)} 
          onStop={(data) => {
            useStore.getState().stopRecording();
            useStore.getState().setPreviewVideo(data);
          }} 
        />
        <button 
          onClick={() => {
            if (stageRef.current) {
              const uri = stageRef.current.toDataURL({ pixelRatio: 2 });
              const a = document.createElement('a');
              a.download = `tactical_snapshot.png`;
              a.href = uri;
              a.click();
            }
          }}
          title="Download high-res snapshot of the board"
          style={{
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.15)',
            color: '#fff',
            borderRadius: 8,
            padding: '6px 12px',
            fontSize: 11,
            fontWeight: 800,
            cursor: 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: 6
          }}
        >
          📷 SNAPSHOT
        </button>
      </div>
      <div className="rounded-xl overflow-hidden shadow-2xl border border-dark-600"
           style={{ width: PITCH_W, height: PITCH_H }}>
        <Stage ref={stageRef} width={PITCH_W} height={PITCH_H}>
          {/* Grass Layer */}
          <Layer>
            {Array.from({ length: STRIPE_COUNT }).map((_, i) => {
              const sw = FW / STRIPE_COUNT;
              return (
                <Rect key={`stripe-${i}`} x={FX + i * sw} y={FY} width={sw} height={FH}
                  fill={i % 2 === 0 ? colors.a : colors.b} />
              );
            })}
            {/* Outer boundary padding fill */}
            <Rect x={0} y={0} width={PITCH_W} height={MARGIN} fill={colors.outer} />
            <Rect x={0} y={PITCH_H - MARGIN} width={PITCH_W} height={MARGIN} fill={colors.outer} />
            <Rect x={0} y={0} width={MARGIN} height={PITCH_H} fill={colors.outer} />
            <Rect x={PITCH_W - MARGIN} y={0} width={MARGIN} height={PITCH_H} fill={colors.outer} />
          </Layer>

          {/* Markings Layer */}
          <Layer>
            {/* Outer boundary */}
            <Rect x={FX} y={FY} width={FW} height={FH} stroke={colors.line} strokeWidth={LINE_W} />
            {/* Halfway line */}
            <Line points={[FX, CY, FX + FW, CY]} stroke={colors.line} strokeWidth={LINE_W} />
            {/* Center circle */}
            <Circle x={CX} y={CY} radius={FH * 0.115} stroke={colors.line} strokeWidth={LINE_W} />
            <Circle x={CX} y={CY} radius={3} fill={colors.line} />

            {/* Top penalty area */}
            <Rect x={CX - PA_W / 2} y={FY} width={PA_W} height={PA_H} stroke={colors.line} strokeWidth={LINE_W} />
            {/* Bottom penalty area */}
            <Rect x={CX - PA_W / 2} y={FY + FH - PA_H} width={PA_W} height={PA_H} stroke={colors.line} strokeWidth={LINE_W} />
            {/* Top 6-yard box */}
            <Rect x={CX - GA_W / 2} y={FY} width={GA_W} height={GA_H} stroke={colors.line} strokeWidth={LINE_W} />
            {/* Bottom 6-yard box */}
            <Rect x={CX - GA_W / 2} y={FY + FH - GA_H} width={GA_W} height={GA_H} stroke={colors.line} strokeWidth={LINE_W} />

            {/* Goals */}
            <Rect x={CX - GOAL_W / 2} y={FY - GOAL_H} width={GOAL_W} height={GOAL_H}
              stroke={colors.line} strokeWidth={1} fill="rgba(255,255,255,0.05)" />
            <Rect x={CX - GOAL_W / 2} y={FY + FH} width={GOAL_W} height={GOAL_H}
              stroke={colors.line} strokeWidth={1} fill="rgba(255,255,255,0.05)" />

            {/* Penalty spots */}
            <Circle x={CX} y={FY + PA_H * 0.7} radius={3} fill={colors.line} />
            <Circle x={CX} y={FY + FH - PA_H * 0.7} radius={3} fill={colors.line} />

            {/* Penalty arcs */}
            <Arc x={CX} y={FY + PA_H * 0.7} innerRadius={0} outerRadius={FH * 0.075}
              angle={180} rotation={0} stroke={colors.line} strokeWidth={LINE_W} fill="transparent" />
            <Arc x={CX} y={FY + FH - PA_H * 0.7} innerRadius={0} outerRadius={FH * 0.075}
              angle={180} rotation={180} stroke={colors.line} strokeWidth={LINE_W} fill="transparent" />

            {/* Corner arcs */}
            <Arc x={FX} y={FY} innerRadius={0} outerRadius={10} angle={90} rotation={0}
              stroke={colors.line} strokeWidth={LINE_W} fill="transparent" />
            <Arc x={FX + FW} y={FY} innerRadius={0} outerRadius={10} angle={90} rotation={90}
              stroke={colors.line} strokeWidth={LINE_W} fill="transparent" />
            <Arc x={FX + FW} y={FY + FH} innerRadius={0} outerRadius={10} angle={90} rotation={180}
              stroke={colors.line} strokeWidth={LINE_W} fill="transparent" />
            <Arc x={FX} y={FY + FH} innerRadius={0} outerRadius={10} angle={90} rotation={270}
              stroke={colors.line} strokeWidth={LINE_W} fill="transparent" />
          </Layer>

          {/* Drawing Layer */}
          <DrawingLayer stageRef={stageRef} />

          {/* Opponent Influence / Danger Map */}
          <DangerMap />

          {/* Passing Network */}
          <PassingNetwork />

          {/* Player Tokens Layer */}
          <Layer>
            {players.map((player) => (
              <PlayerToken key={player.id} player={player} />
            ))}
            {opponentPlayers.map((player) => (
              <PlayerToken key={player.id} player={player} isOpponent />
            ))}
            <BallToken />
          </Layer>
        </Stage>
      </div>

      <TacticalTabs />
    </div>
  );
}
