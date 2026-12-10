import fs from "node:fs";
import path from "node:path";
import type { AlbumDecadeKey, FigurinaPlayer } from "../shared/figutrivia";

let cachedPlayers: FigurinaPlayer[] | null = null;
let cachedById: Map<string, FigurinaPlayer> | null = null;
let cachedCountsByDecade: Record<AlbumDecadeKey, number> | null = null;
let cachedMtimeMs = 0;

let cachedDarkPlayers: FigurinaPlayer[] | null = null;
let cachedDarkById: Map<string, FigurinaPlayer> | null = null;
let cachedDarkMtimeMs = 0;

function resolveDataPath(filename: string): string | null {
  const candidates = [
    path.join(process.cwd(), "client", "public", "data", filename),
    path.join(process.cwd(), "dist", "public", "data", filename),
    path.join(process.cwd(), "public", "data", filename),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function resolvePlayersPath(): string {
  const p = resolveDataPath("figutrivia_players.json");
  if (!p) throw new Error("figutrivia_players.json not found");
  return p;
}

function ensureDarkLoaded() {
  const filePath = resolveDataPath("figutrivia_dark_players.json");
  if (!filePath) {
    cachedDarkPlayers = [];
    cachedDarkById = new Map();
    return;
  }
  const stat = fs.statSync(filePath);
  if (cachedDarkPlayers && stat.mtimeMs === cachedDarkMtimeMs) return;
  cachedDarkMtimeMs = stat.mtimeMs;
  const raw = fs.readFileSync(filePath, "utf8");
  const list = (JSON.parse(raw) as FigurinaPlayer[]).map((p) => ({
    ...p,
    is_dark: true,
  }));
  cachedDarkPlayers = list;
  cachedDarkById = new Map();
  for (const p of list) {
    cachedDarkById.set(p.player_id, p);
  }
}

function ensureLoaded() {
  const filePath = resolvePlayersPath();
  const stat = fs.statSync(filePath);
  if (cachedPlayers && stat.mtimeMs === cachedMtimeMs) return;
  cachedMtimeMs = stat.mtimeMs;
  const raw = fs.readFileSync(filePath, "utf8");
  const list = JSON.parse(raw) as FigurinaPlayer[];
  cachedPlayers = list;
  cachedById = new Map();
  cachedCountsByDecade = {
    "1980-89": 0,
    "1990-99": 0,
    "2000-09": 0,
    "2010-19": 0,
    "2020-oggi": 0,
  };
  for (const p of list) {
    cachedById.set(p.player_id, p);
    cachedCountsByDecade[p.album_decade] =
      (cachedCountsByDecade[p.album_decade] || 0) + 1;
  }
}

export function getAllPlayers(): FigurinaPlayer[] {
  ensureLoaded();
  return cachedPlayers!;
}

export function getDarkPlayers(): FigurinaPlayer[] {
  ensureDarkLoaded();
  return cachedDarkPlayers!;
}

export function isDarkPlayer(playerId: string): boolean {
  ensureDarkLoaded();
  return cachedDarkById!.has(playerId);
}

export function getPlayerById(playerId: string): FigurinaPlayer | undefined {
  ensureLoaded();
  const normal = cachedById!.get(playerId);
  if (normal) return normal;
  ensureDarkLoaded();
  return cachedDarkById!.get(playerId);
}

export function getCountsByDecade(): Record<AlbumDecadeKey, number> {
  ensureLoaded();
  return cachedCountsByDecade!;
}
