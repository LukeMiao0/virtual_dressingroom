
import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef, MouseEvent } from 'react';
import { BrushIcon, TrashIcon } from './Icons';

export interface CanvasHandle {
  getCanvasDataURL: () => string | undefined;
  clearCanvas: () => void;
}

const Canvas = forwardRef<CanvasHandle>((props, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // For high DPI screens
    const scale = window.devicePixelRatio;
    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth * scale;
      canvas.height = parent.clientHeight * scale;
      canvas.style.width = `${parent.clientWidth}px`;
      canvas.style.height = `${parent.clientHeight}px`;
    }

    const context = canvas.getContext('2d');
    if (!context) return;

    context.scale(scale, scale);
    context.lineCap = 'round';
    context.strokeStyle = '#FFFFFF';
    context.lineWidth = 5;
    contextRef.current = context;
  }, []);

  const startDrawing = ({ nativeEvent }: MouseEvent<HTMLCanvasElement>) => {
    const { offsetX, offsetY } = nativeEvent;
    if (contextRef.current) {
      contextRef.current.beginPath();
      contextRef.current.moveTo(offsetX, offsetY);
      setIsDrawing(true);
    }
  };

  const finishDrawing = () => {
    if (contextRef.current) {
      contextRef.current.closePath();
      setIsDrawing(false);
    }
  };

  const draw = ({ nativeEvent }: MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const { offsetX, offsetY } = nativeEvent;
    if (contextRef.current) {
      contextRef.current.lineTo(offsetX, offsetY);
      contextRef.current.stroke();
    }
  };
  
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (canvas && context) {
        context.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  useImperativeHandle(ref, () => ({
    getCanvasDataURL: () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        // Check if canvas is empty
        const context = canvas.getContext('2d');
        if (!context) return;
        const pixelBuffer = new Uint32Array(
            context.getImageData(0, 0, canvas.width, canvas.height).data.buffer
        );
        const isEmpty = !pixelBuffer.some(color => color !== 0);
        
        return isEmpty ? undefined : canvas.toDataURL('image/png');
    },
    clearCanvas: clearCanvas,
  }));

  return (
    <div className="w-full flex-grow flex flex-col gap-4">
       <div className="relative w-full h-full min-h-[300px] flex-grow">
         <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseUp={finishDrawing}
          onMouseMove={draw}
          onMouseLeave={finishDrawing}
          className="absolute top-0 left-0 w-full h-full bg-gray-900/50 rounded-lg border-2 border-dashed border-gray-600"
        />
        <div className="absolute top-2 left-2 p-2 bg-gray-900/50 rounded-full text-gray-400 pointer-events-none">
            <BrushIcon className="w-6 h-6" />
        </div>
       </div>
       <button onClick={clearCanvas} className="w-full flex items-center justify-center gap-2 bg-gray-700 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300">
           <TrashIcon className="w-5 h-5"/>
           清除畫布
        </button>
    </div>
  );
});

export default Canvas;
