import { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import Modal from "./Modal";
import { whatsappLink } from "./whatsapp";

interface WhatsAppPreviewProps {
  open: boolean;
  onClose: () => void;
  /** nome da loja que receberia a mensagem */
  business: string;
  message: string;
  title?: string;
}

// Mostra a mensagem como ela chegaria no WhatsApp da loja. Na demo,
// o botão abre o WhatsApp sem destinatário (a pessoa escolhe o contato).
export default function WhatsAppPreview({
  open,
  onClose,
  business,
  message,
  title = "Mensagem pronta para o WhatsApp",
}: WhatsAppPreviewProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      width="28rem"
      className="font-[system-ui]"
      footer={
        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <a
            href={whatsappLink(message)}
            target="_blank"
            rel="noopener"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1f8f4e] px-4 py-3 font-semibold text-white hover:bg-[#187841]"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            Abrir no WhatsApp
            <span className="sr-only">(abre em nova aba)</span>
          </a>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-black/15 px-4 py-3 font-medium hover:bg-black/5"
          >
            {copied ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <Copy className="size-4" aria-hidden="true" />
            )}
            {copied ? "Copiada" : "Copiar mensagem"}
          </button>
        </div>
      }
    >
      <p className="text-sm text-black/60">
        É assim que a mensagem chega para <strong className="text-black/80">{business}</strong>.
      </p>

      {/* Bolha no estilo do WhatsApp */}
      <div className="mt-4 rounded-xl bg-[#e6ddd4] p-3">
        <div className="ml-auto max-w-[92%] rounded-lg rounded-tr-none bg-[#d9fdd3] px-3 py-2 text-[0.92rem] leading-snug whitespace-pre-wrap text-[#111b21] shadow-sm">
          {message}
          <span className="mt-1 block text-right text-[0.7rem] text-black/45">
            {new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} ✓✓
          </span>
        </div>
      </div>

      <p className="mt-4 text-sm text-black/60">
        Nesta demonstração o WhatsApp abre sem destinatário: você escolhe para quem enviar.
        No site de verdade, a mensagem vai direto para o número da loja.
      </p>
    </Modal>
  );
}
