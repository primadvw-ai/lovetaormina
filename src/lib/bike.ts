import type { Lang } from './i18n';
import bikeData from '../data/bike.json';

export type BikeCat = 'costa' | 'interno';
export type Diff = 'easy' | 'mid' | 'hard';
export interface BikeRoute {
  cat: BikeCat; n: number; name: string; slug: string; diff: Diff; km: number; gain: number;
  start: string; via: string; note: string | null; loop: string | null; oneway?: boolean;
  gpx: string | null;
  src?: Record<Lang, string>; desc?: Record<Lang, string>; family?: boolean;
  links: { rwgps: string | null; wikiloc: string | null; outdooractive: string | null; komoot: string | null };
  poly: [number, number][] | null; prof: [number, number][] | null;
}
export const routes = bikeData as unknown as BikeRoute[];
export const CATS: BikeCat[] = ['costa', 'interno'];

export const CAT: Record<BikeCat, { label: Record<Lang, string>; claim: Record<Lang, string>; intro: Record<Lang, string>; map: string }> = {
  costa: { label: {"it": "Riviera Ionica", "de": "Ionische Riviera", "en": "Ionian Riviera"}, claim: {"it": "Il mare sotto Taormina", "de": "Das Meer unter Taormina", "en": "The sea below Taormina"}, intro: {"it": "La baia di Naxos e la costa verso Capo Sant’Alessio, tra lungomari e borghi arroccati.", "de": "Die Bucht von Naxos und die Küste Richtung Capo Sant’Alessio, zwischen Promenaden und Bergdörfern.", "en": "The bay of Naxos and the coast towards Capo Sant’Alessio, between promenades and hilltop villages."}, map: '' },
  interno: { label: {"it": "Entroterra", "de": "Hinterland", "en": "Inland"}, claim: {"it": "Borghi in quota e la valle dell’Alcantara", "de": "Bergdörfer und das Alcantara-Tal", "en": "Hill villages and the Alcantara valley"}, intro: {"it": "La salita a Castelmola sopra Taormina e la strada verso le gole di basalto dell’Alcantara, con l’Etna sullo sfondo.", "de": "Der Anstieg nach Castelmola über Taormina und die Straße zu den Basaltschluchten des Alcantara, mit dem Ätna im Hintergrund.", "en": "The climb to Castelmola above Taormina and the road to the basalt gorges of the Alcantara, with Etna in the background."}, map: '' },
};

export const DIFF: Record<Diff, Record<Lang, string>> = {
  easy: { it: 'Facile', de: 'Leicht', en: 'Easy' },
  mid: { it: 'Intermedio', de: 'Mittel', en: 'Intermediate' },
  hard: { it: 'Difficile', de: 'Schwer', en: 'Hard' },
};

export const NOTES: Record<string, Record<Lang, string>> = {
  naxos: {"it": "Discesa ripida all’inizio, poi piano. Sola andata; si risale in autobus.", "de": "Zu Beginn steile Abfahrt, dann eben. Einfache Strecke; zurück mit dem Bus.", "en": "A steep descent at first, then flat. One way; back up by bus."},
  forza: {"it": "Tratto costiero sulla statale, finale in salita. Sola andata.", "de": "Küstenabschnitt auf der Staatsstraße, Schlussanstieg. Einfache Strecke.", "en": "Coastal stretch on the main road, uphill finish. One way."},
  castelmola: {"it": "Salita ripida e costante. Per ciclisti allenati o in e-bike.", "de": "Steiler, gleichmäßiger Anstieg. Für Trainierte oder mit E-Bike.", "en": "A steep, steady climb. For fit riders or e-bikes."},
  alcantara: {"it": "Salita graduale su strada statale con traffico. Sola andata.", "de": "Allmählicher Anstieg auf der Staatsstraße mit Verkehr. Einfache Strecke.", "en": "A gradual climb on a main road with traffic. One way."},
};

export const fmtKm = (km: number, lang: Lang) => (lang === 'en' ? String(km) : String(km).replace('.', ','));

export const oneWay = (r: BikeRoute) => !!r.oneway;

/** Percorso SVG dalla traccia, in un riquadro w×h */
export function routePath(poly: [number, number][] | null, w = 400, h = 300, pad = 16) {
  if (!poly || poly.length < 2) return { d: '', start: null as null | [number, number] };
  const lat0 = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  const k = Math.cos((lat0 * Math.PI) / 180);
  const xs = poly.map((p) => p[0] * k), ys = poly.map((p) => -p[1]);
  const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
  const s = Math.min((w - 2 * pad) / (maxx - minx || 1), (h - 2 * pad) / (maxy - miny || 1));
  const ox = (w - (maxx - minx) * s) / 2, oy = (h - (maxy - miny) * s) / 2;
  const pts = xs.map((x, i) => [ox + (x - minx) * s, oy + (ys[i] - miny) * s] as [number, number]);
  return { d: 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), start: pts[0] };
}

/** Profilo altimetrico SVG */
export function profilePath(prof: [number, number][] | null, w = 800, h = 160, pad = 6) {
  if (!prof || prof.length < 2) return { line: '', area: '', min: 0, max: 0 };
  const maxd = prof[prof.length - 1][0] || 1;
  const es = prof.map((p) => p[1]);
  const min = Math.min(...es), max = Math.max(...es);
  const sy = (h - 2 * pad) / (max - min || 1);
  const pts = prof.map((p) => [(p[0] / maxd) * w, h - pad - (p[1] - min) * sy]);
  const line = 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  return { line, area: line + `L${w} ${h}L0 ${h}Z`, min: Math.round(min), max: Math.round(max) };
}
