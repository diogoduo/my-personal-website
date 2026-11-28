import type { DetailedHTMLProps, HTMLAttributes } from "react";

// <model-viewer> é um custom element; aqui o TypeScript passa a aceitá-lo no JSX.
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> &
        Record<string, unknown>;
    }
  }
}
