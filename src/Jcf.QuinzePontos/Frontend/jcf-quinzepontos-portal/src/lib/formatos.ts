export const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const inteiro = new Intl.NumberFormat('pt-BR')
/** Valor em reais sem o símbolo, para colunas cujo cabeçalho já diz "(R$)". */
export const valor = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
// A data do sorteio é gravada como meia-noite UTC; formatar em UTC evita voltar um dia.
export const data = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' })
