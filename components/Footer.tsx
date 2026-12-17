export default function Footer() {
  return (
    <footer className="border-t border-slate-900/10 bg-[#060921] px-5 py-8 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-slate-300 sm:flex-row sm:items-center sm:justify-between">
        <p>© Eddy Omar SB</p>{' '}
        <div className="flex flex-wrap gap-x-5 gap-y-2 font-bold text-white">
          <a className="hover:text-violet-300" href="#inicio">
            Volver arriba
          </a>
          <a
            className="hover:text-violet-300"
            href="https://github.com/eddyomar1/index"
            target="_blank"
            rel="noopener noreferrer"
          >
            Código ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
