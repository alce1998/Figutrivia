import React from "react";
import {
  Check,
  Gift,
  PackageOpen,
  Sparkles,
  Star,
  Target,
  UserCheck,
  X,
} from "lucide-react";
import {
  ALBUM_DECADES,
  DAILY_FREE_PACKS,
  DAILY_MISSIONS_REWARD_POINTS,
  PACK_SIZE,
  getDailyMissionTargets,
  type AlbumDecadeKey,
} from "@shared/figutrivia";

export interface DailyStateInfo {
  dateKey: string;
  freePacksRemaining: number;
  freePacksTotal: number;
  packsOpenedToday: number;
  packTarget: number;
  guessesToday: number;
  guessTarget: number;
  giftsToday: number;
  giftTarget: number;
  allCompleted: boolean;
  rewardClaimed: boolean;
  rewardPoints: number;
}

interface DailyMissionsCardProps {
  daily?: DailyStateInfo | null;
  isLoggedIn: boolean;
  onRequireAuth?: () => void;
  onOpenFreePacks?: () => void;
}

export function DailyMissionsCard({
  daily,
  isLoggedIn,
  onRequireAuth,
  onOpenFreePacks,
}: DailyMissionsCardProps) {
  const fallbackTargets = getDailyMissionTargets(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Rome",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date())
  );

  const packTarget = daily?.packTarget ?? fallbackTargets.packTarget;
  const guessTarget = daily?.guessTarget ?? fallbackTargets.guessTarget;
  const giftTarget = daily?.giftTarget ?? fallbackTargets.giftTarget;

  const packsOpenedToday = Math.min(
    packTarget,
    isLoggedIn ? (daily?.packsOpenedToday ?? 0) : 0
  );
  const guessesToday = Math.min(
    guessTarget,
    isLoggedIn ? (daily?.guessesToday ?? 0) : 0
  );
  const giftsToday = Math.min(
    giftTarget,
    isLoggedIn ? (daily?.giftsToday ?? 0) : 0
  );
  const freePacksRemaining = isLoggedIn
    ? (daily?.freePacksRemaining ?? 0)
    : DAILY_FREE_PACKS;

  const missions = [
    {
      id: "packs",
      title: `Apri ${packTarget} ${packTarget === 1 ? "pacchetto" : "pacchetti"}`,
      progress: packsOpenedToday,
      target: packTarget,
      done: packsOpenedToday >= packTarget,
      icon: PackageOpen,
    },
    {
      id: "guess",
      title: `Trova ${guessTarget} ${guessTarget === 1 ? "giocatore" : "giocatori"}`,
      progress: guessesToday,
      target: guessTarget,
      done: guessesToday >= guessTarget,
      icon: UserCheck,
    },
    {
      id: "gift",
      title: `Regala ${giftTarget} ${giftTarget === 1 ? "figurina" : "figurine"}`,
      progress: giftsToday,
      target: giftTarget,
      done: giftsToday >= giftTarget,
      icon: Gift,
    },
  ];

  const completedCount = missions.filter((m) => m.done).length;
  const rewardClaimed = daily?.rewardClaimed ?? false;
  const rewardPoints = daily?.rewardPoints ?? DAILY_MISSIONS_REWARD_POINTS;

  return (
    <div className="max-w-[330px] sm:max-w-none mx-auto w-full bg-white border-3 sm:border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] p-2.5 sm:p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-emerald-400 border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Target className="w-4 h-4 text-black" />
          </div>
          <div>
            <h3 className="font-display font-black uppercase text-xs sm:text-base leading-none">
              Missioni Giornaliere ({completedCount}/3)
            </h3>
            <p className="text-[10px] sm:text-xs font-bold text-gray-600 mt-0.5">
              Completa tutte le missioni oggi per ottenere +{rewardPoints} ⭐
              punti indizio
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {freePacksRemaining > 0 && (
            <button
              type="button"
              onClick={() => {
                if (!isLoggedIn) {
                  onRequireAuth?.();
                  return;
                }
                onOpenFreePacks?.();
              }}
              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-display font-black uppercase text-[10px] sm:text-xs border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1 animate-pulse"
            >
              <PackageOpen className="w-3.5 h-3.5" />
              {freePacksRemaining} Pacchett{freePacksRemaining === 1 ? "o" : "i"}{" "}
              Gratis
            </button>
          )}
          <span
            className={`font-mono font-black text-[10px] sm:text-xs px-2 py-1 border-2 border-black flex items-center gap-1 ${
              rewardClaimed
                ? "bg-emerald-500 text-white"
                : "bg-amber-300 text-black"
            }`}
          >
            {rewardClaimed ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Premio +{rewardPoints} ⭐ riscosso
              </>
            ) : (
              <>
                <Star className="w-3.5 h-3.5 fill-black" />
                Premio: +{rewardPoints} pt
              </>
            )}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {missions.map((m) => {
          const Icon = m.icon;
          const pct = Math.round((m.progress / m.target) * 100);
          return (
            <div
              key={m.id}
              className={`border-2 border-black p-2.5 flex flex-col justify-between gap-1.5 ${
                m.done ? "bg-emerald-50" : "bg-gray-50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 flex-shrink-0 ${
                      m.done ? "text-emerald-700" : "text-gray-700"
                    }`}
                  />
                  <span className="font-display font-black uppercase text-xs truncate">
                    {m.title}
                  </span>
                </div>
                <span
                  className={`font-mono font-black text-[11px] px-1.5 py-0.5 border border-black flex-shrink-0 ${
                    m.done
                      ? "bg-emerald-500 text-white"
                      : "bg-white text-black"
                  }`}
                >
                  {m.done ? "✓" : `${m.progress}/${m.target}`}
                </span>
              </div>
              <div className="w-full h-1.5 bg-gray-200 border border-black">
                <div
                  className={`h-full transition-all duration-300 ${
                    m.done ? "bg-emerald-500" : "bg-amber-400"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface DailyFreePacksModalProps {
  freePacksRemaining: number;
  isOpening: boolean;
  onSelectDecade: (decade: AlbumDecadeKey) => void;
  onClose: () => void;
}

export function DailyFreePacksModal({
  freePacksRemaining,
  isOpening,
  onSelectDecade,
  onClose,
}: DailyFreePacksModalProps) {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-amber-50 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-lg w-full p-4 space-y-3 animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="flex items-start justify-between gap-2 border-b-2 border-black pb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-rose-600 text-white border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex-shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-black uppercase text-base sm:text-lg leading-tight">
                Bonus Accesso Giornaliero!
              </h3>
              <p className="text-xs font-bold text-gray-700">
                Hai{" "}
                <span className="text-rose-700 font-black">
                  {freePacksRemaining}{" "}
                  {freePacksRemaining === 1
                    ? "pacchetto gratuito"
                    : "pacchetti gratuiti"}
                </span>{" "}
                da {PACK_SIZE} figurine: scegli l'edizione che preferisci!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="p-1 bg-white hover:bg-gray-100 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {ALBUM_DECADES.map((d) => (
            <button
              key={`free-pack-${d.key}`}
              type="button"
              disabled={isOpening}
              onClick={() => onSelectDecade(d.key)}
              className="group bg-white hover:bg-amber-100 border-2 border-black p-2.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-all flex items-center justify-between gap-2 text-left disabled:opacity-50"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-12 ${d.badgeColor} border-2 border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center justify-between py-0.5 px-0.5 flex-shrink-0 -rotate-3 group-hover:rotate-0 transition-transform`}
                >
                  <div className="w-full h-0.5 bg-black/40" />
                  <span className="bg-black text-amber-400 font-display font-black text-[8px] px-0.5 leading-none">
                    FT
                  </span>
                  <span className="bg-white text-black font-mono font-black text-[7px] px-0.5 border border-black leading-none">
                    x{PACK_SIZE}
                  </span>
                </div>
                <div>
                  <div className="font-display font-black uppercase text-sm text-black leading-tight">
                    Album {d.label}
                  </div>
                  <div className="text-[11px] font-bold text-gray-600">
                    {PACK_SIZE} figurine casuali
                  </div>
                </div>
              </div>

              <span className="bg-emerald-500 text-white font-display font-black uppercase text-[11px] px-2 py-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                GRATIS
              </span>
            </button>
          ))}
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 bg-white hover:bg-gray-100 border-2 border-black font-bold uppercase text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
          >
            Scegli più tardi
          </button>
        </div>
      </div>
    </div>
  );
}
