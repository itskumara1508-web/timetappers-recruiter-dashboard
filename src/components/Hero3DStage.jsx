import { useState, useRef } from 'react';

/* Pure CSS 3D translucent glowing Lime Fizz glass cubes & architectural prism
   inspired by the reference video's sculptural isometric 3D scenes. */
export default function Hero3DStage({ activeCount = 18, efficiency = 78 }) {
  const stageRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: -18, ry: -28 });

  const handleMouseMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -18 + py * -16,
      ry: -28 + px * 26,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: -18, ry: -28 });
  };

  return (
    <div
      ref={stageRef}
      className="hero-3d-stage"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-hidden="true"
    >
      {/* Subtle architectural floor grid */}
      <div className="hero-3d-grid" />
      <div className="hero-3d-ambient-glow" />

      {/* 3D Interactive Scene */}
      <div
        className="hero-3d-scene"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Main Glowing Lime Fizz Glass Cube */}
        <div className="cube-3d cube-3d--lime">
          <div className="cube-face front">
            <span className="cube-label">01</span>
            <span className="cube-val">{String(activeCount).padStart(2, '0')}</span>
          </div>
          <div className="cube-face back" />
          <div className="cube-face right" />
          <div className="cube-face left" />
          <div className="cube-face top" />
          <div className="cube-face bottom" />
        </div>

        {/* Frosted Translucent Glass Companion Cube */}
        <div className="cube-3d cube-3d--glass">
          <div className="cube-face front" />
          <div className="cube-face back" />
          <div className="cube-face right" />
          <div className="cube-face left" />
          <div className="cube-face top" />
          <div className="cube-face bottom" />
        </div>

        {/* Deep Everglade Anchor Block */}
        <div className="cube-3d cube-3d--dark">
          <div className="cube-face front">
            <span className="cube-label cube-label--lime">{efficiency}%</span>
          </div>
          <div className="cube-face back" />
          <div className="cube-face right" />
          <div className="cube-face left" />
          <div className="cube-face top" />
          <div className="cube-face bottom" />
        </div>

        {/* Thin Floating Accent Plate */}
        <div className="plate-3d" />
      </div>

      {/* Floor shadow */}
      <div className="hero-3d-shadow" />
    </div>
  );
}
