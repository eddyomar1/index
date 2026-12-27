import { useId } from 'react';
import panorama from '@/data/panorama.json';
import { withBasePath } from '@/lib/basePath';

export const porchX = 1573;

export default function PorchLight() {
  const id = useId();
  const { width, height, path } = panorama.lake;
  const crop = { x: 1536, y: 446, width: 73, height: 83 };
  return (
    <svg
      className="cabin-shade"
      aria-hidden="true"
      viewBox={[crop.x, crop.y, crop.width, crop.height].join(' ')}
      style={{
        left: (100 * crop.x) / width + '%',
        top: (100 * crop.y) / height + '%',
        width: (100 * crop.width) / width + '%',
      }}
    >
      <defs>
        <radialGradient id={id + '-halo'}>
          <stop stopColor="white" stopOpacity=".28" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id={id + '-mask'} maskUnits="userSpaceOnUse" {...crop}>
          <ellipse cx={porchX} cy="478" rx="24" ry="22" fill={'url(#' + id + '-halo)'} />
          {/* Glass and lower finial. Keep the sunset between the posts. */}
          <path fill="white" d="M1567 473H1579V481H1576V485H1570V481H1567Z" />
          <path
            fill="white"
            opacity=".7"
            d="M1550 470h4v35h-4z M1553 458h39v5h-39z M1589 465h9v40h-9z M1546 506h57v5h-57z M1550 511h4v11h-4z M1589 511h5v11h-5z M1547 521h54v4h-54z"
          />
        </mask>
        <filter
          id={id + '-night'}
          filterUnits="userSpaceOnUse"
          {...crop}
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix
            type="matrix"
            values=".09 .02 .12 0 0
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
        mask={'url(#' + id + '-mask)'}
        filter={'url(#' + id + '-night)'}
      />
    </svg>
  );
}
