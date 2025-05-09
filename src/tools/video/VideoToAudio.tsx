import React, { useEffect, useRef, useState } from 'react';
import { Music, Download, Play, Pause, RotateCw } from 'lucide-react';
import { apiUrl } from '../../config';

interface VideoToAudioProps {
  file: File;
  videoPreview: string | null;
}

const VideoToAudio: React.FC<VideoToAudioProps> = ({ file, videoPreview }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const convertToAudio = async () => {
    setIsProcessing(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${apiUrl}/media/video-to-audio`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Failed to extract audio');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
    } catch (error) {
      console.error('Error converting video to audio:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadAudio = () => {
    if (!audioUrl) return;
    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = `${file.name.split('.').slice(0, -1).join('.')}.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const drawVisualizer = (analyser: AnalyserNode, dataArray: Uint8Array) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const WIDTH = canvas.width;
    const HEIGHT = canvas.height;

    const draw = () => {
      if (!analyser) return;
      animationRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, WIDTH, HEIGHT);

      const barWidth = (WIDTH / dataArray.length) * 2.5;
      let x = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const barHeight = dataArray[i] / 2;
        ctx.fillStyle = `rgb(${barHeight + 100},50,150)`;
        ctx.fillRect(x, HEIGHT - barHeight, barWidth, barHeight);
        x += barWidth + 1;
      }
    };

    draw();
  };

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    } else {
      if (!analyserRef.current) {
        const context = new (window.AudioContext || (window as any).webkitAudioContext)();
        const src = context.createMediaElementSource(audio);
        const analyser = context.createAnalyser();
        analyser.fftSize = 256;
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        src.connect(analyser);
        analyser.connect(context.destination);

        analyserRef.current = analyser;
        drawVisualizer(analyser, dataArray);
      }

      await audio.play();
      setIsPlaying(true);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Video Preview</h2>
        {videoPreview ? (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-black">
            <video src={videoPreview} controls className="w-full aspect-video" />
          </div>
        ) : (
          <div className="border border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center h-[400px]">
            <p className="text-gray-400">No video preview available</p>
          </div>
        )}

        <button
          type="button"
          onClick={convertToAudio}
          disabled={isProcessing}
          className="w-full mt-6 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <Music className="w-4 h-4 mr-2" />
          {isProcessing ? 'Extracting Audio...' : 'Convert to Audio'}
        </button>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Audio Output</h2>
        {audioUrl ? (
          <div className="border border-gray-200 rounded-lg p-4 bg-white">
            <canvas
              ref={canvasRef}
              width={800}
              height={200}
              className="w-full h-48 bg-gray-100 rounded-lg"
            />

            <div className="mt-4 flex items-center justify-between">
              <button
                onClick={togglePlay}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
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
                onClick={downloadAudio}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Audio
              </button>
            </div>

            <audio
              ref={audioRef}
              src={audioUrl}
              className="hidden"
              onEnded={() => {
                setIsPlaying(false);
                if (animationRef.current) {
                  cancelAnimationFrame(animationRef.current);
                }
              }}
            />
          </div>
        ) : (
          <div className="border border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center h-[400px]">
            <p className="text-gray-400">Convert the video to get audio output</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoToAudio;
