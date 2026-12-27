import { useId } from 'react';
import lights from '@/data/cabin-lights.json';
import panorama from '@/data/panorama.json';
import { withBasePath } from '@/lib/basePath';

export default function CabinLights() {
  const id = useId();
  const { width, height, path } = panorama.lake;
  return (
    <svg
      className="cabin-shade"
      viewBox="1590 390 280 145"
      aria-hidden="true"
      style={{
        left: (1590 / width) * 100 + '%',
        top: (390 / height) * 100 + '%',
        width: (280 / width) * 100 + '%',
      }}
    >
      <defs>
        <filter id={id + '-blur'} x="-20%" y="-30%" width="140%" height="160%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <mask
          id={id + '-glass'}
          maskUnits="userSpaceOnUse"
          x="1590"
          y="390"
          width="280"
          height="145"
        >
          <g fill="white" filter={'url(#' + id + '-blur)'}>
            {lights.map(({ id: name, ...bounds }) => (
              <rect key={name} {...bounds} />
            ))}
          </g>
        </mask>
        <filter
          id={id + '-night'}
          colorInterpolationFilters="sRGB"
          filterUnits="userSpaceOnUse"
          x="1590"
          y="390"
          width="280"
          height="145"
        >
          {/* Keep the pane and frame detail in the blue-violet ambient light. */}
          <feColorMatrix
            type="matrix"
            values="
            .08 .02 .12 0 0
            .02 .09 .11 0 0
            .12 .04 .32 0 0
            0 0 0 1 0"
          />
        </filter>
      </defs>
      <image
        href={withBasePath(path)}
        width={width}
        height={height}
        mask={'url(#' + id + '-glass)'}
        filter={'url(#' + id + '-night)'}
      />
    </svg>
  );
}
