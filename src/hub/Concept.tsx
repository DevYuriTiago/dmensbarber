import { useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { BarraPole, Navalha, PrecoEmPlaca, SAIDA, atraso, TituloCortado, useInclinar, useRolagemSuave } from "./movimento";

const AGENDA = "https://app.colmeiabarber.com/p/dmens-concept-barbearia";
const WHATSAPP = "https://wa.me/5581998721722";
const INSTAGRAM = "https://www.instagram.com/dmensconcept/";
const MAPA = "https://www.google.com/maps/search/?api=1&query=Galeria+Ponto+400+Rua+da+Hora+400+Espinheiro+Recife";

/* Serviços do pôster da Concept (docs/POSTER A3...). Por decisão do Yuri, o site não mostra os valores avulsos. */
const SERVICOS = [
  {
    grupo: "Cabelo",
    foto: "/concept/maquina.webp",
    itens: [
      ["Corte", "Feito sob medida para o seu rosto e a sua rotina."],
      ["Corte na máquina", "Uma altura só, no cabelo todo. Rápido e preciso."],
      ["Pezinho", "O contorno em dia entre um corte e outro."],
      ["Selagem", "Menos volume e frizz, fio alinhado e com brilho."],
      ["Coloração", "Cobertura de fios brancos ou novo tom, com acabamento natural."],
      ["Hidratação capilar", "Devolve a maciez e o brilho do fio."],
      ["Higienização capilar especial", "Limpeza profunda do couro cabeludo."],
    ],
  },
  {
    grupo: "Barba",
    foto: "/concept/barboterapia.webp",
    itens: [
      ["Barba", "Desenho, aparo e acabamento na navalha."],
      ["Barba Express", "O alinhamento rápido para manter a barba em ordem."],
      ["Barboterapia", "Toalha quente, vapor e cuidado: o ritual completo da barba."],
      ["Hidratação de barba", "Fios macios e pele sem coceira."],
      ["Coloração de barba", "Tom uniforme, com falhas e fios brancos disfarçados."],
    ],
  },
  {
    grupo: "Detalhes",
    foto: "/concept/coloracao.webp",
    itens: [
      ["Sobrancelha", "Alinhamento discreto, que limpa sem mudar a sua expressão."],
      ["Epilação nasal", "Com cera, rápida e sem pinça."],
      ["Epilação de ouvido", "Com cera, rápida e sem pinça."],
    ],
  },
] as const;

/* As etapas do atendimento são uma proposta de texto: confirmar com a D'Mens antes de publicar. */
const ETAPAS = [
  { n: "01", titulo: "Chegada", texto: "Horário marcado é horário cumprido. Você chega, senta e o seu tempo começa a valer.", foto: "/concept/pincel.webp" },
  { n: "02", titulo: "Leitura", texto: "Antes da tesoura, a conversa: formato do rosto, rotina, o que você quer manter e o que quer mudar.", foto: "/concept/tesoura.webp" },
  { n: "03", titulo: "Execução", texto: "Corte e barba feitos com técnica e calma, no detalhe que só se percebe de perto.", foto: "/concept/navalha.webp" },
  { n: "04", titulo: "Acabamento", texto: "Finalização, cuidado com a pele e o espelho conferindo junto com você.", foto: "/concept/toalha.webp" },
];

/* Planos da agenda da Concept (Colmeia Barber, conferidos em 16/12/2026). */
const PLANOS = [
  { nome: "Corte", valor: "129,90", inclui: ["Corte", "Pezinho"] },
  { nome: "Corte e Barba", valor: "199,90", inclui: ["Corte", "Barba", "Barba Express", "Pezinho"], destaque: true },
  { nome: "Barba", valor: "149,90", inclui: ["Barba", "Barba Express"] },
];

const MARCOS = [
  { ano: "2016", titulo: "Nasce a D'Mens", texto: "A primeira cadeira, em Olinda, e a ideia de que barbearia boa respeita o tempo e o estilo de cada homem." },
  { ano: "Club", titulo: "Barbearia por assinatura", texto: "O cuidado vira rotina: hoje são mais de 550 assinantes na D'Mens." },
  { ano: "Olinda", titulo: "Duas casas Urban", texto: "Jardim Fragoso e Jardim Atlântico, com o mesmo padrão em cada cadeira." },
  { ano: "2026", titulo: "Nasce a Concept", texto: "A antiga Armazzen, na Galeria Ponto 400, vira D'Mens Concept: a experiência elevada D'Mens no Espinheiro." },
];

const MARCAS = ["Grandha", "Jaboque", "B.URB", "Oxidil", "Virgulino"];

const PERGUNTAS = [
  ["Preciso ser assinante para ser atendido?", "Não. Qualquer serviço pode ser agendado avulso, pela agenda online ou pelo WhatsApp."],
  ["Como faço para agendar?", "Pelo botão Agendar, que abre a agenda online da Concept, ou pelo WhatsApp (81) 99872-1722. Também atendemos por ordem de chegada, conforme a disponibilidade."],
  ["Em quais dias o plano vale?", "De segunda a sábado."],
  ["Assinante tem desconto em outros serviços?", "Sim: 10% de desconto nos serviços avulsos e nos produtos da casa."],
  ["Como funciona o pagamento do plano?", "É recorrente, no cartão, uma vez por mês."],
  ["Qual a diferença entre a Concept e a D'Mens Urban?", "A Concept é a casa premium da D'Mens, no Espinheiro, em Recife. A D'Mens Urban fica em Olinda, com duas unidades e o Club D'Mens de assinatura."],
];

/* ------------------------------------------------------------------ */

function Topo() {
  const { scrollY } = useScroll();
  const [rolou, setRolou] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setRolou(v > 40));
  return (
    <header className={`c-topo ${rolou ? "c-topo--rolou" : ""}`}>
      <a href="/?p=0.9" className="c-topo__marca" aria-label="D'Mens Concept, início">
        <img src="/concept/logo-concept-horizontal.webp" alt="D'Mens Concept" width={700} height={226} />
      </a>
      <nav className="c-topo__nav" aria-label="Seções">
        <a href="#servicos">Serviços</a>
        <a href="#planos">Planos</a>
        <a href="#perguntas">Dúvidas</a>
        <a href="#endereco">Endereço</a>
      </nav>
      <a className="c-botao c-botao--pequeno" href={AGENDA} target="_blank" rel="noreferrer">
        Agendar
      </a>
    </header>
  );
}

/*
 * Abertura em cena: o título enorme fica atrás da cadeira. Ao rolar, as duas linhas
 * do título se afastam como um corte, a cadeira avança, os barber poles entram pelas
 * laterais e o fundo escurece até o azul petróleo da próxima seção.
 */
function Abertura() {
  const ref = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const m = reduzir ? 0 : 1;
  const xCima = useTransform(p, [0, 0.7], ["0vw", `${-34 * m}vw`]);
  const xBaixo = useTransform(p, [0, 0.7], ["0vw", `${34 * m}vw`]);
  const opTitulo = useTransform(p, [0.45, 0.75], [1, reduzir ? 1 : 0]);
  const escala = useTransform(p, [0, 0.65], [1, reduzir ? 1 : 1.2]);
  const yCadeira = useTransform(p, [0, 0.62, 1], ["0%", "-3%", reduzir ? "0%" : "30%"]);
  const opCadeira = useTransform(p, [0.7, 0.95], [1, reduzir ? 1 : 0]);
  const opPoleFim = useTransform(p, [0.7, 0.92], [1, 0]);
  const xPoleEsq = useTransform(p, [0, 0.55], ["-30vw", "0vw"]);
  const xPoleDir = useTransform(p, [0, 0.55], ["30vw", "0vw"]);
  const opPoleEntra = useTransform(p, [0.05, 0.4], [0, 1]);
  const opPole = useTransform([opPoleEntra, opPoleFim] as never, ([a, b]: number[]) => a * b);
  const fundo = useTransform(p, [0.62, 0.9], ["#f2f2f2", "#174156"]);
  const opApoio = useTransform(p, [0, 0.2], [1, 0]);
  const opFinal = useTransform(p, [0.78, 0.95], [0, 1]);
  const yFinal = useTransform(p, [0.78, 0.95], [40, 0]);
  const brilhoCadeira = useTransform(p, [0.6, 1], ["brightness(1)", reduzir ? "brightness(1)" : "brightness(0.82)"]);

  return (
    <section ref={ref} className="c-cena" style={{ height: reduzir ? "100svh" : "230svh" }}>
      <motion.div className="c-cena__palco" style={{ backgroundColor: fundo }}>
        <h1 className="sr-only">D'Mens Concept: a experiência elevada D'Mens, no Espinheiro, Recife</h1>
        <motion.div className="c-cena__titulo" aria-hidden style={{ opacity: opTitulo }}>
          <motion.span
            className="c-cena__linha"
            style={{ x: xCima }}
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            transition={{ duration: 1.3, ease: SAIDA, delay: atraso(0.15) }}
          >
            A experiência
          </motion.span>
          <motion.span
            className="c-cena__linha c-cena__linha--acento"
            style={{ x: xBaixo }}
            initial={{ clipPath: "inset(0 0 0 100%)" }}
            animate={{ clipPath: "inset(0 0 0 0%)" }}
            transition={{ duration: 1.3, ease: SAIDA, delay: atraso(0.3) }}
          >
            elevada
          </motion.span>
        </motion.div>

        <motion.img src="/concept/pole-concept.webp" alt="" aria-hidden className="c-cena__pole c-cena__pole--esq" style={{ x: xPoleEsq, opacity: opPole }} />
        <motion.img src="/concept/pole-concept.webp" alt="" aria-hidden className="c-cena__pole c-cena__pole--dir" style={{ x: xPoleDir, opacity: opPole }} />

        <motion.img
          src="/concept/cadeira-concept.webp"
          alt="Cadeira da D'Mens Concept com a capa da marca"
          className="c-cena__cadeira"
          style={{ scale: escala, y: yCadeira, filter: brilhoCadeira, opacity: opCadeira }}
        />

        <motion.div className="c-cena__apoio" style={{ opacity: opApoio }}>
          <p className="c-sobre">Estd. 2016 · Espinheiro, Recife</p>
          <div className="c-acoes">
            <a className="c-botao" href={AGENDA} target="_blank" rel="noreferrer">
              Agendar horário <span aria-hidden>→</span>
            </a>
          </div>
        </motion.div>
        <motion.span className="c-cena__rolar" style={{ opacity: opApoio }} aria-hidden>
          Role
        </motion.span>

        <motion.div className="c-cena__final" style={{ opacity: opFinal, y: yFinal }} aria-hidden>
          <span>Excelência em cada detalhe.</span>
        </motion.div>
      </motion.div>
    </section>
  );
}

function Contador({ ate }: { ate: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visto = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  const [n, setN] = useState(0);
  const reduzir = useReducedMotion();
  useLayoutEffect(() => {
    if (!visto) return;
    if (reduzir) return setN(ate);
    let i = 0;
    const t = setInterval(() => {
      i++;
      setN(i);
      if (i >= ate) clearInterval(t);
    }, 120);
    return () => clearInterval(t);
  }, [visto, ate, reduzir]);
  return <span ref={ref}>{String(n).padStart(2, "0")}</span>;
}

/* Uma década de D'Mens: a linha do tempo se desenha conforme a rolagem. */
function Decada() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.6", "end 0.7"] });
  const linha = useSpring(scrollYProgress, { stiffness: 80, damping: 22 });
  return (
    <section ref={ref} className="c-decada" id="historia">
      <div className="c-decada__fixo">
        <p className="c-sobre c-sobre--claro">2016 · 2026</p>
        <div className="c-decada__numero" aria-hidden>
          <Contador ate={10} />
        </div>
        <TituloCortado className="c-titulo c-titulo--claro">Uma década de D'Mens</TituloCortado>
        <p className="c-decada__texto">Dez anos cuidando de homem em Pernambuco. A Concept é o capítulo mais refinado dessa história.</p>
      </div>
      <ol className="c-decada__marcos">
        <motion.span className="c-decada__linha" style={{ scaleY: linha }} aria-hidden />
        {MARCOS.map((m, i) => (
          <motion.li
            key={m.titulo}
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "0px 0px -25% 0px" }}
            transition={{ duration: 0.9, ease: SAIDA, delay: i * 0.05 }}
          >
            <span className="c-decada__ano">{m.ano}</span>
            <h3>{m.titulo}</h3>
            <p>{m.texto}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

function Manifesto() {
  return (
    <Navalha className="c-manifesto">
      <div className="c-largura c-manifesto__grade">
        <div>
          <p className="c-sobre">Excelência em cada detalhe</p>
          <TituloCortado className="c-titulo">Menos pressa. Mais precisão.</TituloCortado>
        </div>
        <p className="c-manifesto__texto">
          A Concept é a casa mais reservada da D'Mens. Agenda pensada para não haver espera e um atendimento que começa
          antes da tesoura e termina quando você se reconhece no espelho.
        </p>
      </div>
    </Navalha>
  );
}

/* Serviços em trilho horizontal: a rolagem vertical empurra o cardápio para o lado. */
function Servicos() {
  const ref = useRef<HTMLElement>(null);
  const trilho = useRef<HTMLDivElement>(null);
  const [distancia, setDistancia] = useState(0);
  const reduzir = useReducedMotion();
  useLayoutEffect(() => {
    const medir = () => trilho.current && setDistancia(Math.max(0, trilho.current.scrollWidth - window.innerWidth));
    medir();
    const ro = new ResizeObserver(medir);
    if (trilho.current) ro.observe(trilho.current);
    window.addEventListener("resize", medir);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distancia]);
  const barra = useTransform(scrollYProgress, [0, 1], [0, 1]);

  if (reduzir) {
    return (
      <section id="servicos" className="c-servicos c-servicos--simples">
        <PainelAbertura />
        {SERVICOS.map((g, i) => (
          <PainelGrupo key={g.grupo} grupo={g} indice={i} />
        ))}
      </section>
    );
  }
  return (
    <section ref={ref} id="servicos" className="c-servicos" style={{ height: `calc(100svh + ${distancia}px)` }}>
      <div className="c-servicos__fixo">
        <motion.div ref={trilho} className="c-servicos__trilho" style={{ x }}>
          <PainelAbertura />
          {SERVICOS.map((g, i) => (
            <PainelGrupo key={g.grupo} grupo={g} indice={i} />
          ))}
          <div className="c-painel c-painel--fim">
            <p className="c-sobre">Para todos os serviços</p>
            <p className="c-painel__chamada">Assinante tem 10% de desconto.</p>
            <a className="c-botao" href={AGENDA} target="_blank" rel="noreferrer">
              Ver horários livres <span aria-hidden>→</span>
            </a>
          </div>
        </motion.div>
        <div className="c-servicos__progresso" aria-hidden>
          <motion.span style={{ scaleX: barra }} />
        </div>
      </div>
    </section>
  );
}

function PainelAbertura() {
  return (
    <div className="c-painel c-painel--abertura">
      <p className="c-sobre">O cardápio da casa</p>
      <h2 className="c-titulo">
        Quinze serviços.
        <br />
        <em>Um padrão.</em>
      </h2>
      <p className="c-painel__texto">Do corte ao último detalhe, tudo feito na mesma cadeira, com o mesmo cuidado.</p>
      <span className="c-painel__seta" aria-hidden>
        Role para ver →
      </span>
    </div>
  );
}

function PainelGrupo({ grupo, indice }: { grupo: (typeof SERVICOS)[number]; indice: number }) {
  return (
    <article className="c-painel c-painel--grupo">
      <div className="c-painel__foto">
        <img src={grupo.foto} alt="" loading="lazy" />
        <span className="c-painel__indice">0{indice + 1}</span>
      </div>
      <div className="c-painel__lista">
        <h3 className="c-painel__grupo">{grupo.grupo}</h3>
        <ul>
          {grupo.itens.map(([nome, texto], i) => (
            <motion.li
              key={nome}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.6, ease: SAIDA, delay: i * 0.06 }}
            >
              <strong>{nome}</strong>
              <span>{texto}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/* O barber pole gira conforme a rolagem e conduz as quatro etapas do atendimento. */
function Ritual() {
  const ref = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [etapa, setEtapa] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setEtapa(Math.min(ETAPAS.length - 1, Math.floor(v * ETAPAS.length))));
  // listras a 45° com 72px de período repetem a cada 72·√2 px na vertical: o giro dá a volta sem emenda
  const giro = useTransform(scrollYProgress, (v) => (reduzir ? 0 : -((v * 900) % 101.823)));
  const atual = ETAPAS[etapa];
  return (
    <section ref={ref} id="ritual" className="c-ritual" style={{ height: `${ETAPAS.length * 80 + 40}vh` }}>
      <div className="c-ritual__fixo">
        <div className="c-ritual__pole" aria-hidden>
          <span className="c-ritual__tampa" />
          <span className="c-ritual__vidro">
            <motion.span className="c-ritual__listras" style={{ y: giro }} />
          </span>
          <span className="c-ritual__tampa c-ritual__tampa--baixo" />
        </div>
        <div className="c-ritual__texto">
          <p className="c-sobre">O ritual Concept</p>
          <div className="c-ritual__contagem" aria-hidden>
            {ETAPAS.map((e, i) => (
              <span key={e.n} className={i === etapa ? "ativo" : ""} />
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={atual.n}
              initial={{ opacity: 0, y: 30, clipPath: "inset(0 0 100% 0)" }}
              animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: SAIDA }}
            >
              <span className="c-ritual__numero">{atual.n}</span>
              <h3 className="c-titulo">{atual.titulo}</h3>
              <p className="c-ritual__descricao">{atual.texto}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="c-ritual__foto">
          <AnimatePresence>
            <motion.img
              key={atual.foto}
              src={atual.foto}
              alt=""
              initial={{ clipPath: "polygon(100% 0, 100% 0, 100% 100%, 100% 100%)", scale: 1.08 }}
              animate={{ clipPath: "polygon(-20% 0, 100% 0, 100% 100%, 0% 100%)", scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.5 } }}
              transition={{ duration: 0.9, ease: SAIDA }}
            />
          </AnimatePresence>
        </div>
        <ol className="sr-only">
          {ETAPAS.map((e) => (
            <li key={e.n}>
              {e.titulo}: {e.texto}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function CartaoPlano({ plano }: { plano: (typeof PLANOS)[number] }) {
  const { ref, estilo, aoMover, aoSair } = useInclinar(7);
  return (
    <motion.div
      ref={ref}
      className={`c-plano ${plano.destaque ? "c-plano--destaque" : ""}`}
      onPointerMove={aoMover}
      onPointerLeave={aoSair}
      animate={estilo}
      transition={{ type: "spring", stiffness: 160, damping: 18 }}
      style={{ transformPerspective: 900 }}
    >
      {plano.destaque && <span className="c-plano__selo">Mais escolhido</span>}
      <h3 className="c-plano__nome">{plano.nome}</h3>
      <PrecoEmPlaca valor={plano.valor} />
      <span className="c-plano__mes">por mês · segunda a sábado</span>
      <ul className="c-plano__inclui">
        {plano.inclui.map((s) => (
          <li key={s}>{s}</li>
        ))}
        <li className="c-plano__extra">10% em serviços avulsos e produtos</li>
      </ul>
      <a className={`c-botao ${plano.destaque ? "" : "c-botao--contorno"}`} href={AGENDA} target="_blank" rel="noreferrer">
        Assinar {plano.nome}
      </a>
    </motion.div>
  );
}

function Planos() {
  return (
    <section id="planos" className="c-planos">
      <div className="c-largura">
        <div className="c-planos__cabeca">
          <div>
            <p className="c-sobre">Clube Concept</p>
            <TituloCortado className="c-titulo">Um plano. O mês inteiro impecável.</TituloCortado>
          </div>
          <p className="c-planos__texto">Escolha o que entra no seu mês e venha quantas vezes precisar, de segunda a sábado. Pagamento recorrente no cartão.</p>
        </div>
        <div className="c-planos__grade">
          {PLANOS.map((p) => (
            <CartaoPlano key={p.nome} plano={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* Faixa de marcas que corre sozinha e acelera com a velocidade da rolagem. */
function FaixaMarcas({ direcao }: { direcao: 1 | -1 }) {
  const reduzir = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const fator = useTransform(vel, [-1500, 0, 1500], [-4, 0, 4], { clamp: false });
  const sentido = useRef(direcao);
  useAnimationFrame((_, delta) => {
    if (reduzir) return;
    const f = fator.get();
    if (f < 0) sentido.current = -direcao as 1 | -1;
    else if (f > 0) sentido.current = direcao;
    let v = base.get() + sentido.current * 2.2 * (delta / 1000) * (1 + Math.abs(f));
    if (v <= -50) v += 50;
    if (v > 0) v -= 50;
    base.set(v);
  });
  const x = useTransform(base, (v) => `${v}%`);
  const lista = [...MARCAS, ...MARCAS, ...MARCAS, ...MARCAS];
  return (
    <div className="c-marcas__faixa" aria-hidden>
      <motion.div className="c-marcas__trilho" style={{ x }}>
        {lista.map((m, i) => (
          <span key={i} className={i % 2 ? "contorno" : ""}>
            {m}
            <i>✦</i>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

function Produtos() {
  return (
    <section className="c-marcas" aria-labelledby="produtos-titulo">
      <FaixaMarcas direcao={-1} />
      <FaixaMarcas direcao={1} />
      <div className="c-largura c-marcas__grade">
        <div className="c-marcas__foto">
          <img src="/concept/produtos.webp" alt="" loading="lazy" />
        </div>
        <div>
          <p className="c-sobre c-sobre--claro">Produtos da casa</p>
          <h2 id="produtos-titulo" className="c-titulo c-titulo--claro">
            O que usamos na cadeira, você leva para casa.
          </h2>
          <p className="c-marcas__texto">
            Grandha, Jaboque, B.URB, Oxidil e Virgulino: pomadas, óleos, balms, shampoos e tratamentos escolhidos pela
            equipe. Assinante tem 10% de desconto.
          </p>
        </div>
      </div>
    </section>
  );
}

function Perguntas() {
  const [aberta, setAberta] = useState<number | null>(0);
  return (
    <section id="perguntas" className="c-perguntas">
      <div className="c-largura c-perguntas__grade">
        <div>
          <p className="c-sobre">Dúvidas</p>
          <TituloCortado className="c-titulo">Antes de sentar na cadeira.</TituloCortado>
          <p className="c-perguntas__ajuda">
            Ficou alguma dúvida?{" "}
            <a className="c-link" href={WHATSAPP} target="_blank" rel="noreferrer">
              Fale com a gente no WhatsApp
            </a>
          </p>
        </div>
        <div className="c-perguntas__lista">
          {PERGUNTAS.map(([q, r], i) => {
            const ativa = aberta === i;
            return (
              <div key={q} className={`c-pergunta ${ativa ? "c-pergunta--aberta" : ""}`}>
                <h3>
                  <button type="button" aria-expanded={ativa} aria-controls={`resp-${i}`} onClick={() => setAberta(ativa ? null : i)}>
                    <span>{q}</span>
                    <i aria-hidden />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {ativa && (
                    <motion.div
                      id={`resp-${i}`}
                      className="c-pergunta__resposta"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: SAIDA }}
                    >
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

/* A fachada começa apagada e acende enquanto a pessoa rola até ela, como a loja abrindo. */
function Endereco() {
  const ref = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const filtro = useTransform(scrollYProgress, [0, 1], reduzir ? ["none", "none"] : ["grayscale(1) brightness(0.35)", "grayscale(0) brightness(1)"]);
  const luz = useTransform(scrollYProgress, [0.5, 1], [0, 1]);
  return (
    <section ref={ref} id="endereco" className="c-endereco">
      <div className="c-endereco__foto">
        <motion.img src="/concept/fachada.webp" alt="Fachada da D'Mens Concept na Galeria Ponto 400" style={{ filter: filtro }} loading="lazy" />
        <motion.span className="c-endereco__luz" style={{ opacity: luz }} aria-hidden />
      </div>
      <div className="c-endereco__texto">
        <p className="c-sobre c-sobre--claro">Onde estamos</p>
        <TituloCortado className="c-titulo c-titulo--claro">Galeria Ponto 400</TituloCortado>
        <address>
          Rua da Hora, 400 · Loja 01
          <br />
          Espinheiro, Recife · PE
        </address>
        <div className="c-acoes">
          <a className="c-botao" href={AGENDA} target="_blank" rel="noreferrer">
            Agendar horário
          </a>
          <a className="c-link c-link--claro" href={WHATSAPP} target="_blank" rel="noreferrer">
            WhatsApp (81) 99872-1722
          </a>
          <a className="c-link c-link--claro" href={MAPA} target="_blank" rel="noreferrer">
            Abrir no mapa
          </a>
        </div>
      </div>
    </section>
  );
}

function Rodape() {
  return (
    <footer className="c-rodape">
      <img src="/concept/logo-concept-negativo.webp" alt="D'Mens Concept" width={180} height={168} className="c-rodape__simbolo" />
      <p>Galeria Ponto 400 · Rua da Hora, 400 · Loja 01 · Espinheiro, Recife</p>
      <div className="c-rodape__links">
        <a href={INSTAGRAM} target="_blank" rel="noreferrer">
          @dmensconcept
        </a>
        <a href="/?p=0.1">Conhecer a D'Mens Urban</a>
      </div>
    </footer>
  );
}

export default function Concept() {
  useRolagemSuave();
  return (
    <>
      <BarraPole cores={["#D35720", "#F2F2F2", "#174156"]} />
      <Topo />
      <main>
        <Abertura />
        <Decada />
        <Manifesto />
        <Servicos />
        <Ritual />
        <Planos />
        <Produtos />
        <Perguntas />
        <Endereco />
      </main>
      <Rodape />
      <a className="c-flutuante" href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp da Concept">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
          <path
            fill="currentColor"
            d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"
          />
        </svg>
      </a>
    </>
  );
}
