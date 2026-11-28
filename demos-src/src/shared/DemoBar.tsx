import { useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, RotateCcw } from "lucide-react";

interface DemoBarProps {
  /** Nos sistemas: volta os dados para o exemplo inicial */
  onReset?: () => void;
}

// Faixa fina no topo de todas as demos: avisa que é demonstração,
// leva de volta ao portfólio e, nos sistemas, restaura os dados.
export default function DemoBar({ onReset }: DemoBarProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="relative z-50 bg-[#0b1730] font-[system-ui] text-[13px] text-[#c9d6ea]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2">
        <a
          href="../#prototipos"
          className="inline-flex items-center gap-1.5 font-medium text-white hover:underline"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Portfólio do Diogo
        </a>

        <span className="hidden text-[#8fa3c2] sm:inline">
          Demonstração com dados fictícios. Pode clicar em tudo.
        </span>

        <div className="ml-auto flex items-center gap-3">
          <Link to="/" className="hover:text-white hover:underline">
            Outras demos
          </Link>

          {onReset &&
            (confirming ? (
              <span className="inline-flex items-center gap-2">
                <span className="hidden sm:inline">Apagar o que você fez?</span>
                <button
                  type="button"
                  className="rounded bg-white/15 px-2 py-0.5 text-white hover:bg-white/25"
                  onClick={() => {
                    onReset();
                    setConfirming(false);
                  }}
                >
                  Restaurar
                </button>
                <button
                  type="button"
                  className="hover:text-white"
                  onClick={() => setConfirming(false)}
                >
                  Cancelar
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="inline-flex items-center gap-1 hover:text-white"
                title="Volta os dados para o exemplo inicial"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Restaurar dados
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
