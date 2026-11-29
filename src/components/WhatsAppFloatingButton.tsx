export function WhatsAppFloatingButton() {
  return (
    <div className="fixed bottom-4 sm:bottom-5 left-4 sm:left-6 z-40">
      <a
        href="https://wa.me/221784857324?text=Bonjour%20SEN%20AGRICOLE%2C%20je%20souhaite%20des%20informations%20sur%20vos%20produits."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Discuter directement sur WhatsApp avec SEN AGRICOLE au 78 485 73 24"
        className="inline-flex items-center gap-2.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#79A85A] hover:bg-[#669449] text-white text-sm font-semibold shadow-[0_10px_24px_-6px_rgba(23,76,53,0.35)] border border-white/25 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 fill-current shrink-0"
          aria-hidden="true"
        >
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-2.99 0-1.42.74-2.12 1.01-2.41.26-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.14.07.15.12.32.02.51-.1.19-.15.32-.29.48-.15.17-.3.38-.43.51-.14.15-.29.31-.12.6.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.69-.17 1.37z" />
        </svg>
        <span className="whitespace-nowrap">
          WhatsApp <span className="hidden sm:inline font-mono tabular-nums font-medium">· 78 485 73 24</span>
        </span>
      </a>
    </div>
  );
}
