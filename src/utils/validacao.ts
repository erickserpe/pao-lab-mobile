// Converte o texto digitado num número, aceitando vírgula ("12,5") ou ponto ("12.5").
// Devolve NaN quando o campo está vazio ou não é um número.
export function lerNumero(texto: string): number {
  const limpo = texto.trim().replace(',', '.');
  if (limpo === '') return NaN;
  return Number(limpo);
}

// Valida se o valor está dentro da faixa; devolve a mensagem de erro ou undefined.
export function validarFaixa(valor: number, min: number, max: number, nomeCampo: string, unidade = ''): string | undefined {
  if (Number.isNaN(valor)) return `Informe ${nomeCampo}.`;
  if (valor < min || valor > max) return `${capitalizar(nomeCampo)} deve ficar entre ${min}${unidade} e ${max}${unidade}.`;
  return undefined;
}

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
