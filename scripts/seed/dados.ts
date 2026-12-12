// Gera todos os dados fictícios do seed (seção 8.2 do CLAUDE.md).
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
  lugares: number;
  ticket_medio: number;
  custo_medio: number;
  margem_minima: number;
  taxa_entrega: number;
  cardapio: { nome: string; preco: number }[];
};
export type Mesa = { id: string; restaurant_id: string; numero: number };
export type Ocupacao = { restaurant_id: string; dia_semana: number; hora: number; ocupacao_media: number; semanas: number };
export type Cliente = { id: string; primeiro_nome: string; latitude: number; longitude: number; grupo: "teste" | "controle"; device_id: string };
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
  itens: { nome: string; preco: number; quantidade: number }[];
};

export const SEMENTE = 2028;
export const ID_RESTAURANTE_DEMO = "rest_forno_da_vila";
export const ID_CLIENTE_DEMO = "cli_lucas";
export const HORAS_ABERTO = Array.from({ length: 13 }, (_, i) => 11 + i); // 11h a 23h
const SEMANAS_OCUPACAO = 4;
const DIAS_PEDIDOS = 91; // cerca de 3 meses
const TAXA_SERVICO = 0.99;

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

// Centro fictício da demo (região central de Osasco). A Forno da Vila fica aqui.
const CENTRO = { latitude: -23.5329, longitude: -46.7917 };

// Perfil de movimento do salão: como a ocupação varia por hora em cada tipo de dia.
type Perfil = "pizzaria" | "almoco" | "noite" | "lanche";
const RESTAURANTES: (Omit<Restaurante, "latitude" | "longitude"> & { km: number; graus: number; perfil: Perfil })[] = [
  {
    id: ID_RESTAURANTE_DEMO, nome: "Pizzaria Forno da Vila", categoria: "Pizzaria",
    endereco: "Rua das Laranjeiras, 120 · Centro, Osasco", km: 0, graus: 0, perfil: "pizzaria",
    tem_salao: true, lugares: 40, ticket_medio: 68, custo_medio: 30, margem_minima: 0.3, taxa_entrega: 14.99,
    cardapio: [
      { nome: "Pizza grande de calabresa", preco: 39.9 }, { nome: "Borda de catupiry", preco: 6.9 },
      { nome: "Pizza grande de margherita", preco: 42.9 }, { nome: "Pizza broto de chocolate", preco: 29.9 },
      { nome: "Refrigerante 2 L", preco: 12.9 },
    ],
  },
  {
    id: "rest_brasa_do_bairro", nome: "Brasa do Bairro", categoria: "Hamburgueria",
    endereco: "Av. dos Ipês, 845 · Vila Yara, Osasco", km: 1.6, graus: 40, perfil: "noite",
    tem_salao: true, lugares: 32, ticket_medio: 54, custo_medio: 24, margem_minima: 0.3, taxa_entrega: 7.99,
    cardapio: [
      { nome: "Burger da casa", preco: 34.9 }, { nome: "Burger duplo", preco: 42.9 },
      { nome: "Batata rústica", preco: 18.9 }, { nome: "Milkshake", preco: 19.9 },
    ],
  },
  {
    id: "rest_sushi_kaze", nome: "Sushi Kaze", categoria: "Japonesa",
    endereco: "Rua dos Bambus, 33 · Bela Vista, Osasco", km: 2.1, graus: 130, perfil: "noite",
    tem_salao: true, lugares: 48, ticket_medio: 92, custo_medio: 44, margem_minima: 0.28, taxa_entrega: 9.99,
    cardapio: [
      { nome: "Combinado 20 peças", preco: 79.9 }, { nome: "Temaki salmão", preco: 32.9 },
      { nome: "Hot roll", preco: 28.9 }, { nome: "Yakisoba", preco: 44.9 },
    ],
  },
  {
    id: "rest_cantinho_da_vovo", nome: "Cantinho da Vovó Nena", categoria: "Brasileira",
    endereco: "Rua das Mangueiras, 410 · Presidente Altino, Osasco", km: 1.1, graus: 250, perfil: "almoco",
    tem_salao: true, lugares: 60, ticket_medio: 38, custo_medio: 17, margem_minima: 0.25, taxa_entrega: 5.99,
    cardapio: [
      { nome: "Prato feito de frango", preco: 26.9 }, { nome: "Feijoada individual", preco: 34.9 },
      { nome: "Parmegiana com arroz", preco: 36.9 }, { nome: "Suco natural", preco: 9.9 },
    ],
  },
  {
    id: "rest_acai_da_praca", nome: "Açaí da Praça", categoria: "Açaí",
    endereco: "Praça das Palmeiras, 12 · Centro, Osasco", km: 0.6, graus: 300, perfil: "lanche",
    tem_salao: true, lugares: 16, ticket_medio: 26, custo_medio: 11, margem_minima: 0.3, taxa_entrega: 4.99,
    cardapio: [
      { nome: "Açaí 500 ml", preco: 22.9 }, { nome: "Açaí 700 ml", preco: 28.9 }, { nome: "Adicional de leite ninho", preco: 4.5 },
    ],
  },
  {
    id: "rest_bar_do_ze_luiz", nome: "Bar do Zé Luiz", categoria: "Bar e petiscos",
    endereco: "Rua do Comércio, 77 · Km 18, Osasco", km: 2.6, graus: 190, perfil: "noite",
    tem_salao: true, lugares: 44, ticket_medio: 72, custo_medio: 31, margem_minima: 0.3, taxa_entrega: 8.99,
    cardapio: [
      { nome: "Porção de mandioca", preco: 32.9 }, { nome: "Isca de frango", preco: 38.9 },
      { nome: "Bolinho de bacalhau", preco: 44.9 }, { nome: "Caipirinha", preco: 19.9 },
    ],
  },
  {
    id: "rest_cozinha_da_serra", nome: "Cozinha da Serra", categoria: "Brasileira",
    endereco: "Rua dos Eucaliptos, 230 · Jardim Agu, Osasco", km: 1.9, graus: 80, perfil: "almoco",
    tem_salao: true, lugares: 36, ticket_medio: 44, custo_medio: 20, margem_minima: 0.25, taxa_entrega: 6.99,
    cardapio: [
      { nome: "Virado à paulista", preco: 32.9 }, { nome: "Escondidinho de carne seca", preco: 38.9 },
      { nome: "Pudim", preco: 12.9 },
    ],
  },
  // Restaurantes só de delivery (segundo o briefing, 75% dos parceiros operam só com delivery).
  {
    id: "rest_pastel_do_vale", nome: "Pastelaria do Vale", categoria: "Lanches",
    endereco: "Rua das Acácias, 58 · Vila Campesina, Osasco", km: 1.4, graus: 160, perfil: "lanche",
    tem_salao: false, lugares: 0, ticket_medio: 32, custo_medio: 13, margem_minima: 0.3, taxa_entrega: 5.99,
    cardapio: [{ nome: "Pastel de carne", preco: 12.9 }, { nome: "Pastel de queijo", preco: 11.9 }, { nome: "Caldo de cana", preco: 9.9 }],
  },
  {
    id: "rest_marmita_fit", nome: "Marmita Leve", categoria: "Saudável",
    endereco: "Rua dos Girassóis, 301 · Jardim das Flores, Osasco", km: 2.3, graus: 340, perfil: "almoco",
    tem_salao: false, lugares: 0, ticket_medio: 35, custo_medio: 15, margem_minima: 0.3, taxa_entrega: 0,
    cardapio: [{ nome: "Marmita frango grelhado", preco: 27.9 }, { nome: "Marmita carne magra", preco: 31.9 }],
  },
  {
    id: "rest_wok_express", nome: "Wok Express", categoria: "Chinesa",
    endereco: "Av. das Cerejeiras, 1020 · Rochdale, Osasco", km: 3.2, graus: 220, perfil: "noite",
    tem_salao: false, lugares: 0, ticket_medio: 48, custo_medio: 21, margem_minima: 0.3, taxa_entrega: 8.99,
    cardapio: [{ nome: "Frango xadrez", preco: 36.9 }, { nome: "Rolinho primavera", preco: 14.9 }, { nome: "Yakisoba de carne", preco: 39.9 }],
  },
];

// Ocupação esperada por dia (0 = domingo) e hora, antes do ruído.
// Padrão do CLAUDE.md: picos no almoço de semana e na sexta e sábado à noite;
// vales na segunda, terça e quarta à noite.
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
  if (perfil === "pizzaria") {
    if (almoco) v *= 0.55;
    if (noite && hora <= 22) v = fortes ? 0.88 : vale ? (dia === 1 ? 0.33 : 0.24) : v;
    if (hora === 23) v *= 0.6;
  }
  if (hora === 23 && perfil !== "pizzaria") v *= 0.65;
  return Math.max(0.03, Math.min(0.98, v));
}

const NOMES = [
  "Ana", "Bruno", "Carla", "Diego", "Eduarda", "Felipe", "Gabriela", "Heitor", "Isabela", "João",
  "Karina", "Leonardo", "Mariana", "Nicolas", "Olívia", "Pedro", "Rafaela", "Samara", "Thiago", "Valéria",
  "Wesley", "Yasmin", "Caio", "Débora", "Enzo", "Fernanda", "Gustavo", "Helena", "Igor", "Júlia",
  "Larissa", "Matheus", "Natália", "Otávio", "Paula", "Renato", "Sofia", "Tatiane", "Vinícius", "Bianca",
];

export function gerarDados(referencia: Date, semente = SEMENTE) {
  const s = criarSorteio(semente);

  const restaurantes: Restaurante[] = RESTAURANTES.map(({ km, graus, perfil, ...r }) => ({
    ...(void perfil, r),
    ...deslocar(CENTRO.latitude, CENTRO.longitude, km, graus),
  }));
  const perfis = new Map(RESTAURANTES.map((r) => [r.id, r.perfil]));
  const comSalao = restaurantes.filter((r) => r.tem_salao);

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

  // Clientes: 300 num raio de 5 km da Forno da Vila. Lucas é o cliente da demo.
  const clientes: Cliente[] = [
    {
      id: ID_CLIENTE_DEMO, primeiro_nome: "Lucas",
      ...deslocar(CENTRO.latitude, CENTRO.longitude, 1.2, 35),
      grupo: "teste", // forçado no grupo de teste para a demo funcionar (registrado em DECISOES.md)
      device_id: "disp_lucas",
    },
  ];
  for (let i = 1; i < 300; i++) {
    const km = 5 * Math.sqrt(s.numero()); // espalhado de forma uniforme na área do círculo
    clientes.push({
      id: `cli_${String(i).padStart(3, "0")}`,
      primeiro_nome: s.item(NOMES),
      ...deslocar(CENTRO.latitude, CENTRO.longitude, km, s.entre(0, 360)),
      grupo: sortearGrupo(s.numero()), // 80% teste, 20% controle (regra 6.6)
      device_id: `disp_${String(i).padStart(3, "0")}`,
    });
  }
  // Quatro contas no mesmo aparelho, para a demo do alerta de check-in suspeito (6.5).
  for (const i of [291, 292, 293, 294]) clientes[i].device_id = "disp_compartilhado_01";

  // Pedidos de delivery dos últimos ~3 meses.
  const pedidos: Pedido[] = [];
  const fimDoDia = new Date(referencia);
  let n = 0;
  const criarPedido = (cliente: Cliente, rest: Restaurante, quando: Date, fixo?: Pedido["itens"]) => {
    const itens = fixo ?? (() => {
      const qtd = s.inteiro(1, 3);
      const escolhidos = new Map<string, { nome: string; preco: number; quantidade: number }>();
      for (let k = 0; k < qtd; k++) {
        const it = s.item(rest.cardapio);
        const atual = escolhidos.get(it.nome);
        if (atual) atual.quantidade++;
        else escolhidos.set(it.nome, { ...it, quantidade: 1 });
      }
      return [...escolhidos.values()];
    })();
    const subtotal = arred(itens.reduce((t, it) => t + it.preco * it.quantidade, 0));
    const cupom = fixo ? 10 : s.numero() < 0.25 ? s.item([5, 10, 15]) : 0;
    pedidos.push({
      id: `ped_${String(++n).padStart(5, "0")}`,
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
  const horarioDoPedido = (diasAtras: number) => {
    const d = new Date(fimDoDia);
    d.setDate(d.getDate() - diasAtras);
    const hora = s.numero() < 0.35 ? s.inteiro(11, 14) : s.inteiro(18, 22);
    d.setHours(hora, s.inteiro(0, 59), 0, 0);
    return d;
  };

  const demo = restaurantes.find((r) => r.id === ID_RESTAURANTE_DEMO)!;
  for (const c of clientes) {
    if (c.id === ID_CLIENTE_DEMO) continue;
    // Restaurantes favoritos: de 1 a 3, com preferência pelos mais perto.
    const ordenados = [...restaurantes].sort((a, b) => distanciaKm(c, a) - distanciaKm(c, b));
    const qtdFavoritos = s.inteiro(1, 3);
    const favoritos = new Set<Restaurante>();
    while (favoritos.size < qtdFavoritos) favoritos.add(ordenados[Math.min(ordenados.length - 1, Math.floor(s.numero() ** 2 * ordenados.length))]);
    // Um terço dos clientes num raio de 3 km pede da Forno da Vila, para a campanha ter público.
    if (distanciaKm(c, demo) <= 3 && s.numero() < 0.35) favoritos.add(demo);

    const emQueda = s.numero() < 0.2; // 20% dos clientes pedem cada vez menos
    for (const rest of favoritos) {
      const porSemana = s.entre(0.15, 1.1);
      for (let diasAtras = DIAS_PEDIDOS; diasAtras >= 1; diasAtras--) {
        let taxa = porSemana / 7;
        if (emQueda && diasAtras <= 30) taxa *= 0.25;
        else if (emQueda && diasAtras <= 60) taxa *= 0.7;
        if (s.numero() < taxa) criarPedido(c, rest, horarioDoPedido(diasAtras));
      }
    }
  }

  // Lucas: pede da Forno da Vila toda semana, sempre na sexta à noite, o mesmo pedido.
  const lucas = clientes[0];
  const pedidoLucas = [
    { nome: "Pizza grande de calabresa", preco: 39.9, quantidade: 1 },
    { nome: "Borda de catupiry", preco: 6.9, quantidade: 1 },
  ];
  for (let diasAtras = DIAS_PEDIDOS; diasAtras >= 1; diasAtras--) {
    const d = new Date(fimDoDia);
    d.setDate(d.getDate() - diasAtras);
    if (d.getDay() === 5) {
      d.setHours(20, s.inteiro(0, 30), 0, 0);
      criarPedido(lucas, demo, d, pedidoLucas);
    }
  }

  // Ids em ordem de data, para ficar fácil de ler no painel do Supabase.
  pedidos.sort((a, b) => a.criado_em.localeCompare(b.criado_em));
  pedidos.forEach((p, i) => (p.id = `ped_${String(i + 1).padStart(5, "0")}`));
  // Campanha de exemplo da Forno da Vila (decisão do Samuel): deixa o fluxo do cliente
  // funcionando sozinho. Quando a Dona Márcia aprovar a dela no copiloto, esta é pausada.
  const campanhas = [
    {
      id: "camp_exemplo_forno",
      restaurant_id: ID_RESTAURANTE_DEMO,
      status: "ativa" as const,
      dias: [2, 3], // terça e quarta
      hora_inicio: 18,
      hora_fim: 20,
      desconto_reais: 15,
      desconto_maximo: 20,
      validade_dias: 21,
      limite_diario: 10,
      teto_diario_usos: 10,
      explicacao_ia: "Campanha de exemplo criada pelo seed: terça e quarta, das 18h às 20h, com R$ 15 de desconto.",
      materiais: null,
      criado_em: referencia.toISOString(),
      aprovada_em: referencia.toISOString(),
    },
  ];

  return { restaurantes, mesas, ocupacao, clientes, pedidos, campanhas };
}
