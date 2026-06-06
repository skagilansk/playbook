import OurSquadPanel from './OurSquadPanel';
import PitchCanvas from './PitchCanvas';
import OpponentPanel from './OpponentPanel';
import PlaybackBar from './PlaybackBar';
import PlayerRoleModal from './PlayerRoleModal';
import useStore from '../../store/useStore';

export default function PreMatchView() {
  const roleModalOpen = useStore((s) => s.roleModalOpen);
  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex overflow-hidden">
        <OurSquadPanel />
        <PitchCanvas />
        <OpponentPanel />
      </div>
      <PlaybackBar />
      {roleModalOpen && <PlayerRoleModal />}
    </div>
  );
}
