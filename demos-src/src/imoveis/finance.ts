// Simulação de financiamento imobiliário (aproximada, para a demo).

export interface Simulation {
  financed: number;
  months: number;
  monthlyRate: number;
  /** tabela Price: parcela fixa */
  price: number;
  /** SAC: primeira e última parcela (vão diminuindo) */
  sacFirst: number;
  sacLast: number;
  /** total pago na tabela Price */
  totalPrice: number;
}

/** Taxa ao ano (ex.: 0.115) convertida em taxa ao mês equivalente */
export const monthlyFromAnnual = (annual: number) => (1 + annual) ** (1 / 12) - 1;

export function simulate(propertyValue: number, downPayment: number, years: number, annualRate: number): Simulation {
  const financed = Math.max(0, propertyValue - downPayment);
  const months = Math.round(years * 12);
  const i = monthlyFromAnnual(annualRate);

  const price = financed === 0 ? 0 : i === 0 ? financed / months : (financed * i) / (1 - (1 + i) ** -months);
  const amortization = financed / months;

  return {
    financed,
    months,
    monthlyRate: i,
    price,
    sacFirst: amortization + financed * i,
    sacLast: amortization + amortization * i,
    totalPrice: price * months,
  };
}
