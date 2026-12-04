/* Confirmación de la solicitud de reserva en el chat: folio de demo, total y qué pasa después. */
import { Check } from "@/components/ui/icons";
import { fmt } from "@/lib/format";

interface Props {
  folio: string;
  total: number;
  dest: string;
  stay: string;
  /** La solicitud reemplazó a una anterior del mismo viaje. */
  updated: boolean;
}

export function RequestCard({ folio, total, dest, stay, updated }: Props) {
  return (
    <div className="reqcard sf rounded-lg overflow-hidden fi self-stretch shrink-0" style={{ border: "1px solid #14140F" }} role="status" aria-label={"Solicitud de reserva " + folio}>
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-sm font-semibold">
            <Check size={15} color="#10B981" />
            {updated ? "Solicitud actualizada" : "Solicitud enviada"}
          </div>
          <div className="text-xs mut mt-0.5">
            {dest}
            {" · "}
            {stay}
          </div>
        </div>
        <div className="flex gap-6">
          <div>
            <div className="text-xs mut">Folio</div>
            <div className="nm text-sm font-semibold">{folio}</div>
          </div>
          <div className="text-right">
            <div className="text-xs mut">Total</div>
            <div className="tn text-sm font-semibold">{fmt(total)}</div>
          </div>
        </div>
      </div>
      <p className="bt px-4 py-2.5 text-sm">La agencia revisará precio y disponibilidad y te responderá por WhatsApp. Todavía no se ha cobrado ni reservado nada.</p>
      <div className="bt px-4 py-2 text-xs mut">Confirmación simulada · folio y cifras de demostración</div>
    </div>
  );
}
