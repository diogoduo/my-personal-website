import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

type Variant = "center" | "drawer" | "sheet";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** center: caixa no meio; drawer: painel à direita; sheet: sobe de baixo no celular e fica no meio no computador */
  variant?: Variant;
  /** largura máxima no computador */
  width?: string;
  footer?: ReactNode;
  /** classes extras do painel (cores, fonte do tema da demo) */
  className?: string;
  /** estilo do painel (variáveis CSS do tema) */
  style?: React.CSSProperties;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Modal({
  open,
  onClose,
  title,
  children,
  variant = "center",
  width = "32rem",
  footer,
  className = "",
  style,
}: ModalProps) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    const previous = document.activeElement as HTMLElement | null;
    const scrollY = window.scrollY;
    document.body.style.overflow = "hidden";

    // Foca o primeiro campo (ou o painel) ao abrir
    requestAnimationFrame(() => {
      const first = panel.current?.querySelector<HTMLElement>(
        "[data-autofocus]",
      ) ?? panel.current;
      first?.focus();
    });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
      }
      // Mantém o Tab dentro do modal
      if (event.key === "Tab" && panel.current) {
        const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.scrollTo(0, scrollY);
      previous?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  const position = {
    center: "items-end sm:items-center justify-center p-0 sm:p-4",
    sheet: "items-end sm:items-center justify-center p-0 sm:p-4",
    drawer: "items-stretch justify-end",
  }[variant];

  const panelShape = {
    center:
      "w-full max-h-[92dvh] rounded-t-2xl sm:rounded-2xl anim-slide-up sm:anim-pop",
    sheet: "w-full max-h-[92dvh] rounded-t-2xl sm:rounded-2xl anim-slide-up sm:anim-pop",
    drawer: "h-dvh w-full anim-slide-left",
  }[variant];

  return createPortal(
    <div className={`fixed inset-0 z-[100] flex ${position}`}>
      <div
        className="absolute inset-0 bg-black/45 anim-fade"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative flex flex-col overflow-hidden bg-white text-[#1c1c1c] shadow-2xl outline-none ${panelShape} ${className}`}
        style={{ maxWidth: width, ...style }}
      >
        <div className="flex items-center justify-between gap-4 border-b border-black/10 px-5 py-4">
          <h2 id={titleId} className="text-lg font-semibold leading-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 grid size-9 shrink-0 place-items-center rounded-full hover:bg-black/5"
            aria-label="Fechar"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="border-t border-black/10 px-5 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
