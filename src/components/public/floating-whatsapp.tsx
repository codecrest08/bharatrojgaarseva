import { MessageCircle } from "lucide-react";

export function FloatingWhatsApp({ href }: { href: string }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="no-print fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-lg transition hover:scale-105 hover:bg-[#1ebe57]"
      aria-label="WhatsApp support"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}
