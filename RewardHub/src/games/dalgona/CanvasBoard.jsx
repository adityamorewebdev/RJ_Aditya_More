import { useRef, useEffect, useCallback } from 'react';

const GROOVE_COLOR = [66, 10, 0];
const CUT_COLOR = [220, 190, 100];
const CANVAS_SIZE = 370;

function drawShape(ctx, shape) {
  ctx.strokeStyle = `rgb(${GROOVE_COLOR.join(',')})`;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();

  if (shape === 'circle') {
    ctx.arc(185, 185, 100, 0, Math.PI * 2);
  } else if (shape === 'triangle') {
    ctx.moveTo(185, 85);
    ctx.lineTo(285, 260);
    ctx.lineTo(85, 260);
    ctx.closePath();
  } else if (shape === 'star') {
    const cx = 185, cy = 185, outer = 120, inner = 60, spikes = 5;
    let angle = -Math.PI / 2;
    const step = Math.PI / spikes;
    ctx.moveTo(cx + outer * Math.cos(angle), cy + outer * Math.sin(angle));
    for (let i = 0; i < spikes * 2 - 1; i++) {
      angle += step;
      const r = i % 2 === 0 ? inner : outer;
      ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
    }
    ctx.closePath();
  }

  ctx.stroke();
}

function colorsMatch(data, offset, target) {
  return (
    data[offset]     === target[0] &&
    data[offset + 1] === target[1] &&
    data[offset + 2] === target[2]
  );
}

export default function CanvasBoard({ shape, onScore, active }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const brokeShape = useRef(false);
  const startedTurn = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    brokeShape.current = false;
    startedTurn.current = false;
    drawing.current = false;

    drawShape(ctx, shape);
  }, [shape]);

  const paint = useCallback((x, y) => {
    if (!active || brokeShape.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const pixel = ctx.getImageData(x, y, 1, 1).data;
    if (pixel[0] === 0 && pixel[1] === 0 && pixel[2] === 0 && pixel[3] === 0) {
      brokeShape.current = true;
      drawing.current = false;
      onScore({ accuracy: 0, reason: 'BROKE_SHAPE' });
      return;
    }

    ctx.strokeStyle = `rgb(${CUT_COLOR.join(',')})`;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineTo(x, y);
    ctx.stroke();
  }, [active, onScore]);

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = CANVAS_SIZE / rect.width;
    const scaleY = CANVAS_SIZE / rect.height;
    return {
      x: Math.round((e.clientX - rect.left) * scaleX),
      y: Math.round((e.clientY - rect.top) * scaleY),
    };
  };

  const onMouseDown = (e) => {
    if (!active || brokeShape.current) return;
    drawing.current = true;
    const { x, y } = getPos(e);
    const ctx = canvasRef.current.getContext('2d');
    if (!startedTurn.current) {
      startedTurn.current = true;
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };

  const onMouseMove = (e) => {
    if (!drawing.current || !active || brokeShape.current) return;
    const { x, y } = getPos(e);
    paint(x, y);
  };

  const onMouseUp = () => {
    if (!active || brokeShape.current) { drawing.current = false; return; }
    if (!drawing.current) return;
    drawing.current = false;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    const data = imageData.data;

    let cutPixels = 0;
    let groovePixels = 0;

    for (let i = 0; i < data.length; i += 4) {
      if (colorsMatch(data, i, CUT_COLOR)) cutPixels++;
      else if (colorsMatch(data, i, GROOVE_COLOR)) groovePixels++;
    }

    if (groovePixels === 0) return;
    const ratio = cutPixels / groovePixels;
    const accuracy = ratio * 100;

    if (ratio >= 0.75) {
      onScore({ accuracy, reason: 'COMPLETE' });
    } else {
      onScore({ accuracy, reason: 'LOW_ACCURACY' });
    }
  };

  const onTouchStart = (e) => { e.preventDefault(); onMouseDown(e.touches[0]); };
  const onTouchMove = (e) => { e.preventDefault(); onMouseMove(e.touches[0]); };
  const onTouchEnd = (e) => { e.preventDefault(); onMouseUp(); };

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
      className="rounded-full border-2 border-teal cursor-crosshair"
      style={{
        background: 'radial-gradient(ellipse at center, #c4b56f 0%, #c1a94f 62%, #6b4c14 90%, #c1a94f 93%, #956b1b 100%)',
      }}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    />
  );
}
