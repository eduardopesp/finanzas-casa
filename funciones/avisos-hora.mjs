// Cada hora: recibos de mañana, pasos del mes, foto de saldos pendiente y cambios sin cargar.
// La hora de cada aviso la elige cada persona (hora de Madrid); aquí solo se mira si toca.
import { tareaHora } from "../lib-avisos/logica.mjs";
import { depsNetlify } from "../lib-avisos/netlify.mjs";

export default async () => {
  const deps = depsNetlify();
  if (!deps.env.VAPID_PRIVADA) { console.log("Avisos sin configurar (faltan las variables VAPID)"); return; }
  const log = await tareaHora(deps);
  if (log.length) console.log(`Avisos enviados: ${log.map((x) => `${x.tipo}→${x.disp}`).join(", ")}`);
};

export const config = { schedule: "@hourly" };
