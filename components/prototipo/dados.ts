// Dados fictícios do protótipo visual (Etapa 9). Nada aqui vem do banco ainda.
// Fotos: Unsplash, licença livre. Só comida e um salão genérico, nenhum restaurante real.

const unsplash = (id: string, largura: number) =>
  `https://images.unsplash.com/photo-${id}?w=${largura * 2}&q=70&auto=format&fit=crop`;

export const FOTOS = {
  lasanha: (l = 360) => unsplash("1709429790175-b02bb1b19207", l),
  lasanhaTravessa: (l = 360) => unsplash("1770908811367-e1232962e81b", l),
  tiramisu: (l = 360) => unsplash("1792354912044-2db32d86cbe2", l),
  pizza: (l = 360) => unsplash("1758157835961-5db4a033390b", l),
  salao: (l = 360) => unsplash("1766832255363-c9f060ade8b0", l),
};

export const CANTINA = {
  nome: "Cantina Nonna Rosa",
  sigla: "NR",
  distancia: "1,2 km",
  categoria: "Italiana",
  preco: "$$",
  horario: "11:30-23:00",
  endereco: "Rua das Oliveiras, 418 · Centro, Osasco",
  mesa: 7,
};

export const PEDIDO = {
  item: "Lasanha à bolonhesa",
  totalComEntrega: "R$ 73,88", // 64,90 + entrega 7,99 + serviço 0,99
  pagamento: "Pix",
  enderecoCliente: "Rua dos Ipês, 95 · Casa",
  previsao: "20:41 - 20:51",
  confirmadoAs: "19:58",
};

// Textos que, no produto, a IA escreve e o código confere (seção 7).
export const TEXTOS_IA = {
  tituloConvite: "Sua lasanha, agora na mesa", // até 40 caracteres
  textoConvite: "2 por 1 na primeira visita ao salão. Terça e quarta à noite, o tiramisù é cortesia.", // até 120
  recado: "Que bom ter você aqui! A lasanha sai do forno agora. Peça o tiramisù: hoje é por nossa conta. Márcia", // até 140
};

export const OFERTAS = {
  doisPorUm: { titulo: "2 por 1 na primeira visita", item: "Lasanha à bolonhesa", precoSalao: "R$ 59,90" },
  bonus: { titulo: "Cortesia no horário tranquilo", item: "Tiramisù na compra de um prato" },
  // Prêmio só do salão: o tiramisù já é a cortesia do horário tranquilo.
  cartela: { selos: 5, premio: "uma pizza de burrata e presunto cru" },
  horarios: ["Ter 19h-22h", "Qua 19h-22h"],
};

export const PALAVRA_DO_DIA = "manjericão";

// Visita da demo: terça seguinte ao pedido, no horário tranquilo.
export const VISITA = {
  data: "15/12",
  dataLonga: "terça, 15 de dez.",
  hora: "19:41",
  cartelaValidaAte: "15/03/2027", // 3 meses, como no app real
};
