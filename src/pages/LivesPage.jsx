import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Minus,
  Plus,
  Radio,
  Send,
  Share2,
  Ticket,
  Users
} from 'lucide-react';

const liveEvent = {
  id: 'xobo-live-12',
  title: 'XoboEvent Creator Night Live',
  date: '09 Mars 2026 - 20:00',
  duration: '2h 30',
  participants: 3821,
  description:
    'Une soiree live autour de la creation de contenu evenementiel, avec invites speciaux, mini-showcase et sessions Q&A en direct.',
  startDate: '09 Mars 2026 - 20:00',
  endDate: '09 Mars 2026 - 22:30',
  organizer: {
    name: 'XoboEvent Studio',
    email: 'live@xoboevent.com',
    avatar: 'X'
  },
  image:
    'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1700&q=80'
};

const liveTicket = {
  name: 'LiveType',
  price: 10,
  available: 146
};

const initialChat = [
  { id: 'm-1', author: 'Awa', text: 'Le son est super clair !' },
  { id: 'm-2', author: 'Junior', text: 'Hello tout le monde !' },
  { id: 'm-3', author: 'Mina', text: 'On commence la session Q&A ?' }
];

function formatPriceXof(value) {
  return `${value.toLocaleString('fr-FR')} XOF`;
}

export default function LivesPage() {
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [hasTicketAccess, setHasTicketAccess] = useState(false);
  const [joinedLive, setJoinedLive] = useState(false);
  const [viewerCount, setViewerCount] = useState(liveEvent.participants);
  const [chatMessages, setChatMessages] = useState(initialChat);
  const [draftMessage, setDraftMessage] = useState('');
  const [shareFeedback, setShareFeedback] = useState('');

  const isFreeTicket = liveTicket.price === 0;
  const totalPrice = isFreeTicket ? 0 : liveTicket.price * ticketQuantity;

  const primaryButtonLabel = useMemo(() => {
    if (isFreeTicket) {
      return `Reserver ${ticketQuantity} billet`;
    }

    return `Acheter ${ticketQuantity} billet`;
  }, [isFreeTicket, ticketQuantity]);

  const handleShare = async () => {
    const shareData = {
      title: liveEvent.title,
      text: 'Rejoins le live XoboEvent',
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareFeedback('Lien copie');
      window.setTimeout(() => setShareFeedback(''), 1800);
    } catch {
      setShareFeedback('Impossible de copier');
      window.setTimeout(() => setShareFeedback(''), 1800);
    }
  };

  const handleTicketPurchase = () => {
    setHasTicketAccess(true);
  };

  const handleJoinLive = () => {
    if (!hasTicketAccess) {
      return;
    }

    setJoinedLive(true);
    setViewerCount((previous) => previous + 1);
  };

  const sendChatMessage = (event) => {
    event.preventDefault();

    if (!draftMessage.trim()) {
      return;
    }

    setChatMessages((previous) => [
      ...previous,
      {
        id: `m-${Date.now()}`,
        author: 'Vous',
        text: draftMessage.trim()
      }
    ]);

    setDraftMessage('');
  };

  return (
    <main className="section-wrapper py-8">
      <section className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 shadow-soft light:border-slate-200 light:bg-white">
        <div className="relative h-[340px] sm:h-[400px]">
          <img src={liveEvent.image} alt={liveEvent.title} className="h-full w-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

          <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => (window.location.href = '/events')}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-slate-950/70 px-3 text-sm font-semibold text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-slate-950/70 px-3 text-sm font-semibold text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
          </div>

          <div className="absolute bottom-5 left-5 right-5">
            <p className="inline-flex items-center gap-2 rounded-full border border-rose-300/40 bg-rose-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-rose-100">
              <Radio className="h-3.5 w-3.5" />
              En direct
            </p>

            <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{liveEvent.title}</h1>

            <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-100">
              <p className="rounded-full border border-white/20 bg-slate-950/65 px-3 py-1">{liveEvent.date}</p>
              <p className="rounded-full border border-white/20 bg-slate-950/65 px-3 py-1">Duree: {liveEvent.duration}</p>
              <p className="rounded-full border border-white/20 bg-slate-950/65 px-3 py-1">
                {viewerCount.toLocaleString('fr-FR')} participants
              </p>
            </div>
          </div>
        </div>
      </section>

      <p className="mt-2 min-h-5 text-xs text-violet-300">{shareFeedback}</p>

      <div className="mt-4 grid gap-6 xl:grid-cols-[1fr_340px]">
        <section className="space-y-4">
          <article className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-soft light:border-slate-200 light:bg-white">
            <h2 className="text-xl font-bold text-white light:text-slate-900">A propos de ce live</h2>
            <p className="mt-2 text-sm leading-7 muted-text">{liveEvent.description}</p>
          </article>

          <article className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-soft light:border-slate-200 light:bg-white">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Horaires</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-sm text-slate-300 light:border-slate-200 light:bg-slate-50 light:text-slate-600">
                <CalendarDays className="mb-1 h-4 w-4 text-violet-300 light:text-violet-600" />
                Debut: {liveEvent.startDate}
              </p>
              <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-sm text-slate-300 light:border-slate-200 light:bg-slate-50 light:text-slate-600">
                <Clock3 className="mb-1 h-4 w-4 text-violet-300 light:text-violet-600" />
                Fin: {liveEvent.endDate}
              </p>
            </div>
          </article>

          <article className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-soft light:border-slate-200 light:bg-white">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Organisateur</h2>
            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 light:border-slate-200 light:bg-slate-50">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-violet-500/25 text-sm font-bold text-violet-100 light:bg-violet-100 light:text-violet-700">
                {liveEvent.organizer.avatar}
              </span>
              <div>
                <p className="text-sm font-semibold text-white light:text-slate-900">{liveEvent.organizer.name}</p>
                <p className="text-sm text-slate-300 light:text-slate-600">{liveEvent.organizer.email}</p>
              </div>
            </div>
          </article>
        </section>

        <aside className="xl:sticky xl:top-24 xl:h-fit" id="ticket-card">
          <section className="rounded-3xl border border-violet-300/25 bg-slate-900/75 p-5 shadow-premium light:border-slate-200 light:bg-white">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Tickets access</h2>

            <article className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
              <p className="text-sm font-semibold text-white light:text-slate-900">{liveTicket.name}</p>

              <div className="mt-2 flex items-center gap-2">
                <p className="text-lg font-bold text-cyan-200 light:text-cyan-700">
                  {isFreeTicket ? '0 XOF' : formatPriceXof(liveTicket.price)}
                </p>
                {isFreeTicket ? (
                  <span className="rounded-full border border-emerald-300/35 bg-emerald-500/20 px-2 py-0.5 text-xs font-semibold text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                    Gratuit
                  </span>
                ) : null}
              </div>

              <p className="mt-1 text-xs text-slate-400 light:text-slate-500">Quantite disponible: {liveTicket.available}</p>

              <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/60 px-2 py-1 light:border-slate-300 light:bg-white">
                <button
                  type="button"
                  onClick={() => setTicketQuantity((previous) => Math.max(1, previous - 1))}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>

                <span className="w-8 text-center text-sm font-semibold text-white light:text-slate-900">{ticketQuantity}</span>

                <button
                  type="button"
                  onClick={() => setTicketQuantity((previous) => Math.min(liveTicket.available, previous + 1))}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <p className="mt-3 text-sm text-slate-300 light:text-slate-600">
                Total: <span className="font-semibold text-white light:text-slate-900">{formatPriceXof(totalPrice)}</span>
              </p>

              <button
                type="button"
                onClick={handleTicketPurchase}
                className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl bg-violet-600 text-sm font-semibold text-white transition hover:bg-violet-500"
              >
                {primaryButtonLabel}
              </button>
            </article>
          </section>
        </aside>
      </div>

      {!hasTicketAccess ? (
        <section className="mt-6 rounded-3xl border border-amber-300/35 bg-amber-500/12 p-5 text-center light:border-amber-300 light:bg-amber-100/70">
          <p className="text-lg font-semibold text-amber-100 light:text-amber-700">
            Vous devez acheter un billet pour acceder au live.
          </p>
          <button
            type="button"
            onClick={() => {
              const ticketCard = document.getElementById('ticket-card');
              ticketCard?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            className="mt-3 inline-flex h-10 items-center justify-center rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white transition hover:bg-violet-500"
          >
            Acheter un billet
          </button>
        </section>
      ) : (
        <section className="mt-6 space-y-4">
          <article className="rounded-3xl border border-emerald-300/35 bg-emerald-500/12 p-5 light:border-emerald-300 light:bg-emerald-100/70">
            <p className="inline-flex items-center gap-2 text-lg font-semibold text-emerald-100 light:text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
              Acces au live debloque
            </p>
            {!joinedLive ? (
              <button
                type="button"
                onClick={handleJoinLive}
                className="mt-3 inline-flex h-10 items-center justify-center rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white transition hover:bg-violet-500"
              >
                Rejoindre le live
              </button>
            ) : null}
          </article>

          {joinedLive ? (
            <article className="rounded-3xl border border-white/10 bg-slate-900/70 p-4 shadow-premium light:border-slate-200 light:bg-white sm:p-5">
              <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
                <section className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/70 light:border-slate-200 light:bg-slate-50">
                  <header className="flex items-center justify-between border-b border-white/10 px-3 py-2 light:border-slate-200">
                    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-rose-200">
                      <Radio className="h-3.5 w-3.5" />
                      Live
                    </p>
                    <p className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 light:text-slate-600">
                      <Users className="h-3.5 w-3.5" />
                      {viewerCount.toLocaleString('fr-FR')} viewers
                    </p>
                  </header>

                  <video
                    controls
                    autoPlay
                    className="h-[340px] w-full bg-black object-cover sm:h-[420px]"
                    poster={liveEvent.image}
                    src="https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
                  />
                </section>

                <section className="flex h-[420px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] light:border-slate-200 light:bg-slate-50">
                  <header className="border-b border-white/10 px-3 py-2 light:border-slate-200">
                    <p className="text-sm font-semibold text-white light:text-slate-900">Live chat</p>
                  </header>

                  <div className="flex-1 space-y-2 overflow-y-auto px-3 py-3">
                    {chatMessages.map((message) => (
                      <article
                        key={message.id}
                        className="rounded-xl border border-white/10 bg-slate-950/65 p-2.5 text-sm light:border-slate-200 light:bg-white"
                      >
                        <p className="text-xs font-semibold text-violet-200 light:text-violet-700">{message.author}</p>
                        <p className="mt-1 text-slate-200 light:text-slate-700">{message.text}</p>
                      </article>
                    ))}
                  </div>

                  <form onSubmit={sendChatMessage} className="border-t border-white/10 p-2.5 light:border-slate-200">
                    <div className="flex items-center gap-2">
                      <input
                        value={draftMessage}
                        onChange={(event) => setDraftMessage(event.target.value)}
                        type="text"
                        placeholder="Ecrire un message..."
                        className="h-10 flex-1 rounded-xl border border-white/10 bg-slate-950/65 px-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-300/60 focus:ring-2 focus:ring-violet-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
                      />
                      <button
                        type="submit"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white transition hover:bg-violet-500"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </div>
                  </form>
                </section>
              </div>
            </article>
          ) : null}
        </section>
      )}

      <section className="mt-6 rounded-2xl border border-white/10 bg-slate-900/65 p-4 text-xs text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
        <p className="inline-flex items-center gap-2 font-semibold text-slate-200 light:text-slate-800">
          <Ticket className="h-4 w-4 text-violet-300 light:text-violet-600" />
          Controle d acces live
        </p>
        <p className="mt-1">L acces au stream est active uniquement apres paiement ou reservation du ticket.</p>
      </section>
    </main>
  );
}
