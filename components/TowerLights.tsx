import { Fragment, useId } from 'react';

// Native coordinates of the two panoramic illustrations.
export const tiers = [
  [
    [1814, 189],
    [1853, 188.5],
    [1893.5, 189],
  ],
  [
    [1814.5, 287],
    [1853.5, 282.5],
    [1894, 287],
  ],
];

export function UnlitMast() {
  const id = useId();
  return (
    <g>
      <defs>
        <radialGradient id={id + '-sky'}>
          <stop offset=".68" stopColor="#090d35" />
          <stop offset="1" stopColor="#090d35" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="1853" cy="42" rx="35" ry="34" fill={'url(#' + id + '-sky)'} />
      <g shapeRendering="crispEdges">
        <path fill="#090720" d="M1850 39h7v7h-1v23h-6z" />
        <path fill="#49243d" d="M1851 39h5v5h-5z" />
        <path fill="#8d5567" d="M1851 39h3v1h-3zM1851 40h1v2h-1z" />
        <path fill="#211432" d="M1849 44h9v2h-9zM1851 46h3v22h-3z" />
        <path fill="#665077" d="M1850 44h4v1h-4zM1851 47h1v6h-1zM1851 56h1v6h-1zM1852 63h1v6h-1z" />
        <path fill="#100b26" d="M1850 53h6v2h-6z" />
      </g>
    </g>
  );
}

// Suppress the red halo while retaining the underlying lattice contrast.
export function UnlitBeacon({ x, y }: { x: number; y: number }) {
  const id = useId();
  // Outer lamps sit against violet clouds. Keep the steel behind the center lamp dark.
  const edge = Math.abs(x - 1853) > 30;
  const cloud = y < 240 ? '#59399a' : '#984389';
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        {edge && (
          <radialGradient id={id + '-cloud'}>
            <stop offset="0" stopColor={cloud} />
            <stop offset=".38" stopColor={cloud} stopOpacity=".85" />
            <stop offset="1" stopColor={cloud} stopOpacity="0" />
          </radialGradient>
        )}
        <radialGradient id={id}>
          <stop offset="0" stopColor="#182452" />
          <stop offset=".32" stopColor="#315ec7" />
          <stop offset=".65" stopColor="#849cf8" />
          <stop offset="1" stopColor="#ffffff" />
        </radialGradient>
      </defs>
      <ellipse rx="18" ry="18" fill={`url(#${id})`} style={{ mixBlendMode: 'multiply' }} />
      {edge && <ellipse cy="-2" rx="15" ry="13" fill={'url(#' + id + '-cloud)'} />}
      <g shapeRendering="crispEdges">
        <path fill="#18132e" d="M-3 -3h6v6h-6z" />
        <path fill="#654565" d="M-2 -2h4v3h-4z" />
        <path fill="#a4718b" d="M-2 -2h2v1h-2z" />
      </g>
    </g>
  );
}

export default function TowerLights({ background }: { background?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 1983 793" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <radialGradient id={id + '-glow'}>
          <stop stopColor="#fff9dc" />
          <stop offset=".13" stopColor="#ff2038" />
          <stop offset=".43" stopColor="#ff1935" stopOpacity=".47" />
          <stop offset="1" stopColor="#ff183e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="tower-glow" cx="1853.5" cy="42" r="39" fill={'url(#' + id + '-glow)'} />
      {/* Cover the baked-in light and restore the mast during the dark phase. */}
      <g className="tower-off">
        <UnlitMast />
      </g>
      {tiers.map((lights, i) => {
        const delay = { animationDelay: -(i + 1) * 0.55 + 's' };
        const clip = id + '-tier-' + i;
        return (
          <Fragment key={i}>
            <g className="tower-glow" style={delay}>
              {lights.map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="23" fill={'url(#' + id + '-glow)'} />
              ))}
            </g>
            {background && (
              <>
                <defs>
                  <clipPath id={clip}>
                    {lights.map(([x, y]) => (
                      <ellipse key={x} cx={x} cy={y} rx="18" ry="18" />
                    ))}
                  </clipPath>
                </defs>
                {/* Opacity isolates the blend group. Supply the lake pixels under the masks. */}
                <g className="tower-off tower-tier" style={delay} clipPath={'url(#' + clip + ')'}>
                  <image href={background} width="1983" height="793" />
                  {lights.map(([x, y]) => (
                    <UnlitBeacon key={x} x={x} y={y} />
                  ))}
                </g>
              </>
            )}
          </Fragment>
        );
      })}
    </svg>
  );
}
