import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCw } from 'lucide-react';

interface AudioVisualizerProps {
  file: File;
  audioPreview: string | null;
}

const AudioVisualizer = ({ file, audioPreview }: AudioVisualizerProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const animationRef = useRef<number>();
  const audioContextRef = useRef<AudioContext>();
  const analyserRef = useRef<AnalyserNode>();
  const sourceRef = useRef<MediaElementAudioSourceNode>();
  const [isPlaying, setIsPlaying] = useState(false);
  const [visualizerStyle, setVisualizerStyle] = useState<'bars' | 'wave'>('bars');

  useEffect(() => {
    if (!audioPreview) return;

    // Initialize audio context and analyzer
    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 2048;
    audioContextRef.current = audioContext;
    analyserRef.current = analyser;

    // Connect audio element to analyzer
    if (audioRef.current) {
      const source = audioContext.createMediaElementSource(audioRef.current);
      source.connect(analyser);
      analyser.connect(audioContext.destination);
      sourceRef.current = source;
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [audioPreview]);

  const drawBars = (dataArray: Uint8Array, bufferLength: number, canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    const barWidth = (canvas.width / bufferLength) * 2.5;
    let barHeight;
    let x = 0;

    ctx.fillStyle = 'rgb(200, 200, 200)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < bufferLength; i++) {
      barHeight = (dataArray[i] / 255) * canvas.height;

      const hue = (i / bufferLength) * 360;
      ctx.fillStyle = `hsl(${hue}, 70%, 60%)`;

      ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

      x += barWidth + 1;
    }
  };

  const drawWave = (dataArray: Uint8Array, bufferLength: number, canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = 'rgb(200, 200, 200)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgb(99, 102, 241)';
    ctx.beginPath();

    const sliceWidth = (canvas.width * 1.0) / bufferLength;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      const v = dataArray[i] / 128.0;
      const y = (v * canvas.height) / 2;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }

      x += sliceWidth;
    }

    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
  };

  const animate = () => {
    if (!canvasRef.current || !analyserRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);

      if (visualizerStyle === 'bars') {
        analyser.getByteFrequencyData(dataArray);
        drawBars(dataArray, bufferLength, canvas, ctx);
      } else {
        analyser.getByteTimeDomainData(dataArray);
        drawWave(dataArray, bufferLength, canvas, ctx);
      }
    };

    draw();
  };

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    } else {
      audioRef.current.play();
      animate();
    }

    setIsPlaying(!isPlaying);
  };

  const toggleVisualizerStyle = () => {
    setVisualizerStyle(prev => prev === 'bars' ? 'wave' : 'bars');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <canvas
          ref={canvasRef}
          width={800}
          height={200}
          className="w-full h-48 bg-gray-100 rounded-lg"
        />

        <div className="mt-4 flex items-center justify-between">
          <button
            onClick={togglePlay}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Play
              </>
            )}
          </button>

          <button
            onClick={toggleVisualizerStyle}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <RotateCw className="w-4 h-4 mr-2" />
            Switch Style
          </button>
        </div>

        <audio
          ref={audioRef}
          src={audioPreview || undefined}
          className="hidden"
          onEnded={() => {
            setIsPlaying(false);
            if (animationRef.current) {
              cancelAnimationFrame(animationRef.current);
            }
          }}
        />
      </div>
    </div>
  );
};

export default AudioVisualizer;