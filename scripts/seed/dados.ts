// Gera todos os dados fictícios do seed (seção 8.2 do CLAUDE.md, v2).
// Função pura: mesma semente e mesma data de referência geram os mesmos dados.
// Nenhum nome, endereço ou marca real. Coordenadas aproximadas de Osasco.

import { distanciaKm } from "../../lib/regras/distancia";
import { sortearGrupo } from "../../lib/regras/grupo";

export type Restaurante = {
  id: string;
  nome: string;
  categoria: string;
  endereco: string;
  latitude: number;
  longitude: number;
  tem_salao: boolean;
  participa_comer_fora: boolean;
  usa_palavra_do_dia: boolean;
  lugares: number;
  ticket_mesa: number | null;
  custo_mesa: number | null;
  margem_minima: number;
  taxa_entrega: number;
  tempo_entrega: string;
  nota: number;
  avaliacoes: number;
  faixa_preco: string;
  abre: number;
  fecha: number;
  foto_capa: string | null;
  logo_sigla: string;
  logo_cor: string;
};
export type ItemCardapio = {
  id: string;
  restaurant_id: string;
  nome: string;
  descricao: string;
  categoria: "prato" | "entrada" | "bebida" | "sobremesa";
  preco_delivery: number | null;
  preco_salao: number | null;
  custo: number;
  foto: string | null;
  ordem: number;
};
export type Mesa = { id: string; restaurant_id: string; numero: number };
export type Ocupacao = { restaurant_id: string; dia_semana: number; hora: number; ocupacao_media: number; semanas: number };
export type Cliente = {
  id: string;
  primeiro_nome: string;
  endereco: string;
  latitude: number;
  longitude: number;
  grupo: "teste" | "controle";
  device_id: string;
  cenario: string | null;
};
export type ItemPedido = { menu_item_id: string; nome: string; preco: number; quantidade: number };
export type Pedido = {
  id: string;
  customer_id: string;
  restaurant_id: string;
  criado_em: string;
  status: "entregue";
  subtotal: number;
  taxa_entrega: number;
  taxa_servico: number;
  cupom: number;
  itens: ItemPedido[];
};

export const SEMENTE = 2028;
export const ID_RESTAURANTE_DEMO = "rest_nonna_rosa";
export const ID_CLIENTE_DEMO = "cli_lucas";
// Clientes fixos dos cenários da seção 9.
export const CLIENTES_CENARIO = { lucas: "cli_lucas", carla: "cli_carla", rafael: "cli_rafael", bia: "cli_bia" } as const;
export const ID_CAMPANHA_DEMO = "camp_nonna_rosa";
export const TOTAL_CLIENTES = 600;
export const FREGUESES_NONNA_PERTO = 0.8; // parte dos clientes a até 3 km que pede da Nonna Rosa
export const HORAS_ABERTO = Array.from({ length: 13 }, (_, i) => 11 + i); // 11h a 23h
const SEMANAS_OCUPACAO = 4;
const DIAS_PEDIDOS = 91; // cerca de 3 meses
const TAXA_SERVICO = 0.99;
const DIA_MS = 24 * 60 * 60 * 1000;

// Sorteio com semente (mulberry32): os dados saem sempre iguais.
export function criarSorteio(semente: number) {
  let a = semente >>> 0;
  const proximo = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    numero: proximo,
    entre: (min: number, max: number) => min + proximo() * (max - min),
    inteiro: (min: number, max: number) => Math.floor(min + proximo() * (max - min + 1)),
    item: <T>(lista: T[]) => lista[Math.floor(proximo() * lista.length)],
  };
}

const arred = (v: number, casas = 2) => Math.round(v * 10 ** casas) / 10 ** casas;

// Ponto a uma distância (km) e direção (graus) de outro ponto.
export function deslocar(lat: number, lng: number, km: number, graus: number) {
  const rad = (graus * Math.PI) / 180;
  const dLat = (km * Math.cos(rad)) / 111.32;
  const dLng = (km * Math.sin(rad)) / (111.32 * Math.cos((lat * Math.PI) / 180));
  return { latitude: arred(lat + dLat, 6), longitude: arred(lng + dLng, 6) };
}

export { distanciaKm };

// Fotos de comida: Unsplash, licença livre, sem marca nem restaurante real.
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?w=720&q=70&auto=format&fit=crop`;
export const FOTOS = {
  lasanha: unsplash("1709429790175-b02bb1b19207"),
  tiramisu: unsplash("1792354912044-2db32d86cbe2"),
  pizzaBurrata: unsplash("1758157835961-5db4a033390b"),
  salao: unsplash("1766832255363-c9f060ade8b0"),
};

// Centro fictício da demo (região central de Osasco). A Cantina Nonna Rosa fica aqui.
const CENTRO = { latitude: -23.5329, longitude: -46.7917 };

// Cardápio da Nonna Rosa: [nome, descrição, categoria, delivery, salão, custo, foto?].
// Preço do salão um pouco menor (sem embalagem); vinho em taça e pizza só no salão.
// A pizza de burrata é o prêmio da cartela (o tiramisù já é a cortesia do horário tranquilo).
type LinhaCardapio = [string, string, ItemCardapio["categoria"], number | null, number | null, number, string?];
const CARDAPIO_NONNA: LinhaCardapio[] = [
  ["Lasanha à bolonhesa", "Massa fresca, ragù de carne cozido por 6 horas e bechamel gratinado.", "prato", 64.9, 59.9, 18, FOTOS.lasanha],
  ["Fettuccine ao funghi", "Massa fresca, cogumelos frescos e secos, creme e parmesão.", "prato", 62.9, 57.9, 17],
  ["Nhoque ao sugo", "Nhoque de batata feito na casa, molho de tomate e manjericão.", "prato", 54.9, 49.9, 12],
  ["Risoto de limão siciliano", "Arroz arbóreo, limão siciliano, parmesão e manteiga.", "prato", 66.9, 62.9, 19],
  ["Spaghetti à carbonara", "Guanciale, gema, pecorino e pimenta-do-reino.", "prato", 58.9, 54.9, 15],
  ["Parmegiana de berinjela", "Berinjela empanada, molho de tomate e muçarela gratinada.", "prato", 56.9, 52.9, 14],
  ["Pizza de burrata e presunto cru", "Massa de longa fermentação, burrata inteira, presunto cru, rúcula e tomatinhos. Só no salão.", "prato", null, 89.9, 28, FOTOS.pizzaBurrata],
  ["Bruschetta de tomate", "Pão italiano tostado, tomate, alho e manjericão.", "entrada", 29.9, 26.9, 6],
  ["Burrata com tomates", "Burrata, tomates assados, pesto e torradas.", "entrada", 49.9, 44.9, 16],
  ["Polpettine", "Almôndegas ao sugo com parmesão.", "entrada", 36.9, 32.9, 9],
  ["Vinho tinto da casa (taça)", "Taça de 150 ml. Só no salão.", "bebida", null, 26.9, 8],
  ["Soda italiana", "Xarope de frutas vermelhas e água com gás.", "bebida", 16.9, 14.9, 3],
  ["Tiramisù", "Biscoito embebido em café, creme de mascarpone e cacau.", "sobremesa", 24.9, 21.9, 6, FOTOS.tiramisu],
  ["Panna cotta", "Com calda de frutas vermelhas.", "sobremesa", 22.9, 19.9, 5],
  ["Cannoli siciliano", "Massa crocante recheada com ricota e laranja.", "sobremesa", 19.9, 17.9, 4],
];
export const ITENS_NONNA = {
  lasanha: "item_nonna_01",
  pizza: "item_nonna_07",
  tiramisu: "item_nonna_13",
};

// Perfil de movimento do salão: como a ocupação varia por hora em cada tipo de dia.
type Perfil = "cantina" | "almoco" | "noite" | "lanche";
type Base = Omit<Restaurante, "latitude" | "longitude" | "foto_capa" | "tempo_entrega" | "faixa_preco" | "abre" | "fecha"> &
  Partial<Pick<Restaurante, "tempo_entrega" | "faixa_preco" | "abre" | "fecha" | "foto_capa">> & {
    km: number;
    graus: number;
    perfil: Perfil;
    cardapio: LinhaCardapio[];
  };

// Itens dos outros restaurantes: custo em torno de 30% do preço; salão R$ 2 mais barato.
const simples = (nome: string, categoria: ItemCardapio["categoria"], preco: number): LinhaCardapio => [
  nome, "", categoria, preco, arred(preco - 2), arred(preco * 0.3),
];
const soDelivery = (nome: string, categoria: ItemCardapio["categoria"], preco: number): LinhaCardapio => [
  nome, "", categoria, preco, null, arred(preco * 0.3),
];

const RESTAURANTES: Base[] = [
  {
    id: ID_RESTAURANTE_DEMO, nome: "Cantina Nonna Rosa", categoria: "Italiana",
    endereco: "Rua das Oliveiras, 418 · Centro, Osasco", km: 0, graus: 0, perfil: "cantina",
    tem_salao: true, participa_comer_fora: true, usa_palavra_do_dia: true, lugares: 40,
    ticket_mesa: 180, custo_mesa: 70, margem_minima: 0.3, taxa_entrega: 7.99, tempo_entrega: "40-50 min",
    nota: 4.8, avaliacoes: 1247, faixa_preco: "$$", abre: 11, fecha: 23, foto_capa: FOTOS.salao,
    logo_sigla: "NR", logo_cor: "#7a1f1f", cardapio: CARDAPIO_NONNA,
  },
  {
    id: "rest_brasa_do_bairro", nome: "Brasa do Bairro", categoria: "Hamburgueria",
    endereco: "Av. dos Ipês, 845 · Vila Yara, Osasco", km: 1.6, graus: 40, perfil: "noite",
    tem_salao: true, participa_comer_fora: true, usa_palavra_do_dia: false, lugares: 32,
    ticket_mesa: 108, custo_mesa: 48, margem_minima: 0.3, taxa_entrega: 7.99, nota: 4.6, avaliacoes: 830,
    logo_sigla: "BB", logo_cor: "#b4451f",
    cardapio: [simples("Burger da casa", "prato", 34.9), simples("Burger duplo", "prato", 42.9), simples("Batata rústica", "entrada", 18.9), simples("Milkshake", "bebida", 19.9)],
  },
  {
    id: "rest_sushi_kaze", nome: "Sushi Kaze", categoria: "Japonesa",
    endereco: "Rua dos Bambus, 33 · Bela Vista, Osasco", km: 2.1, graus: 130, perfil: "noite",
    tem_salao: true, participa_comer_fora: true, usa_palavra_do_dia: false, lugares: 48,
    ticket_mesa: 184, custo_mesa: 88, margem_minima: 0.28, taxa_entrega: 9.99, faixa_preco: "$$$", nota: 4.7, avaliacoes: 2104,
    logo_sigla: "SK", logo_cor: "#1d1d1f",
    cardapio: [simples("Combinado 20 peças", "prato", 79.9), simples("Temaki salmão", "prato", 32.9), simples("Hot roll", "entrada", 28.9), simples("Yakisoba", "prato", 44.9)],
  },
  {
    id: "rest_cantinho_da_vovo", nome: "Cantinho da Vovó Nena", categoria: "Brasileira",
    endereco: "Rua das Mangueiras, 410 · Presidente Altino, Osasco", km: 1.1, graus: 250, perfil: "almoco",
    tem_salao: true, participa_comer_fora: true, usa_palavra_do_dia: false, lugares: 60,
    ticket_mesa: 76, custo_mesa: 34, margem_minima: 0.25, taxa_entrega: 5.99, faixa_preco: "$", nota: 4.5, avaliacoes: 642,
    logo_sigla: "VN", logo_cor: "#2f6b3a",
    cardapio: [simples("Prato feito de frango", "prato", 26.9), simples("Feijoada individual", "prato", 34.9), simples("Parmegiana com arroz", "prato", 36.9), simples("Suco natural", "bebida", 9.9)],
  },
  {
    id: "rest_acai_da_praca", nome: "Açaí da Praça", categoria: "Açaí",
    endereco: "Praça das Palmeiras, 12 · Centro, Osasco", km: 0.6, graus: 300, perfil: "lanche",
    tem_salao: true, participa_comer_fora: false, usa_palavra_do_dia: false, lugares: 16,
    ticket_mesa: 52, custo_mesa: 22, margem_minima: 0.3, taxa_entrega: 4.99, tempo_entrega: "20-30 min", faixa_preco: "$", nota: 4.4, avaliacoes: 389,
    logo_sigla: "AP", logo_cor: "#5b2a6e",
    cardapio: [simples("Açaí 500 ml", "sobremesa", 22.9), simples("Açaí 700 ml", "sobremesa", 28.9)],
  },
  {
    id: "rest_bar_do_ze_luiz", nome: "Bar do Zé Luiz", categoria: "Bar e petiscos",
    endereco: "Rua do Comércio, 77 · Km 18, Osasco", km: 2.6, graus: 190, perfil: "noite",
    tem_salao: true, participa_comer_fora: true, usa_palavra_do_dia: false, lugares: 44,
    ticket_mesa: 144, custo_mesa: 62, margem_minima: 0.3, taxa_entrega: 8.99, nota: 4.6, avaliacoes: 977,
    logo_sigla: "ZL", logo_cor: "#c9a227",
    cardapio: [simples("Porção de mandioca", "entrada", 32.9), simples("Isca de frango", "entrada", 38.9), simples("Bolinho de bacalhau", "entrada", 44.9), simples("Caipirinha", "bebida", 19.9)],
  },
  {
    id: "rest_cozinha_da_serra", nome: "Cozinha da Serra", categoria: "Brasileira",
    endereco: "Rua dos Eucaliptos, 230 · Jardim Agu, Osasco", km: 1.9, graus: 80, perfil: "almoco",
    tem_salao: true, participa_comer_fora: false, usa_palavra_do_dia: false, lugares: 36,
    ticket_mesa: 88, custo_mesa: 40, margem_minima: 0.25, taxa_entrega: 6.99, faixa_preco: "$", nota: 4.5, avaliacoes: 511,
    logo_sigla: "CS", logo_cor: "#8a5a2b",
    cardapio: [simples("Virado à paulista", "prato", 32.9), simples("Escondidinho de carne seca", "prato", 38.9), simples("Pudim", "sobremesa", 12.9)],
  },
  // Restaurantes só de delivery (segundo o briefing, 75% dos parceiros operam só com delivery).
  {
    id: "rest_pastel_do_vale", nome: "Pastelaria do Vale", categoria: "Lanches",
    endereco: "Rua das Acácias, 58 · Vila Campesina, Osasco", km: 1.4, graus: 160, perfil: "lanche",
    tem_salao: false, participa_comer_fora: false, usa_palavra_do_dia: false, lugares: 0,
    ticket_mesa: null, custo_mesa: null, margem_minima: 0.3, taxa_entrega: 5.99, tempo_entrega: "25-35 min", faixa_preco: "$", nota: 4.3, avaliacoes: 288,
    logo_sigla: "PV", logo_cor: "#d17a00",
    cardapio: [soDelivery("Pastel de carne", "prato", 12.9), soDelivery("Pastel de queijo", "prato", 11.9), soDelivery("Caldo de cana", "bebida", 9.9)],
  },
  {
    id: "rest_marmita_fit", nome: "Marmita Leve", categoria: "Saudável",
    endereco: "Rua dos Girassóis, 301 · Jardim das Flores, Osasco", km: 2.3, graus: 340, perfil: "almoco",
    tem_salao: false, participa_comer_fora: false, usa_palavra_do_dia: false, lugares: 0,
    ticket_mesa: null, custo_mesa: null, margem_minima: 0.3, taxa_entrega: 0, nota: 4.4, avaliacoes: 402,
    logo_sigla: "ML", logo_cor: "#3f7d4e",
    cardapio: [soDelivery("Marmita frango grelhado", "prato", 27.9), soDelivery("Marmita carne magra", "prato", 31.9)],
  },
  {
    id: "rest_wok_express", nome: "Wok Express", categoria: "Chinesa",
    endereco: "Av. das Cerejeiras, 1020 · Rochdale, Osasco", km: 3.2, graus: 220, perfil: "noite",
    tem_salao: false, participa_comer_fora: false, usa_palavra_do_dia: false, lugares: 0,
    ticket_mesa: null, custo_mesa: null, margem_minima: 0.3, taxa_entrega: 8.99, nota: 4.3, avaliacoes: 615,
    logo_sigla: "WE", logo_cor: "#a51c1c",
    cardapio: [soDelivery("Frango xadrez", "prato", 36.9), soDelivery("Rolinho primavera", "entrada", 14.9), soDelivery("Yakisoba de carne", "prato", 39.9)],
  },
];

// Ocupação esperada por dia (0 = domingo) e hora, antes do ruído.
// Padrão do CLAUDE.md: picos no almoço de semana e na sexta e sábado à noite.
// Na Nonna Rosa, salão vazio na terça e na quarta à noite e no fim de tarde.
function ocupacaoBase(perfil: Perfil, dia: number, hora: number) {
  const fimDeSemana = dia === 0 || dia === 6;
  const almoco = hora >= 11 && hora <= 14;
  const tarde = hora >= 15 && hora <= 17;
  const noite = hora >= 18;
  const fortes = dia === 5 || dia === 6; // sexta e sábado
  const vale = dia >= 1 && dia <= 3; // segunda a quarta

  let v: number;
  if (almoco) v = fimDeSemana ? 0.7 : 0.78;
  else if (tarde) v = fimDeSemana ? 0.4 : 0.15;
  else if (noite) v = fortes ? 0.86 : vale ? 0.3 : dia === 4 ? 0.55 : 0.6; // quinta 55%, domingo 60%
  else v = 0.3;

  if (perfil === "almoco") v = almoco ? v + 0.08 : noite ? v * 0.45 : v;
  if (perfil === "noite") v = almoco ? v * 0.55 : v;
  if (perfil === "lanche") v = tarde ? v + 0.35 : noite ? v * 0.8 : v * 0.7;
  if (perfil === "cantina") {
    if (tarde) v = fimDeSemana ? 0.35 : 0.12;
    if (noite && hora <= 22) v = fortes ? 0.9 : dia === 2 || dia === 3 ? 0.22 : dia === 1 ? 0.45 : v;
    if (hora === 23) v *= 0.6;
  }
  if (hora === 23 && perfil !== "cantina") v *= 0.65;
  return Math.max(0.03, Math.min(0.98, v));
}

const NOMES = [
  "Ana", "Bruno", "Camila", "Diego", "Eduarda", "Felipe", "Gabriela", "Heitor", "Isabela", "João",
  "Karina", "Leonardo", "Mariana", "Nicolas", "Olívia", "Pedro", "Rafaela", "Samara", "Thiago", "Valéria",
  "Wesley", "Yasmin", "Caio", "Débora", "Enzo", "Fernanda", "Gustavo", "Helena", "Igor", "Júlia",
  "Larissa", "Matheus", "Natália", "Otávio", "Paula", "Renato", "Sofia", "Tatiane", "Vinícius", "Beatriz",
];
const RUAS = ["Rua dos Ipês", "Rua das Hortênsias", "Rua dos Jasmins", "Av. das Palmeiras", "Rua das Violetas", "Rua dos Cravos"];

export function gerarDados(referencia: Date, semente = SEMENTE) {
  const s = criarSorteio(semente);
  const diasAtras = (dias: number, hora: number, minuto = 0) => {
    const d = new Date(referencia.getTime() - dias * DIA_MS);
    d.setHours(hora, minuto, 0, 0);
    return d;
  };

  const restaurantes: Restaurante[] = RESTAURANTES.map(({ km, graus, perfil, cardapio, ...r }) => ({
    tempo_entrega: "40-50 min", faixa_preco: "$$", abre: 11, fecha: 23, foto_capa: null,
    ...(void perfil, void cardapio, r),
    ...deslocar(CENTRO.latitude, CENTRO.longitude, km, graus),
  }));
  const perfis = new Map(RESTAURANTES.map((r) => [r.id, r.perfil]));
  const comSalao = restaurantes.filter((r) => r.tem_salao);

  // Cardápios.
  const cardapio: ItemCardapio[] = RESTAURANTES.flatMap((r) =>
    r.cardapio.map(([nome, descricao, categoria, preco_delivery, preco_salao, custo, foto], i) => ({
      id: `${r.id.replace("rest_", "item_").replace("item_nonna_rosa", "item_nonna")}_${String(i + 1).padStart(2, "0")}`,
      restaurant_id: r.id,
      nome, descricao, categoria, preco_delivery, preco_salao, custo,
      foto: foto ?? null,
      ordem: i + 1,
    })),
  );
  const deliveryDe = (restId: string) => cardapio.filter((i) => i.restaurant_id === restId && i.preco_delivery !== null);
  const item = (id: string) => cardapio.find((i) => i.id === id)!;

  // Mesas: uma a cada 4 lugares.
  const mesas: Mesa[] = comSalao.flatMap((r) =>
    Array.from({ length: Math.ceil(r.lugares / 4) }, (_, i) => ({
      id: `${r.id.replace("rest_", "mesa_")}_${String(i + 1).padStart(2, "0")}`,
      restaurant_id: r.id,
      numero: i + 1,
    })),
  );

  // Ocupação: média de 4 semanas simuladas, com ruído por dia.
  const ocupacao: Ocupacao[] = [];
  for (const r of comSalao) {
    for (let dia = 0; dia < 7; dia++) {
      for (const hora of HORAS_ABERTO) {
        const base = ocupacaoBase(perfis.get(r.id)!, dia, hora);
        let soma = 0;
        for (let sem = 0; sem < SEMANAS_OCUPACAO; sem++) soma += Math.max(0, Math.min(1, base + s.entre(-0.08, 0.08)));
        ocupacao.push({ restaurant_id: r.id, dia_semana: dia, hora, ocupacao_media: arred(soma / SEMANAS_OCUPACAO, 3), semanas: SEMANAS_OCUPACAO });
      }
    }
  }

  // Clientes dos cenários (seção 9) e mais 596 sorteados num raio de 5 km.
  // Eram 300; com isso a Nonna Rosa tinha só uns 40 fregueses e os resultados não diziam nada.
  const perto = (km: number, graus: number) => deslocar(CENTRO.latitude, CENTRO.longitude, km, graus);
  const clientes: Cliente[] = [
    // Grupos forçados para cada cenário funcionar (registrado em DECISOES.md).
    { id: CLIENTES_CENARIO.lucas, primeiro_nome: "Lucas", endereco: "Rua dos Ipês, 95 · Casa", ...perto(1.2, 35), grupo: "teste", device_id: "disp_lucas", cenario: "lucas" },
    { id: CLIENTES_CENARIO.carla, primeiro_nome: "Carla", endereco: "Rua das Hortênsias, 210 · Apto 32", ...perto(0.9, 110), grupo: "teste", device_id: "disp_carla", cenario: "carla" },
    { id: CLIENTES_CENARIO.rafael, primeiro_nome: "Rafael", endereco: "Av. das Palmeiras, 1500 · Apto 81", ...perto(1.5, 200), grupo: "teste", device_id: "disp_rafael", cenario: "rafael" },
    { id: CLIENTES_CENARIO.bia, primeiro_nome: "Bia", endereco: "Rua dos Jasmins, 44 · Casa 2", ...perto(0.8, 300), grupo: "controle", device_id: "disp_bia", cenario: "bia" },
  ];
  for (let i = 1; clientes.length < TOTAL_CLIENTES; i++) {
    const km = 5 * Math.sqrt(s.numero()); // espalhado de forma uniforme na área do círculo
    clientes.push({
      id: `cli_${String(i).padStart(3, "0")}`,
      primeiro_nome: s.item(NOMES),
      endereco: `${s.item(RUAS)}, ${s.inteiro(10, 1999)}`,
      ...perto(km, s.entre(0, 360)),
      grupo: sortearGrupo(s.numero()), // 80% teste, 20% controle (regra 6.6)
      device_id: `disp_${String(i).padStart(3, "0")}`,
      cenario: null,
    });
  }
  // Quatro contas no mesmo aparelho, para a demo do alerta de check-in suspeito (6.5).
  for (const i of [291, 292, 293, 294]) clientes[i].device_id = "disp_compartilhado_01";

  // Pedidos de delivery dos últimos ~3 meses.
  const pedidos: Pedido[] = [];
  const criarPedido = (cliente: Cliente, rest: Restaurante, quando: Date, fixo?: ItemPedido[]) => {
    const itens = fixo ?? (() => {
      const qtd = s.inteiro(1, 3);
      const escolhidos = new Map<string, ItemPedido>();
      for (let k = 0; k < qtd; k++) {
        const it = s.item(deliveryDe(rest.id));
        const atual = escolhidos.get(it.id);
        if (atual) atual.quantidade++;
        else escolhidos.set(it.id, { menu_item_id: it.id, nome: it.nome, preco: it.preco_delivery!, quantidade: 1 });
      }
      return [...escolhidos.values()];
    })();
    const subtotal = arred(itens.reduce((t, it) => t + it.preco * it.quantidade, 0));
    const cupom = fixo ? 0 : s.numero() < 0.25 ? s.item([5, 10, 15]) : 0;
    pedidos.push({
      id: "",
      customer_id: cliente.id,
      restaurant_id: rest.id,
      criado_em: quando.toISOString(),
      status: "entregue",
      subtotal,
      taxa_entrega: rest.taxa_entrega,
      taxa_servico: TAXA_SERVICO,
      cupom: Math.min(cupom, subtotal),
      itens,
    });
  };
  const horarioDoPedido = (dias: number) => {
    const hora = s.numero() < 0.35 ? s.inteiro(11, 14) : s.inteiro(18, 22);
    return diasAtras(dias, hora, s.inteiro(0, 59));
  };

  const nonna = restaurantes.find((r) => r.id === ID_RESTAURANTE_DEMO)!;
  const freguesesNonna: Cliente[] = [];
  for (const c of clientes) {
    if (c.cenario) continue;
    // Restaurantes favoritos: de 1 a 3, com preferência pelos mais perto.
    const ordenados = [...restaurantes].sort((a, b) => distanciaKm(c, a) - distanciaKm(c, b));
    const qtdFavoritos = s.inteiro(1, 3);
    const favoritos = new Set<Restaurante>();
    while (favoritos.size < qtdFavoritos) favoritos.add(ordenados[Math.min(ordenados.length - 1, Math.floor(s.numero() ** 2 * ordenados.length))]);
    // 80% dos clientes num raio de 3 km pedem da Nonna Rosa: é o restaurante da demo, e o
    // painel de resultados precisa de público para comparar teste e controle (DECISOES, 12/12).
    if (distanciaKm(c, nonna) <= 3 && s.numero() < FREGUESES_NONNA_PERTO) favoritos.add(nonna);
    if (favoritos.has(nonna)) freguesesNonna.push(c);

    const emQueda = s.numero() < 0.2; // 20% dos clientes pedem cada vez menos
    for (const rest of favoritos) {
      const porSemana = s.entre(0.15, 1.1);
      for (let d = DIAS_PEDIDOS; d >= 1; d--) {
        let taxa = porSemana / 7;
        if (emQueda && d <= 30) taxa *= 0.25;
        else if (emQueda && d <= 60) taxa *= 0.7;
        if (s.numero() < taxa) criarPedido(c, rest, horarioDoPedido(d));
      }
    }
  }

  // Clientes dos cenários: pedidos fixos da Nonna Rosa.
  const lasanha = item(ITENS_NONNA.lasanha);
  const umaLasanha: ItemPedido[] = [{ menu_item_id: lasanha.id, nome: lasanha.nome, preco: lasanha.preco_delivery!, quantidade: 1 }];
  const [lucas, carla, rafael, bia] = clientes;
  for (let d = DIAS_PEDIDOS; d >= 1; d--) {
    const dia = new Date(referencia.getTime() - d * DIA_MS).getDay();
    if (dia === 5) criarPedido(lucas, nonna, diasAtras(d, 20, s.inteiro(0, 30)), umaLasanha); // toda sexta
    if (dia === 4 && d % 14 < 7) criarPedido(carla, nonna, diasAtras(d, 19, s.inteiro(0, 50))); // quinta sim, quinta não
    if (dia === 0) criarPedido(rafael, nonna, diasAtras(d, 13, s.inteiro(0, 50))); // todo domingo no almoço
    if (dia === 6) criarPedido(bia, nonna, diasAtras(d, 20, s.inteiro(0, 50))); // todo sábado
  }

  // Ids em ordem de data, para ficar fácil de ler no painel do Supabase.
  pedidos.sort((a, b) => a.criado_em.localeCompare(b.criado_em));
  pedidos.forEach((p, i) => (p.id = `ped_${String(i + 1).padStart(5, "0")}`));

  // Campanha da Nonna Rosa (seção 6.3), aprovada há 10 semanas: deixa o fluxo do cliente
  // funcionando sozinho. Quando a Dona Márcia aprovar a dela no copiloto, esta é pausada.
  const aprovadaEm = diasAtras(70, 10);
  const campanhas = [
    {
      id: ID_CAMPANHA_DEMO,
      restaurant_id: ID_RESTAURANTE_DEMO,
      status: "ativa" as const,
      dias: [2, 3], // terça e quarta
      hora_inicio: 19,
      hora_fim: 22,
      item_2por1: ITENS_NONNA.lasanha,
      dois_por_um_so_no_horario: true,
      bonus_tipo: "cortesia" as const,
      bonus_item: ITENS_NONNA.tiramisu,
      selos_cartela: 5,
      premio_item: ITENS_NONNA.pizza,
      limite_diario: 12,
      teto_diario: 15,
      explicacao_ia:
        "Terça e quarta, das 19h às 22h, o salão fica abaixo de 30%. A lasanha é o prato mais pedido no delivery e o 2 por 1 cabe na margem. O tiramisù custa R$ 6 e puxa a visita no horário tranquilo; a pizza de burrata é um prêmio que só existe no salão.",
      materiais: null,
      criado_em: aprovadaEm.toISOString(),
      aprovada_em: aprovadaEm.toISOString(),
    },
  ];

  // Histórico do salão: alguns fregueses já vieram (base do convite de "volta", 6.2).
  const checkins: object[] = [];
  const cartelas: object[] = [];
  const selos: object[] = [];
  const usos: object[] = [];
  const mesasNonna = mesas.filter((m) => m.restaurant_id === ID_RESTAURANTE_DEMO);
  const ocioso = (d: Date) => [2, 3].includes(d.getDay()) && d.getHours() >= 19 && d.getHours() < 22;
  const registrarVisitas = (c: Cliente, datas: Date[]) => {
    const cartelaId = `cartela_${c.id}`;
    cartelas.push({
      id: cartelaId, customer_id: c.id, restaurant_id: ID_RESTAURANTE_DEMO, campaign_id: ID_CAMPANHA_DEMO,
      selos_necessarios: 5, premio_item: ITENS_NONNA.pizza,
      criado_em: datas[0].toISOString(),
      valida_ate: new Date(datas[0].getTime() + 91 * DIA_MS).toISOString(), // 3 meses
      concluida_em: null,
    });
    datas.forEach((quando, i) => {
      const id = `chk_${c.id}_${i + 1}`;
      const noHorario = ocioso(quando);
      checkins.push({
        id, customer_id: c.id, restaurant_id: ID_RESTAURANTE_DEMO, campaign_id: ID_CAMPANHA_DEMO,
        table_id: s.item(mesasNonna).id, origem: "qr_mesa", distancia_m: null,
        criado_em: quando.toISOString(), em_horario_ocioso: noHorario, device_id: c.device_id,
      });
      // Bônus de cortesia: o selo é sempre 1.
      selos.push({ id: `selo_${c.id}_${i + 1}`, stamp_card_id: cartelaId, customer_id: c.id, restaurant_id: ID_RESTAURANTE_DEMO, checkin_id: id, quantidade: 1, criado_em: quando.toISOString() });
      const uso = (tipo: string, itemId: string) =>
        usos.push({ id: `uso_${c.id}_${i + 1}_${tipo}`, customer_id: c.id, restaurant_id: ID_RESTAURANTE_DEMO, campaign_id: ID_CAMPANHA_DEMO, checkin_id: id, tipo, menu_item_id: itemId, usado_em: new Date(quando.getTime() + 5 * 60 * 1000).toISOString() });
      if (i === 0 && noHorario) uso("dois_por_um", ITENS_NONNA.lasanha); // primeira visita, no horário do convite
      if (noHorario) uso("cortesia", ITENS_NONNA.tiramisu);
    });
  };
  // Uma terça ou quarta às 19h-21h, perto de `dias` atrás.
  const tercaOuQuarta = (dias: number) => {
    let d = dias;
    while (![2, 3].includes(new Date(referencia.getTime() - d * DIA_MS).getDay())) d++;
    return diasAtras(d, s.inteiro(19, 21), s.inteiro(0, 50));
  };

  // Carla (cenário 2): 2 de 5 selos, última visita há 25 dias.
  registrarVisitas(carla, [tercaOuQuarta(52), diasAtras(25, 20, 15)]);
  // 24 fregueses do grupo de teste com 1 a 3 visitas nas últimas 9 semanas.
  for (const c of freguesesNonna.filter((c) => c.grupo === "teste").slice(0, 24)) {
    const vezes = s.inteiro(1, 3);
    const datas = Array.from({ length: vezes }, () => (s.numero() < 0.6 ? tercaOuQuarta(s.inteiro(5, 63)) : diasAtras(s.inteiro(5, 63), s.inteiro(12, 21), s.inteiro(0, 59))));
    // Uma visita por dia no máximo, em ordem.
    const unicas = [...new Map(datas.map((d) => [d.toDateString(), d])).values()].sort((a, b) => a.getTime() - b.getTime());
    registrarVisitas(c, unicas);
  }

  return { restaurantes, cardapio, mesas, ocupacao, clientes, pedidos, campanhas, checkins, cartelas, selos, usos };
}
