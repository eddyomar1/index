import { useWorkshopVisit } from './WorkshopVisit';
export default function WorkshopReturn({ openWorkshop }: { openWorkshop: () => void }) {
  const { visit } = useWorkshopVisit();
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={openWorkshop}
      className="my-2 inline-flex min-h-11 items-center gap-2 font-bold text-violet-900 underline-offset-4 hover:underline"
    >
      <span aria-hidden="true">←</span> {visit?.tower ? 'Volver a la torre' : 'Volver al taller'}
    </button>
  );
}
