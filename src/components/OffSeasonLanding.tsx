import React, { useState, useEffect } from "react";
import { Trophy, ExternalLink, Calendar, X, Copy, Check, Share2 } from "lucide-react";
import { BetSlipSubmission, Match } from "../types";
import { RecentSlips } from "./RecentSlips";

interface OffSeasonLandingProps {
  currentTime: Date;
  targetDate: Date;
  formattedTime: string;
  onTrophyClick: () => void;
  recentSlips: BetSlipSubmission[];
  allMatches: Match[];
  onDeleteSlip: (code: string) => void;
}

const CBF_TABLE_2026_URL =
  "https://www.cbf.com.br/futebol-brasileiro/tabelas/campeonato-brasileiro/serie-a/2026";

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getCountdownParts(nowMs: number, targetMs: number): CountdownParts {
  const diff = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

export const OffSeasonLanding: React.FC<OffSeasonLandingProps> = ({
  currentTime,
  targetDate,
  formattedTime,
  onTrophyClick,
  recentSlips,
  allMatches,
  onDeleteSlip,
}) => {
  const [imageError, setImageError] = useState(false);
  const [inspectedSlip, setInspectedSlip] = useState<BetSlipSubmission | null>(null);
  const [copiedSlipCode, setCopiedSlipCode] = useState(false);

  const baseUrl =
    (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/";
  const celebrationImageUrl = `${baseUrl}assets/aistudio/Celebra__o_do_Brasileir_o_2026_cd7e557c.png`;
  const countdown = getCountdownParts(currentTime.getTime(), targetDate.getTime());

  useEffect(() => {
    if (!inspectedSlip) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setInspectedSlip(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inspectedSlip]);

  const getFilledEntries = (slip: BetSlipSubmission) => {
    const matchMap = new Map<string, Match>(allMatches.map((m) => [m.id, m]));
    return slip.predictions
      .filter((p) => p.score1 !== "" || p.score2 !== "")
      .map((p) => ({
        prediction: p,
        match: matchMap.get(p.matchId),
      }))
      .filter((item): item is { prediction: typeof item.prediction; match: Match } => Boolean(item.match));
  };

  const buildHistoricalWhatsAppMessage = (slip: BetSlipSubmission): string => {
    const filled = getFilledEntries(slip);
    let msg = `------------------------------------------\n`;
    msg += `⚽ *HISTÓRICO PALPITE BRASILEIRÃO 2026* ⚽\n`;
    msg += `👤 *Palpite de:* ${slip.fullName.toUpperCase()}\n`;
    msg += `------------------------------------------\n`;

    if (filled.length === 0) {
      msg += `Sem placares preenchidos registrados neste volante.\n`;
    } else {
      filled.forEach(({ prediction, match }, idx) => {
        const s1 = prediction.score1 !== "" ? prediction.score1 : "-";
        const s2 = prediction.score2 !== "" ? prediction.score2 : "-";
        const dateParts = match.date.split("-");
        const dt = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}` : match.date;
        const roundLabel = match.roundName ? ` (${match.roundName})` : "";
        msg += `🔹${String(idx + 1).padStart(2, "0")} • ${match.team1} *${s1}* x *${s2}* ${match.team2} • ${dt} ${match.time}h${roundLabel}\n`;
      });
    }

    msg += `------------------------------------------\n`;
    msg += `🗝️ *Código de Segurança:* ${slip.ticketCode}\n`;
    return msg;
  };

  const handleShareHistoryWhatsApp = (slip: BetSlipSubmission) => {
    const text = buildHistoricalWhatsAppMessage(slip);
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCopyInspectedSlip = async () => {
    if (!inspectedSlip) return;
    try {
      await navigator.clipboard.writeText(buildHistoricalWhatsAppMessage(inspectedSlip));
      setCopiedSlipCode(true);
      setTimeout(() => setCopiedSlipCode(false), 2000);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  const formatSubmissionDate = (isoStr: string) => {
    try {
      return new Date(isoStr).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoStr;
    }
  };

  const countdownUnits = [
    { label: "Dias", value: String(countdown.days).padStart(2, "0") },
    { label: "Horas", value: String(countdown.hours).padStart(2, "0") },
    { label: "Minutos", value: String(countdown.minutes).padStart(2, "0") },
    { label: "Segundos", value: String(countdown.seconds).padStart(2, "0") },
  ];

  const inspectedEntries = inspectedSlip ? getFilledEntries(inspectedSlip) : [];

  return (
    <div className="min-h-screen bg-taca-brasileirao text-neutral-100 flex flex-col">
      {/* Top Bar */}
      <header className="w-full border-b border-white/10 bg-[#0b2315]/85 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onTrophyClick}
              id="retro-trophy-trigger"
              aria-label="Palpiteiros do Brasileirão"
              title="Palpiteiros do Brasileirão"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-amber-400 text-neutral-950 border border-neutral-900 shrink-0 cursor-pointer transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <Trophy className="w-4 h-4" />
            </button>
            <span className="font-sans font-bold text-base sm:text-lg tracking-tight text-white whitespace-nowrap truncate">
              Palpiteiros do Brasileirão
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-emerald-100/80 whitespace-nowrap shrink-0">
            <span>Encerramento 2026</span>
            <span aria-hidden="true">·</span>
            <span>Volta em 27/01/2027</span>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
        {/* Dominant Focal Anchor: Celebratory 2026 Artwork */}
        <section aria-label="Celebração do Campeonato Brasileiro 2026">
          <div className="overflow-hidden rounded-xl border-2 border-neutral-950 bg-[#091c11] shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
            {!imageError ? (
              <img
                src={celebrationImageUrl}
                alt="Celebração Palpiteiros Brasileirão 2026: pódio com Flamengo em 1º, Palmeiras em 2º, Cruzeiro em 3º, Fluminense em 4º, Bahia em 5º, Athletico-PR em 6º, Santos FC em 7º e rebaixados Botafogo, Internacional, Remo e Chapecoense. Nos vemos em 2027!"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-auto block object-contain"
              />
            ) : (
              <div className="p-10 sm:p-16 text-center bg-gradient-to-b from-[#143e24] to-[#0a2114] space-y-4">
                <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
                <h1 className="text-2xl sm:text-4xl font-bold text-white tracking-tight [text-wrap:balance]">
                  Palpiteiros Brasileirão 2026
                </h1>
                <p className="text-sm sm:text-base text-emerald-100/85 max-w-xl mx-auto">
                  Obrigado pelo espetáculo! Nos vemos na temporada 2027.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Countdown & Official CBF Table CTA */}
        <section
          aria-labelledby="season-2027-heading"
          className="bg-[#faf6eb] text-neutral-900 border-2 border-neutral-900 rounded-xl p-6 sm:p-8 shadow-[6px_6px_0px_#07170e] space-y-6"
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-600">
              <span>Brasileirão Série A 2027</span>
              <span aria-hidden="true">·</span>
              <span>Quarta-feira, 27 de janeiro de 2027</span>
            </div>

            <h1
              id="season-2027-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 [text-wrap:balance]"
            >
              Contagem regressiva para a abertura de 2027
            </h1>

            <p className="text-sm sm:text-base text-neutral-700 leading-relaxed max-w-2xl">
              O Campeonato Brasileiro 2026 chegou ao fim e a classificação oficial já foi definida.
              Até quarta-feira, 27 de janeiro de 2027, organizaremos os palpites da nova temporada —
              quando a bola voltar a rolar, o volante será liberado automaticamente por aqui.
            </p>
          </div>

          {/* Live Tabular Countdown */}
          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4"
            role="timer"
            aria-live="off"
            aria-label="Contagem regressiva para o início do Brasileirão 2027"
          >
            {countdownUnits.map((unit) => (
              <div
                key={unit.label}
                className="bg-white border border-neutral-300 rounded-lg px-4 py-4 text-center"
              >
                <div className="font-mono tabular-nums text-3xl sm:text-4xl font-bold text-neutral-950 leading-none">
                  {unit.value}
                </div>
                <div className="mt-2 text-xs font-medium text-neutral-600">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>

          {/* Primary Action & BRT Reference */}
          <div className="pt-4 border-t border-neutral-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <a
              href={CBF_TABLE_2026_URL}
              target="_blank"
              rel="noopener noreferrer"
              id="btn-tabela-cbf-2026"
              className="inline-flex items-center justify-center gap-2 bg-[#143e24] hover:bg-[#1a4f2e] text-amber-300 font-semibold text-sm px-6 py-3 rounded-lg border-2 border-neutral-900 shadow-[4px_4px_0px_#171717] active:translate-y-0.5 transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
            >
              <span>Ver tabela final na CBF 2026</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>

            <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-neutral-600">
              <Calendar className="w-4 h-4 text-neutral-500 shrink-0" />
              <span>Horário de Brasília: {formattedTime}</span>
            </div>
          </div>
        </section>

        {/* Preserved Recent Slips History (Last 3 Slips) */}
        <section
          id="recent-ticket-history-pock"
          aria-label="Histórico local dos últimos palpites"
          className="bg-[#faf6eb] text-neutral-900 border-2 border-neutral-900 rounded-xl p-5 sm:p-6 shadow-[4px_4px_0px_#07170e]"
        >
          <RecentSlips
            slips={recentSlips}
            onDeleteSlip={onDeleteSlip}
            onRestoreSlip={(slip) => setInspectedSlip(slip)}
            onShareWhatsAppAgain={handleShareHistoryWhatsApp}
          />
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="w-full py-6 px-4 text-center text-xs text-emerald-100/70">
        <span>© 2026 Palpiteiros do Brasileirão</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <span>Feito por Thiago Medeiros</span>
      </footer>

      {/* Read-Only Modal to Inspect a Saved 2026 Slip During Off-Season */}
      {inspectedSlip && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInspectedSlip(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspected-slip-title"
        >
          <div
            className="bg-[#faf6eb] text-neutral-900 border-2 border-neutral-900 rounded-xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-[8px_8px_0px_#07170e]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-5 border-b border-neutral-300">
              <div className="min-w-0">
                <h2
                  id="inspected-slip-title"
                  className="text-base font-bold text-neutral-950 truncate"
                >
                  Palpite salvo de {inspectedSlip.fullName}
                </h2>
                <p className="mt-1 text-xs font-mono text-neutral-600">
                  {inspectedSlip.ticketCode} · {formatSubmissionDate(inspectedSlip.submittedAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedSlip(null)}
                aria-label="Fechar visualização do palpite"
                className="p-2 rounded-md text-neutral-600 hover:text-neutral-950 hover:bg-neutral-200 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-2">
              {inspectedEntries.length === 0 ? (
                <p className="text-sm text-neutral-600 text-center py-6">
                  Nenhum placar preenchido encontrado neste registro.
                </p>
              ) : (
                inspectedEntries.map(({ prediction, match }) => {
                  const dateParts = match.date.split("-");
                  const shortDate =
                    dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}` : match.date;
                  return (
                    <div
                      key={match.id}
                      className="flex items-center justify-between gap-3 bg-white border border-neutral-200 rounded-lg px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-neutral-900 truncate">
                          {match.team1} x {match.team2}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {match.roundName ? `${match.roundName} · ` : ""}
                          {shortDate} {match.time}
                        </div>
                      </div>
                      <div className="font-mono tabular-nums font-bold text-base text-neutral-950 bg-amber-100 border border-amber-300 rounded px-2.5 py-1 shrink-0">
                        {prediction.score1 || "-"} × {prediction.score2 || "-"}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-4 border-t border-neutral-300 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleCopyInspectedSlip}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-400 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedSlipCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar texto</span>
                  </>
                )}
              </button>
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                  buildHistoricalWhatsAppMessage(inspectedSlip)
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#143e24] hover:bg-[#1a4f2e] text-amber-300 border border-neutral-900 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Reenviar no WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
