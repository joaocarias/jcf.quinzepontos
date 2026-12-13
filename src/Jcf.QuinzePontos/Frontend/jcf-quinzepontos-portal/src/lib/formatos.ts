export const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const inteiro = new Intl.NumberFormat('pt-BR')
// A data do sorteio é gravada como meia-noite UTC; formatar em UTC evita voltar um dia.
export const data = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' })
