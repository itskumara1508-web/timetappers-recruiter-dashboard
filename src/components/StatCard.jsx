import { useState, useRef } from 'react';
import { ArrowRight, TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function StatCard({
  index,
  label,
  value,
  trend,
  trendDirection = 'up',
  footer,
  icon: Icon,
  tone = 'blue',
  variant = 'default', // 'default' | 'lime' | 'everglade'
  onClick,
}) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const TrendIcon =
    trendDirection === 'up'
      ? TrendingUp
      : trendDirection === 'down'
      ? TrendingDown
      : Minus;

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 9,
      ry: (x - 0.5) * 10,
      gx: x * 100,
      gy: y * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const Wrapper = onClick ? 'button' : 'div';
  const variantClass =
    variant === 'lime'
      ? 'stat-card--lime'
      : variant === 'everglade'
      ? 'stat-card--everglade'
      : '';

  return (
    <div className="tilt-perspective-wrap">
      <Wrapper
        ref={cardRef}
        type={onClick ? 'button' : undefined}
        className={`stat-card tilt-card-3d ${variantClass} ${onClick ? 'clickable' : ''} ${
          tilt.active ? 'is-tilting' : ''
        }`}
        style={{
          transform: tilt.active
            ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(8px)`
            : 'rotateX(0deg) rotateY(0deg) translateZ(0px)',
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={onClick}
      >
        {/* Dynamic specular glare layer */}
        <span
          className="tilt-glare"
          aria-hidden="true"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, ${
              variant === 'everglade'
                ? 'rgba(223, 255, 64, 0.22)'
                : variant === 'lime'
                ? 'rgba(255, 255, 255, 0.52)'
                : 'rgba(194, 242, 48, 0.2)'
            }, transparent 60%)`,
          }}
        />

        <div className="stat-card-top" style={{ transform: 'translateZ(14px)' }}>
          <div className="stat-index-group">
            {index && <span className="stat-index">{index}</span>}
            <span className="stat-label truncate">{label}</span>
          </div>
          {Icon && (
            <div className={`stat-icon-wrap ${tone}`} aria-hidden="true">
              <Icon size={16} strokeWidth={2} />
            </div>
          )}
        </div>

        <div className="stat-value-row" style={{ transform: 'translateZ(20px)' }}>
          <span className="stat-value">{value}</span>
          {trend && (
            <span className={`stat-trend ${trendDirection}`}>
              <TrendIcon size={11} strokeWidth={2.4} />
              {trend}
            </span>
          )}
        </div>

        {(footer || onClick) && (
          <div className="stat-card-footer-row" style={{ transform: 'translateZ(10px)' }}>
            <span className="stat-footer truncate">{footer || 'View details'}</span>
            {onClick && <ArrowRight size={14} className="stat-arrow" strokeWidth={1.9} />}
          </div>
        )}
      </Wrapper>
    </div>
  );
}
