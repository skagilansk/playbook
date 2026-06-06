/**
 * CanvasRecorder.jsx — Captures a canvas and allows downloading as video
 */
import { useState, useRef, useEffect } from 'react';

export default function CanvasRecorder({ 
  stageRef, 
  isRecording, 
  onStop 
}) {
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    if (isRecording && !recording) {
      startRecording();
    } else if (!isRecording && recording) {
      stopRecording();
    }
  }, [isRecording]);

  const startRecording = async () => {
    if (!stageRef.current) return;
    
    // Get the first canvas element from the Konva stage container
    const canvas = stageRef.current.container().querySelector('canvas');
    if (!canvas) return;

    // Use 60fps for a silky smooth tactical replay.
    const stream = canvas.captureStream(60);

    // Request microphone access for voiceover
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStream.getAudioTracks().forEach(track => stream.addTrack(track));
      mediaRecorderRef.currentAudioStream = audioStream;
    } catch (err) {
      console.warn("Microphone access denied or unavailable. Recording without audio.", err);
    }
    
    // Simplest mimetype usually works best when mixing audio and canvas video
    const mimeType = 'video/webm';

    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 3000000 // 3.0 Mbps
    });

    chunksRef.current = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeType });
      const url = URL.createObjectURL(blob);
      
      const ext = 'webm';
      const dynamicFilename = `tactical_replay.${ext}`;

      // Auto-download
      const a = document.createElement('a');
      a.href = url;
      a.download = dynamicFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      if (onStop) onStop({ url, filename: dynamicFilename });
    };

    recorder.start();
    mediaRecorderRef.current = recorder;
    setRecording(true);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (mediaRecorderRef.currentAudioStream) {
      mediaRecorderRef.currentAudioStream.getTracks().forEach(track => track.stop());
      mediaRecorderRef.currentAudioStream = null;
    }
    setRecording(false);
  };

  return null; // Headless component
}
