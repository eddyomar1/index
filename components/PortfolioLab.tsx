import { useState } from 'react';
import dynamic from 'next/dynamic';
import Mascot from '@/components/Mascot';
import MorseLab from '@/components/MorseLab';

const Web3Demo = dynamic(() => import('@/components/Web3Demo'), {
  loading: () => <p role="status">Cargando la demostración…</p>,
});

export default function PortfolioLab() {
  const [mascotOpened, setMascotOpened] = useState(false);
  const [walletOpened, setWalletOpened] = useState(false);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.7fr_1fr]">
      <MorseLab />
      <details
        className="portfolio-disclosure"
        onToggle={(event) => {
          if (event.currentTarget.open) setMascotOpened(true);
        }}
      >
        <summary>Mascotas del sitio</summary>
        <div className="px-4 pb-4">{mascotOpened ? <Mascot /> : null}</div>
      </details>
      <details
        className="portfolio-disclosure lg:col-span-2"
        id="web3"
        onToggle={(event) => {
          if (event.currentTarget.open) setWalletOpened(true);
        }}
      >
        <summary>Demo Web3</summary>
        <div className="px-4 pb-4">
          <p className="mb-4 leading-7 text-slate-600">
            Conecta una wallet para consultar la red o firmar un mensaje sin enviar una transacción.
          </p>
          {walletOpened ? <Web3Demo /> : null}
        </div>
      </details>
    </div>
  );
}
