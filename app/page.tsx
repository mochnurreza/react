"use client";
import { useState, useEffect, useMemo } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";

type Card = {
  id: number;
  name: string;
  type: string;
  desc: string;
  race?: string;
  atk?: number;
  def?: number;
  card_images?: { image_url: string }[];
};

export default function YugiDeck() {
  const { data: session } = useSession();
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(50);

  const [deck, setDeck] = useState<Card[]>([]);
  const [isOpenDeck, setIsOpenDeck] = useState(false);

  const [selectedCard, setSelectedCard] = useState<Card | null>(null);

  // === Load / Save Deck dari localStorage ===
  useEffect(() => {
    const saved = localStorage.getItem("ygo_deck");
    if (saved) setDeck(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("ygo_deck", JSON.stringify(deck));
  }, [deck]);

  // === Fetch cards ===
  async function fetchCards() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("https://db.ygoprodeck.com/api/v7/cardinfo.php");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setCards(
        json.data.map((c: any) => ({
          ...c,
          id: c.id || c.card_images?.[0]?.id,
        }))
      );
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (session) fetchCards();
  }, [session]);

  // === Filter dan Pagination ===
  const types = useMemo(() => {
    const s = new Set<string>();
    cards.forEach((c) => c.type && s.add(c.type));
    return ["All", ...Array.from(s).sort()];
  }, [cards]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cards.filter((card) => {
      if (typeFilter !== "All" && card.type !== typeFilter) return false;
      if (!q) return true;
      return (
        card.name?.toLowerCase().includes(q) ||
        card.desc?.toLowerCase().includes(q) ||
        card.race?.toLowerCase().includes(q)
      );
    });
  }, [cards, query, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages]);

  const pageItems = useMemo(() => {
    const start = (page - 1) * perPage;
    return filtered.slice(start, start + perPage);
  }, [filtered, page, perPage]);

  // === Fungsi Deck ===
  function addToDeck(card: Card) {
    if (deck.length >= 40) {
      alert("Deck sudah penuh! Maksimal 40 kartu.");
      return;
    }
    if (deck.some((c) => c.id === card.id)) {
      alert("Kartu ini sudah ada di deck!");
      return;
    }
    setDeck((prev) => [...prev, card]);
  }

  function removeFromDeck(cardId: number) {
    setDeck((prev) => prev.filter((c) => c.id !== cardId));
  }

  // === UI ===
  if (!session) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: `url('https://images.alphacoders.com/137/1371361.jpeg')` }}
      >
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative backdrop-blur-xl bg-white/10 border border-white/20 p-10 rounded-3xl text-center shadow-lg">
          <h1 className="text-3xl font-bold text-white mb-4">YGODeck</h1>
          <p className="text-slate-200 mb-6">Login untuk mulai membuat deck.</p>
          <button
            onClick={() => signIn("google")}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-500 to-blue-500 text-white font-semibold hover:opacity-90 w-full"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-cover bg-fixed"
      style={{
        backgroundImage: `url('https://images8.alphacoders.com/131/1313037.png')`,
      }}
    >
      <div className="bg-black/40 min-h-screen">
        {/* Navbar */}
        <nav className="backdrop-blur-lg bg-white/10 border-b border-white/20 px-6 py-4 flex justify-between items-center sticky top-0 z-20">
          <h1 className="text-2xl font-bold text-slate-100">YGODeck</h1>
          <div className="flex items-center gap-4">
            <span className="text-white">{session.user?.name}</span>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsOpenDeck(true)}
              className="relative cursor-pointer flex-1 text-sm px-2 py-1 rounded bg-green-600 text-white"
            >
              Your Deck
              {deck.length > 0 && (
                <motion.span
                  key={deck.length}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="absolute -top-3 -right-4 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full"
                >
                  {deck.length}
                </motion.span>
              )}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => signOut()}
              className="bg-red-600 px-3 py-1 rounded text-white hover:bg-red-700"
            >
              Logout
            </motion.button>
          </div>
        </nav>

        {/* Filter & Search */}
        <div className="p-4 flex flex-wrap items-center gap-4 justify-center">
          <input
            type="text"
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="px-3 py-2 rounded bg-white/20 text-white placeholder-slate-300"
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded bg-white/20 text-white"
          >
            {types.map((t) => (
              <option key={t} value={t} className="text-slate-600">
                {t}
              </option>
            ))}
          </select>
          <select
            value={perPage}
            onChange={(e) => setPerPage(Number(e.target.value))}
            className="px-3 py-2 rounded bg-white/20 text-white"
          >
            {[20, 50, 100].map((n) => (
              <option key={n} value={n} className="text-slate-600">
                {n} / page
              </option>
            ))}
          </select>
        </div>

        {/* Card Grid */}
        <main className="p-6">
          {loading && (
            <div className="text-center text-white">Loading cards...</div>
          )}
          {error && (
            <div className="text-center text-red-400">Error: {error}</div>
          )}
          <div className="flex flex-wrap gap-6 justify-center">
            {pageItems.map((card) => (
              <motion.article
                key={card.id}
                whileHover={{ scale: 1.05 }}
                className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-xl p-4 w-72"
              >
                <img
                  src={card.card_images?.[0]?.image_url}
                  alt={card.name}
                  className="w-full h-64 object-contain mb-2 rounded"
                />
                <h3 className="text-white font-semibold truncate">
                  {card.name}
                </h3>
                <p className="text-xs text-slate-300">{card.type}</p>
                <div className="flex gap-2 mt-2">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => addToDeck(card)}
                    className="flex-1 text-sm px-2 py-1 rounded bg-green-600 text-white"
                  >
                    + Deck
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setSelectedCard(card)}
                    className="flex-1 text-sm px-2 py-1 rounded bg-indigo-600 text-white"
                  >
                    Detail
                  </motion.button>
                </div>
              </motion.article>
            ))}
          </div>

          {/* Pagination */}
          <div className="mt-6 flex items-center justify-center gap-2 text-white">
            <button
              className="px-3 py-1 border rounded"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Prev
            </button>
            <div>
              Page {page} / {totalPages} — {filtered.length} results
            </div>
            <button
              className="px-3 py-1 border rounded"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next
            </button>
          </div>
        </main>

        {/* Modal Your Deck */}
        <AnimatePresence>
          {isOpenDeck && (
            <motion.section
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
            >
              <div className="backdrop-blur-xl bg-white/10 p-6 rounded-2xl max-w-3xl w-full relative">
                <button
                  onClick={() => setIsOpenDeck(false)}
                  className="absolute top-3 right-3 text-white text-lg"
                >
                  ✕
                </button>
                <h2 className="text-xl font-bold text-white mb-4">
                  Your Deck ({deck.length}/40)
                </h2>
                {deck.length === 0 ? (
                  <p className="text-slate-300">Belum ada kartu di deck.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {deck.map((card) => (
                      <div
                        key={card.id}
                        className="relative bg-white/10 p-2 rounded-lg"
                      >
                        <img
                          src={card.card_images?.[0]?.image_url}
                          alt={card.name}
                          className="w-full h-40 object-contain"
                        />
                        <p className="text-xs text-white truncate mt-1">
                          {card.name}
                        </p>
                        <button
                          onClick={() => removeFromDeck(card.id)}
                          className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Modal Detail */}
        <AnimatePresence>
          {selectedCard && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="backdrop-blur-xl bg-white/10 border border-white/20 p-6 rounded-2xl shadow-2xl w-[400px] max-w-[90%] text-white"
              >
                <h2 className="text-xl font-bold mb-4">{selectedCard.name}</h2>
                <img
                  src={selectedCard.card_images?.[0]?.image_url}
                  alt={selectedCard.name}
                  className="w-full h-64 object-contain mb-4 rounded"
                />
                <p className="text-sm text-slate-300 mb-2">
                  {selectedCard.type} • {selectedCard.race || "—"}
                </p>
                <p className="text-sm text-slate-400">{selectedCard.desc}</p>

                <div className="mt-4 flex justify-end">
                  <button
                    onClick={() => setSelectedCard(null)}
                    className="px-4 py-2 rounded bg-red-500 hover:bg-red-600 transition text-white font-medium"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
