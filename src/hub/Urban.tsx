import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { BarraPole, SAIDA, useRolagemSuave, CHEGADA, atraso } from "./movimento";

const AGENDA = "https://cashbarber.com.br/dmens";
const WHATSAPP = "https://wa.me/5581987979894";
const INSTAGRAM = "https://www.instagram.com/dmensbarbearia/";

type Categoria = "Cabelo" | "Barba" | "Rosto";

/* Serviços e fotos reais do site atual da D'Mens. */
const SERVICOS: { nome: string; texto: string; foto: string; cat: Categoria }[] = [
  { nome: "Corte", texto: "Técnica moderna e acabamento impecável.", foto: "s-corte", cat: "Cabelo" },
  { nome: "Barba com ozonioterapia", texto: "Desinfecção e revitalização profunda da barba.", foto: "s-barba-com-ozonioterapia", cat: "Barba" },
  { nome: "Corte infantil", texto: "Atendimento cuidadoso e descontraído para os pequenos.", foto: "s-corte-infantil", cat: "Cabelo" },
  { nome: "Platinado", texto: "Descoloração completa para um visual marcante.", foto: "s-platinado", cat: "Cabelo" },
  { nome: "Sobrancelha", texto: "Design e modelagem na navalha.", foto: "s-sobrancelha", cat: "Rosto" },
  { nome: "Selagem", texto: "Proteção, brilho intenso e fios disciplinados.", foto: "s-selagem", cat: "Cabelo" },
  { nome: "Máscara black", texto: "Limpeza profunda dos poros.", foto: "s-mascara-black", cat: "Rosto" },
  { nome: "Luzes", texto: "Luzes e mechas para um visual iluminado.", foto: "s-luzes", cat: "Cabelo" },
  { nome: "Higienização capilar", texto: "Limpeza profunda do couro cabeludo.", foto: "s-higienizacao-capilar", cat: "Cabelo" },
  { nome: "Esfoliação facial", texto: "Remove impurezas e células mortas da pele.", foto: "s-esfoliacao-facial", cat: "Rosto" },
  { nome: "Epilação nasal", texto: "Técnica segura e rápida.", foto: "s-epilacao-nasal", cat: "Rosto" },
];

/* Plano à venda na CashBarber (conferido em 16/12/2026, área do assinante). */
const PLANO = {
  nome: "Corte e Barba Elite",
  valor: "139,90",
  inclui: ["Corte", "Barba", "Acabamento (pezinho)"],
};
const BENEFICIOS = ["Corte, barba e pezinho à vontade", "Segunda a sábado, nas duas unidades", "Agenda aberta 7 dias antes", "10% em outros serviços e produtos"];
const EXTRAS = ["Alisamento", "Coloração de cabelo", "Coloração de barba", "Hidratação de cabelo", "Hidratação de barba", "Lavagem especial", "Epilação de ouvido", "Corte com o Denys"];

const CAPITULOS = [
  {
    titulo: "Nossa história",
    texto: "A D'Mens nasceu do sonho de criar um espaço feito para o homem de hoje: um lugar para cortar o cabelo, fazer a barba e sair melhor do que entrou.",
    foto: "historia",
  },
  {
    titulo: "Nossa equipe",
    texto: "Barbeiros com especialidades diferentes, que se atualizam em cursos e workshops para trazer o que há de novo, sem perder a técnica clássica.",
    foto: "equipe",
  },
  {
    titulo: "Denys Lima, fundador",
    texto: "Mais de 15 anos de experiência na barbearia. Lidera a equipe com a mesma régua que usa na própria cadeira.",
    foto: "denys",
  },
];

const UNIDADES = [
  {
    nome: "Jardim Fragoso",
    endereco: "Av. da Integração, 93",
    foto: "fachada-b",
    extras: ["Estacionamento próprio", "Wi-Fi", "Ar-condicionado", "Atendimento VIP"],
    mapa: "https://www.google.com/maps/search/?api=1&query=Av.+da+Integra%C3%A7%C3%A3o+93+Olinda+PE",
  },
  {
    nome: "Jardim Atlântico",
    endereco: "Av. Fagundes Varela, 365",
    foto: "fachada-a",
    extras: ["Estacionamento", "Wi-Fi", "Ar-condicionado", "Ambiente moderno"],
    mapa: "https://www.google.com/maps/search/?api=1&query=Av.+Fagundes+Varela+365+Olinda+PE",
  },
];

const CURSOS = [
  ["Barbeiro Profissional", "Do zero ao profissional"],
  ["Gestão de Barbearia", "Para quem quer empreender"],
  ["Especialização Avançada", "Master class para quem já corta"],
];

const PERGUNTAS = [
  ["Como funciona a assinatura?", "Você paga um valor fixo por mês e faz corte, barba e pezinho quantas vezes quiser, de segunda a sábado. A agenda abre com 7 dias de antecedência e o assinante tem 10% de desconto nos outros serviços e nos produtos."],
  ["Como cancelo ou mudo o plano?", "É só falar com a recepção de qualquer uma das unidades."],
  ["Como faço para agendar?", "Pela agenda online, no botão Agendar, ou pelo WhatsApp. Atendemos de segunda a sábado."],
  ["Quais formas de pagamento vocês aceitam?", "Dinheiro, cartão de débito e crédito, Pix e transferência. O plano é pago no cartão de crédito."],
  ["Vocês cortam cabelo de criança?", "Sim. O corte infantil tem atendimento cuidadoso e no ritmo da criança."],
  ["Qual a diferença entre a Urban e a D'Mens Concept?", "A Urban é a D'Mens de Olinda, com duas unidades e o Club D'Mens de assinatura. A Concept é a casa premium da marca, no Espinheiro, em Recife."],
];

const foto = (n: string) => `/urban/${n}.webp`;

/* ------------------------------------------------------------------ */

function Topo() {
  const { scrollY } = useScroll();
  const [rolou, setRolou] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setRolou(v > 40));
  return (
    <header className={`u-topo ${rolou ? "u-topo--rolou" : ""}`}>
      <a href="/?p=0.1" aria-label="D'Mens Barbearia, início">
        <img src={foto("logo-negativo")} alt="D'Mens Barbearia" width={700} height={194} className="u-topo__logo" />
      </a>
      <nav className="u-topo__nav" aria-label="Seções">
        <a href="#club">Club</a>
        <a href="#servicos">Serviços</a>
        <a href="#unidades">Unidades</a>
        <a href="#duvidas">Dúvidas</a>
      </nav>
      <a className="u-botao u-botao--pequeno" href={AGENDA} target="_blank" rel="noreferrer">
        Agendar
      </a>
    </header>
  );
}

/*
 * Abertura: o "SEMPRE." cai como um carimbo. Ao rolar, a cadeira gira de leve
 * sobre o próprio eixo e a faixa de serviços passa inclinada por baixo, como uma faixa de rua.
 */
function Abertura() {
  const ref = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const giro = useTransform(p, [0, 1], [0, reduzir ? 0 : -28]);
  const yCadeira = useTransform(p, [0, 1], ["0%", reduzir ? "0%" : "-8%"]);
  const opCadeira = useTransform(p, [0.35, 0.85], [1, reduzir ? 1 : 0.25]);
  const yTexto = useTransform(p, [0, 1], ["0%", reduzir ? "0%" : "-30%"]);
  return (
    <section ref={ref} className="u-abertura">
      <span className="u-abertura__faixas" aria-hidden />
      <motion.div className="u-abertura__texto" style={{ y: yTexto }}>
        <motion.p className="u-sobre" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: atraso(0.2), duration: 0.8 }}>
          Olinda · desde 2016 · 550+ assinantes
        </motion.p>
        <h1 className="u-titulo u-titulo--gigante">
          <motion.span className="u-linha" initial={{ y: "105%" }} animate={{ y: "0%" }} transition={{ duration: 0.9, ease: SAIDA, delay: atraso(0.1) }}>
            Você
          </motion.span>
          <motion.span className="u-linha" initial={{ y: "105%" }} animate={{ y: "0%" }} transition={{ duration: 0.9, ease: SAIDA, delay: atraso(0.2) }}>
            impecável,
          </motion.span>
          <motion.span
            className="u-carimbo"
            initial={reduzir ? false : { scale: 2.4, rotate: -14, opacity: 0 }}
            animate={{ scale: 1, rotate: -4, opacity: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 16, delay: atraso(0.75) }}
          >
            sempre.
          </motion.span>
        </h1>
        <motion.p className="u-lead" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: atraso(1), duration: 0.8, ease: SAIDA }}>
          Barbearia por assinatura: corte e barba quantas vezes quiser, por um valor fixo no mês.
        </motion.p>
        <motion.div className="u-acoes" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: atraso(1.15), duration: 0.8, ease: SAIDA }}>
          <a className="u-botao" href="#club">
            Conhecer o Club <span aria-hidden>→</span>
          </a>
          <a className="u-link" href={AGENDA} target="_blank" rel="noreferrer">
            Agendar um horário
          </a>
        </motion.div>
      </motion.div>
      <div className="u-abertura__palco" aria-hidden>
        <motion.img src={foto("pole-urban")} alt="" className="u-abertura__pole" initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: atraso(0.5), duration: 1, ease: SAIDA }} />
        <motion.img
          src={foto("cadeira-urban")}
          alt=""
          className="u-abertura__cadeira"
          style={{ rotateY: giro, y: yCadeira, opacity: opCadeira, transformPerspective: 1200 }}
          initial={CHEGADA ? false : { x: 80 }}
          animate={{ x: 0 }}
          transition={{ duration: 1.2, ease: SAIDA }}
        />
      </div>
      <FaixaRua />
    </section>
  );
}

function FaixaRua() {
  const itens = ["Corte", "Barba", "Platinado", "Selagem", "Luzes", "Sobrancelha", "Corte infantil", "Ozonioterapia"];
  return (
    <div className="u-faixa" aria-hidden>
      <div className="u-faixa__trilho">
        {[...itens, ...itens, ...itens].map((t, i) => (
          <span key={i}>
            {t} <i>●</i>
          </span>
        ))}
      </div>
    </div>
  );
}

function Contador({ ate, depois = "" }: { ate: number; depois?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visto = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const [n, setN] = useState(0);
  const reduzir = useReducedMotion();
  useEffect(() => {
    if (!visto) return;
    if (reduzir) return setN(ate);
    const inicio = performance.now();
    let q = 0;
    const passo = (t: number) => {
      const k = Math.min(1, (t - inicio) / 1600);
      setN(Math.round(ate * (1 - Math.pow(1 - k, 4))));
      if (k < 1) q = requestAnimationFrame(passo);
    };
    q = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(q);
  }, [visto, ate, reduzir]);
  return (
    <span ref={ref}>
      {n}
      {depois}
    </span>
  );
}

/*
 * Club D'Mens: a carteirinha de assinante gira em 3D conforme a rolagem
 * e mostra no verso o que o plano dá.
 */
function Club() {
  const ref = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "center 0.45"] });
  const giro = useSpring(useTransform(scrollYProgress, [0, 1], [reduzir ? 180 : -25, 180]), { stiffness: 70, damping: 18 });
  const inclina = useTransform(scrollYProgress, [0, 1], [reduzir ? 0 : 14, 0]);
  return (
    <section ref={ref} id="club" className="u-club">
      <div className="u-largura u-club__grade">
        <div className="u-club__cartao-area" aria-hidden>
          <motion.div className="u-cartao" style={{ rotateY: giro, rotateX: inclina, transformPerspective: 1400 }}>
            <div className="u-cartao__face u-cartao__frente">
              <img src={foto("club-branco")} alt="" />
              <span className="u-cartao__chip" />
              <span className="u-cartao__nome">Assinante D'Mens</span>
              <span className="u-cartao__desde">Membro desde · 2026</span>
            </div>
            <div className="u-cartao__face u-cartao__verso">
              <span className="u-cartao__faixa" />
              <ul>
                {BENEFICIOS.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <img src={foto("simbolo")} alt="" className="u-cartao__simbolo" />
            </div>
          </motion.div>
        </div>
        <div>
          <p className="u-sobre u-sobre--laranja">Club D'Mens</p>
          <h2 className="u-titulo">
            <span className="u-numero">
              <Contador ate={550} depois="+" />
            </span>
            homens já não pensam mais em quando cortar.
          </h2>
          <p className="u-texto">
            Na assinatura, o seu cuidado vira rotina. Um valor fixo no mês, horário marcado pelo celular e o mesmo
            padrão em qualquer uma das duas unidades.
          </p>
        </div>
      </div>
      <div className="u-largura u-plano">
        <motion.div
          className="u-plano__cartao"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 0.9, ease: SAIDA }}
        >
          <div className="u-plano__topo">
            <span className="u-plano__selo">Mais vendido</span>
            <h3>{PLANO.nome}</h3>
            <p className="u-plano__valor">
              <small>R$</small>
              {PLANO.valor}
              <small>/mês</small>
            </p>
            <p className="u-plano__nota">Vagas limitadas por unidade. Cancelamento direto na recepção.</p>
          </div>
          <ul className="u-plano__lista">
            {BENEFICIOS.map((b, i) => (
              <motion.li
                key={b}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: SAIDA, delay: 0.2 + i * 0.08 }}
              >
                {b}
              </motion.li>
            ))}
          </ul>
          <a className="u-botao" href={AGENDA} target="_blank" rel="noreferrer">
            Quero assinar <span aria-hidden>→</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}

/* Serviços: as fotos aparecem através das faixas do barber pole e o filtro reorganiza a grade. */
function Servicos() {
  const [filtro, setFiltro] = useState<Categoria | "Todos">("Todos");
  const lista = SERVICOS.filter((s) => filtro === "Todos" || s.cat === filtro);
  return (
    <section id="servicos" className="u-servicos">
      <div className="u-largura">
        <div className="u-servicos__cabeca">
          <div>
            <p className="u-sobre u-sobre--laranja">Serviços</p>
            <h2 className="u-titulo u-titulo--escuro">Do corte ao último detalhe.</h2>
          </div>
          <LayoutGroup>
            <div className="u-filtros" role="group" aria-label="Filtrar serviços">
              {(["Todos", "Cabelo", "Barba", "Rosto"] as const).map((f) => (
                <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)}>
                  {filtro === f && <motion.span layoutId="filtro" className="u-filtros__pilula" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                  <span>{f}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </div>
        <motion.ul layout className="u-grade">
          <AnimatePresence mode="popLayout">
            {lista.map((s) => (
              <motion.li
                layout
                key={s.nome}
                className="u-servico"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.45, ease: SAIDA }}
              >
                <FotoEmFaixas src={foto(s.foto)} />
                <div className="u-servico__texto">
                  <span className="u-servico__cat">{s.cat}</span>
                  <h3>{s.nome}</h3>
                  <p>{s.texto}</p>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
        <div className="u-extras">
          <span>Também na casa:</span>
          {EXTRAS.map((e) => (
            <em key={e}>{e}</em>
          ))}
        </div>
        <div className="u-servicos__fim">
          <a className="u-botao" href={AGENDA} target="_blank" rel="noreferrer">
            Escolher horário <span aria-hidden>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}

function FotoEmFaixas({ src }: { src: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const visto = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const reduzir = useReducedMotion();
  return (
    <div ref={ref} className={`u-faixas ${visto || reduzir ? "u-faixas--visto" : ""}`}>
      <img src={src} alt="" loading="lazy" />
    </div>
  );
}

/* História: as fotos ficam empilhadas como cartões e a de cima sai girando a cada capítulo. */
function Historia() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [cap, setCap] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setCap(Math.min(CAPITULOS.length - 1, Math.floor(v * CAPITULOS.length))));
  const reduzir = useReducedMotion();
  return (
    <section ref={ref} className="u-historia" style={{ height: `${CAPITULOS.length * 85 + 30}vh` }}>
      <div className="u-historia__fixo">
        <div className="u-pilha" aria-hidden>
          {CAPITULOS.map((c, i) => {
            const passou = i < cap && i < CAPITULOS.length - 1;
            const ordem = i - cap;
            return (
              <motion.img
                key={c.foto}
                src={foto(c.foto)}
                alt=""
                className="u-pilha__foto"
                style={{ zIndex: CAPITULOS.length - i }}
                animate={
                  passou
                    ? { x: reduzir ? 0 : "-120%", rotate: reduzir ? 0 : -18, opacity: 0 }
                    : { x: ordem * 18, y: ordem * -14, rotate: ordem * 4, opacity: 1, scale: 1 - ordem * 0.04 }
                }
                transition={{ duration: 0.8, ease: SAIDA }}
              />
            );
          })}
        </div>
        <div className="u-historia__texto">
          <p className="u-sobre u-sobre--laranja">Quem somos</p>
          <div className="u-historia__contagem" aria-hidden>
            {CAPITULOS.map((c, i) => (
              <span key={c.foto} className={i === cap ? "ativo" : ""} />
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={cap} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.5, ease: SAIDA }}>
              <h2 className="u-titulo">{CAPITULOS[cap].titulo}</h2>
              <p className="u-texto">{CAPITULOS[cap].texto}</p>
            </motion.div>
          </AnimatePresence>
          <div className="sr-only">
            {CAPITULOS.map((c) => (
              <p key={c.foto}>
                {c.titulo}: {c.texto}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* Unidades: a pílula desliza entre as duas casas e a foto troca num corte em faixas. */
function Unidades() {
  const [atual, setAtual] = useState(0);
  const u = UNIDADES[atual];
  return (
    <section id="unidades" className="u-unidades">
      <div className="u-largura">
        <p className="u-sobre u-sobre--laranja">Duas casas em Olinda</p>
        <h2 className="u-titulo">Escolha a mais perto de você.</h2>
        <LayoutGroup>
          <div className="u-abas" role="tablist" aria-label="Unidades">
            {UNIDADES.map((x, i) => (
              <button key={x.nome} type="button" role="tab" aria-selected={i === atual} onClick={() => setAtual(i)}>
                {i === atual && <motion.span layoutId="aba" className="u-abas__pilula" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span>{x.nome}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
        <div className="u-unidade" role="tabpanel">
          <div className="u-unidade__foto">
            <AnimatePresence initial={false}>
              <motion.img
                key={u.foto}
                src={foto(u.foto)}
                alt={`Fachada da D'Mens ${u.nome}`}
                initial={{ clipPath: "inset(0 0 0 100%)" }}
                animate={{ clipPath: "inset(0 0 0 0%)" }}
                exit={{ opacity: 0, transition: { delay: 0.6, duration: 0.2 } }}
                transition={{ duration: 0.75, ease: SAIDA }}
              />
            </AnimatePresence>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={u.nome} className="u-unidade__info" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.4, ease: SAIDA }}>
              <h3>Unidade {u.nome}</h3>
              <address>
                {u.endereco}
                <br />
                Olinda · PE
              </address>
              <dl>
                <div>
                  <dt>Segunda a sexta</dt>
                  <dd>9h às 20h</dd>
                </div>
                <div>
                  <dt>Sábado</dt>
                  <dd>8h às 19h</dd>
                </div>
              </dl>
              <ul className="u-unidade__extras">
                {u.extras.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
              <div className="u-acoes">
                <a className="u-botao" href={AGENDA} target="_blank" rel="noreferrer">
                  Agendar nesta unidade
                </a>
                <a className="u-link" href={u.mapa} target="_blank" rel="noreferrer">
                  Ver no mapa
                </a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function Escola() {
  return (
    <section className="u-escola">
      <div className="u-largura u-escola__grade">
        <div>
          <p className="u-sobre u-sobre--laranja">Escola D'Mens</p>
          <h2 className="u-titulo u-titulo--escuro">Quer viver da navalha?</h2>
          <p className="u-texto u-texto--escuro">Cursos para quem quer começar na barbearia, gerir o próprio negócio ou subir de nível.</p>
          <a className="u-botao" href={`${WHATSAPP}?text=${encodeURIComponent("Olá! Quero saber dos cursos da D'Mens.")}`} target="_blank" rel="noreferrer">
            Quero saber dos cursos
          </a>
        </div>
        <ol className="u-cursos">
          {CURSOS.map(([n, s], i) => (
            <motion.li
              key={n}
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.7, ease: SAIDA, delay: i * 0.08 }}
            >
              <span>0{i + 1}</span>
              <div>
                <h3>{n}</h3>
                <p>{s}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Duvidas() {
  const [aberta, setAberta] = useState<number | null>(0);
  return (
    <section id="duvidas" className="u-duvidas">
      <div className="u-largura u-duvidas__grade">
        <div>
          <p className="u-sobre u-sobre--laranja">Dúvidas</p>
          <h2 className="u-titulo u-titulo--escuro">Perguntou, a gente responde.</h2>
        </div>
        <div>
          {PERGUNTAS.map(([q, r], i) => {
            const ativa = aberta === i;
            return (
              <div key={q} className={`u-pergunta ${ativa ? "u-pergunta--aberta" : ""}`}>
                <h3>
                  <button type="button" aria-expanded={ativa} aria-controls={`u-resp-${i}`} onClick={() => setAberta(ativa ? null : i)}>
                    <span>{q}</span>
                    <i aria-hidden />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {ativa && (
                    <motion.div id={`u-resp-${i}`} className="u-pergunta__resposta" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: SAIDA }}>
                      <p>{r}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* Chamada final: as faixas do barber pole correm no fundo enquanto a pessoa rola. */
function Chamada() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const reduzir = useReducedMotion();
  // listras a 45° com 80px de período repetem a cada 80·√2 px na horizontal: o deslocamento dá a volta sem emenda
  const x = useTransform(scrollYProgress, (v) => (reduzir ? 0 : -((v * 600) % 113.137)));
  return (
    <section ref={ref} className="u-chamada">
      <motion.span className="u-chamada__listras" style={{ x }} aria-hidden />
      <div className="u-chamada__caixa">
        <h2 className="u-titulo">Seu próximo corte já tem horário.</h2>
        <div className="u-acoes">
          <a className="u-botao" href={AGENDA} target="_blank" rel="noreferrer">
            Agendar agora
          </a>
          <a className="u-link" href={WHATSAPP} target="_blank" rel="noreferrer">
            WhatsApp (81) 98797-9894
          </a>
        </div>
      </div>
    </section>
  );
}

function Rodape() {
  return (
    <footer className="u-rodape">
      <img src={foto("selo-branco")} alt="D'Mens Barbearia" width={160} height={158} className="u-rodape__selo" />
      <p>Jardim Fragoso · Av. da Integração, 93 &nbsp;|&nbsp; Jardim Atlântico · Av. Fagundes Varela, 365 · Olinda</p>
      <div className="u-rodape__links">
        <a href={INSTAGRAM} target="_blank" rel="noreferrer">
          @dmensbarbearia
        </a>
        <a href="/concept">Conhecer a D'Mens Concept</a>
      </div>
    </footer>
  );
}

export default function Urban() {
  useRolagemSuave();
  return (
    <>
      <BarraPole cores={["#ED561F", "#EDE8E1", "#232A84"]} />
      <Topo />
      <main>
        <Abertura />
        <Club />
        <Servicos />
        <Historia />
        <Unidades />
        <Escola />
        <Duvidas />
        <Chamada />
      </main>
      <Rodape />
      <a className="u-flutuante" href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp da D'Mens">
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden>
          <path
            fill="currentColor"
            d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"
          />
        </svg>
      </a>
    </>
  );
}
