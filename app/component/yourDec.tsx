"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Card = {
  id: number;
  name: string;
  image: string;
};

export default function YourDeckModal({
  isOpen,
  onClose,
  deck,
  removeFromDeck,
}: {
  isOpen: boolean;
  onClose: () => void;
  deck: Card[];
  removeFromDeck: (id: number) => void;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Modal Container */}
          <motion.div
            className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 w-[90%] max-w-2xl shadow-xl relative"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
          >
            {/* Close Button */}
            <button
              className="absolute top-3 right-3 text-white bg-red-600 rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-700 transition"
              onClick={onClose}
            >
              ✕
            </button>

            {/* Title */}
            <h2 className="text-2xl font-bold text-white mb-4">Your Deck</h2>

            {/* Deck Content */}
            {deck.length === 0 ? (
              <p className="text-gray-300">Belum ada kartu di deck.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {deck.map((card) => (
                  <motion.div
                    key={card.id}
                    className="bg-white/20 rounded-xl p-2 shadow-md relative group"
                    whileHover={{ scale: 1.05 }}
                  >
                    <img
                      src={card.image}
                      alt={card.name}
                      className="w-full h-40 object-cover rounded-lg"
                    />
                    <p className="text-white text-sm mt-2">{card.name}</p>

                    {/* Remove Button */}
                    <button
                      onClick={() => removeFromDeck(card.id)}
                      className="absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition"
                    >
                      Remove
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
