import { describe, expect, it } from "vitest";
import { campanhaForno, em, ocupacaoForno } from "./exemplos";
import {
  classificarOcupacao,
  dentroDaJanela,
  faixasOciosas,
  fimDaValidade,
  instanteLocal,
  momentoLocal,
  proximaJanela,
  validarHorariosCampanha,
  verificarFaixa,
} from "./horario";

describe("6.1 horário ocioso e pico", () => {
  it("abaixo de 40% é ocioso", () => {
    expect(classificarOcupacao(0.39)).toBe("ocioso");
    expect(classificarOcupacao(0)).toBe("ocioso");
  });
  it("exatamente 40% já não é ocioso", () => {
    expect(classificarOcupacao(0.4)).toBe("normal");
  });
  it("75% ou mais é pico", () => {
    expect(classificarOcupacao(0.75)).toBe("pico");
    expect(classificarOcupacao(0.749)).toBe("normal");
  });
});

describe("dia e hora no fuso de São Paulo", () => {
  it("converte UTC para a hora local", () => {
    // 22h UTC de terça = 19h em São Paulo, ainda terça
    expect(momentoLocal(em("2026-12-15T22:00:00Z"))).toMatchObject({ dia: 2, hora: 19, data: "2026-12-15" });
    // 01h UTC de quarta = 22h de terça em São Paulo
    expect(momentoLocal(em("2026-12-16T01:00:00Z"))).toMatchObject({ dia: 2, hora: 22 });
  });
  it("monta o instante de uma hora local", () => {
    expect(instanteLocal("2026-12-15", 18).toISOString()).toBe("2026-12-15T21:00:00.000Z");
  });
});

describe("faixa da campanha: cada hora precisa ser ociosa", () => {
  it("terça das 18h às 20h é ociosa", () => {
    expect(verificarFaixa(ocupacaoForno, 2, 18, 20).ociosa).toBe(true);
  });
  it("bloqueia se uma única hora da faixa não for ociosa, mesmo com média baixa", () => {
    const ocupacao = [
      { dia_semana: 2, hora: 18, ocupacao_media: 0.1 },
      { dia_semana: 2, hora: 19, ocupacao_media: 0.1 },
      { dia_semana: 2, hora: 20, ocupacao_media: 0.45 }, // média 22%, mas 20h não é ociosa
    ];
    const r = verificarFaixa(ocupacao, 2, 18, 21);
    expect(r.ociosa).toBe(false);
    expect(r.foraDoLimite.map((h) => h.hora)).toEqual([20]);
  });
  it("hora sem dado não conta como ociosa", () => {
    expect(verificarFaixa(ocupacaoForno, 2, 9, 11).ociosa).toBe(false);
  });
  it("campanha em horário de pico é bloqueada", () => {
    const r = validarHorariosCampanha({ dias: [5], hora_inicio: 19, hora_fim: 21 }, ocupacaoForno);
    expect(r.ok).toBe(false);
    expect(r.semPico).toBe(false);
  });
  it("campanha com um dia bom e um dia ruim é bloqueada", () => {
    expect(validarHorariosCampanha({ dias: [2, 5], hora_inicio: 18, hora_fim: 20 }, ocupacaoForno).ok).toBe(false);
  });
  it("campanha sem dias é bloqueada", () => {
    expect(validarHorariosCampanha({ dias: [], hora_inicio: 18, hora_fim: 20 }, ocupacaoForno).ok).toBe(false);
  });
  it("campanha da demo passa", () => {
    expect(validarHorariosCampanha(campanhaForno, ocupacaoForno).ok).toBe(true);
  });
});

describe("faixas ociosas da semana", () => {
  it("junta horas seguidas numa faixa só", () => {
    const terca = faixasOciosas(ocupacaoForno).filter((f) => f.dia_semana === 2);
    expect(terca).toEqual([{ dia_semana: 2, hora_inicio: 18, hora_fim: 22, ocupacao_media: 0.25 }]);
  });
});

describe("janela e validade da campanha", () => {
  it("terça 19h está dentro; terça 20h já está fora (fim exclusivo)", () => {
    expect(dentroDaJanela(em("2026-12-15T19:00:00-03:00"), campanhaForno)).toBe(true);
    expect(dentroDaJanela(em("2026-12-15T20:00:00-03:00"), campanhaForno)).toBe(false);
    expect(dentroDaJanela(em("2026-12-15T17:59:00-03:00"), campanhaForno)).toBe(false);
  });
  it("sexta 19h está fora", () => {
    expect(dentroDaJanela(em("2026-12-18T19:00:00-03:00"), campanhaForno)).toBe(false);
  });
  it("validade termina 21 dias depois da aprovação", () => {
    expect(fimDaValidade(campanhaForno)?.toISOString()).toBe("2027-01-01T15:00:00.000Z");
    expect(fimDaValidade({ ...campanhaForno, aprovada_em: null })).toBeNull();
  });
  it("na sexta, a próxima janela é a terça seguinte às 18h", () => {
    const j = proximaJanela(em("2026-12-11T21:00:00-03:00"), campanhaForno);
    expect(j?.data).toBe("2026-12-15");
    expect(j?.inicio.toISOString()).toBe("2026-12-15T21:00:00.000Z");
  });
  it("durante a janela, a próxima é a própria janela de hoje", () => {
    expect(proximaJanela(em("2026-12-15T19:30:00-03:00"), campanhaForno)?.data).toBe("2026-12-15");
  });
  it("depois da janela de terça, a próxima é a quarta", () => {
    expect(proximaJanela(em("2026-12-15T20:30:00-03:00"), campanhaForno)?.data).toBe("2026-12-16");
  });
  it("não devolve janela depois que a campanha vence", () => {
    expect(proximaJanela(em("2026-12-30T21:00:00-03:00"), campanhaForno)).toBeNull();
  });
  it("respeita o horizonte de 7 dias", () => {
    const soDomingo = { ...campanhaForno, dias: [0], aprovada_em: "2026-12-14T12:00:00-03:00" };
    // segunda 14/12: o domingo 20/12 está a 6 dias, dentro do horizonte
    expect(proximaJanela(em("2026-12-14T21:00:00-03:00"), soDomingo)?.data).toBe("2026-12-20");
    // horizonte de 3 dias não chega ao domingo
    expect(proximaJanela(em("2026-12-14T21:00:00-03:00"), soDomingo, 3)).toBeNull();
  });
});
