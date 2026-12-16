import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

/**
 * Hero que divide a D'Mens em duas: Concept à esquerda da divisória, Urban à direita.
 * A mesma cadeira fica no centro das duas camadas; arrastar a divisória troca a capa,
 * o fundo, o barber pole e o texto em tempo real. Soltar perto de uma ponta escolhe o lado.
 *
 * `p` vai de 0 a 1: a fração da largura ocupada pela Concept.
 */

const MEIO = 0.5;
const ESCOLHE_CONCEPT = 0.9; // pousa quase inteira na Concept, com uma fresta da Urban
const ESCOLHE_URBAN = 0.1;
const LIMIAR = 0.35; // soltar entre isto e ENTRA mostra o lado escolhido, com texto e botão
const ENTRA = 0.15; // soltar a menos disto da borda já abre a unidade
const BORDA = 0.04; // encostar o arraste na borda abre na hora

// navegadores com transição entre páginas (Chrome, Edge, Safari recentes)
const passagemNativa = typeof window !== "undefined" && "onpagereveal" in window;

const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mola = { type: "spring", stiffness: 140, damping: 22, mass: 0.9 } as const;

type Lado = "concept" | "urban" | null;

export default function HeroDivisor() {
  // ?p=0.9 abre já numa posição, sem a abertura (útil para prints e testes)
  const inicial = Number(new URLSearchParams(window.location.search).get("p"));
  const fixo = inicial > 0 && inicial < 1;
  const p = useMotionValue(fixo ? inicial : MEIO);
  const reduzir = !!useReducedMotion();
  const semAbertura = reduzir || fixo;
  const hero = useRef<HTMLElement>(null);
  const arrastando = useRef(false);
  const [mexeu, setMexeu] = useState(fixo);
  const [indo, setIndo] = useState<Lado>(null);
  const [lado, setLado] = useState<Lado>(fixo ? (inicial >= 0.75 ? "concept" : inicial <= 0.25 ? "urban" : null) : null);

  // camada da Concept recortada até a divisória
  const recorte = useTransform(p, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);
  const posicao = useTransform(p, (v) => `${v * 100}%`);

  // a cadeira inclina na direção do arraste e volta devagar
  const velocidade = useVelocity(p);
  const giro = useSpring(useTransform(velocidade, [-4, 0, 4], [14, 0, -14]), { stiffness: 120, damping: 18 });

  // textos laterais (desktop) aparecem quando o lado deles tem espaço
  const opConcept = useTransform(p, [0.18, 0.42], [0, 1]);
  const xConcept = useTransform(p, [0.18, 0.42], [-30, 0]);
  const opUrban = useTransform(p, [0.58, 0.82], [1, 0]);
  const xUrban = useTransform(p, [0.58, 0.82], [0, 30]);

  // celular: um texto só no centro, do lado que domina
  const opCentroConcept = useTransform(p, [0.55, 0.72], [0, 1]);
  const opCentroUrban = useTransform(p, [0.28, 0.45], [1, 0]);
  const opCentroNeutro = useTransform(p, [0.4, 0.5, 0.6], [0, 1, 0]);

  useMotionValueEvent(p, "change", (v) => {
    setLado(v >= 0.75 ? "concept" : v <= 0.25 ? "urban" : null);
  });

  // abertura: a divisória balança uma vez para mostrar que mexe
  useEffect(() => {
    if (semAbertura) return;
    const t = setTimeout(async () => {
      if (arrastando.current) return;
      await animate(p, 0.4, { duration: 0.55, ease: "easeInOut" });
      if (arrastando.current) return;
      await animate(p, 0.6, { duration: 0.75, ease: "easeInOut" });
      if (arrastando.current) return;
      animate(p, MEIO, mola);
    }, 900);
    return () => clearTimeout(t);
  }, [p, semAbertura]);

  // entrar: a camada escolhida cobre a tela inteira e a página da unidade abre
  const entrar = async (unidade: "concept" | "urban") => {
    if (indo) return;
    arrastando.current = false;
    setMexeu(true);
    setIndo(unidade);
    p.stop();
    await animate(p, unidade === "concept" ? 1 : 0, { duration: reduzir ? 0 : 0.6, ease: [0.65, 0, 0.35, 1] });
    if (passagemNativa && !reduzir) {
      // a cadeira vira um elemento compartilhado: o navegador a leva até o lugar dela na página da unidade
      const img = hero.current?.querySelector<HTMLElement>(`.camada--${unidade} .cadeira`);
      if (img) img.style.setProperty("view-transition-name", "cadeira");
      // o fundo da página passa a ser o da unidade, para não aparecer azul atrás da passagem
      document.documentElement.style.background = unidade === "concept" ? "#f2f2f2" : "#232a84";
      try {
        sessionStorage.setItem("dmens-passagem", unidade);
      } catch {
        /* sem sessionStorage a página abre com a entrada normal */
      }
    } else if (!reduzir) await new Promise((r) => setTimeout(r, 120));
    window.location.href = unidade === "concept" ? "/concept" : "/urban";
  };

  const irPara = (alvo: number) => {
    setMexeu(true);
    animate(p, alvo, reduzir ? { duration: 0 } : mola);
  };

  const soltar = () => {
    const v = p.get();
    if (v >= 1 - ENTRA) return entrar("concept");
    if (v <= ENTRA) return entrar("urban");
    irPara(v >= 1 - LIMIAR ? ESCOLHE_CONCEPT : v <= LIMIAR ? ESCOLHE_URBAN : MEIO);
  };

  const posDoPonteiro = (x: number) => {
    const r = hero.current!.getBoundingClientRect();
    return limitar((x - r.left) / r.width, 0, 1);
  };

  const aoApertar = (e: React.PointerEvent) => {
    const alvo = e.target as HTMLElement;
    const naAlca = !!alvo.closest(".divisor__alca");
    const celular = window.matchMedia("(max-width: 767px), (max-width: 1100px) and (orientation: portrait)").matches;
    if (indo) return;
    if (alvo.closest("a, button") && !naAlca) return;
    if (celular && !naAlca) return; // no celular só a alça arrasta, para não brigar com a rolagem
    arrastando.current = true;
    setMexeu(true);
    hero.current!.setPointerCapture(e.pointerId);
    p.stop();
    p.set(posDoPonteiro(e.clientX));
  };
  const aoMover = (e: React.PointerEvent) => {
    if (!arrastando.current) return;
    const v = posDoPonteiro(e.clientX);
    p.set(v);
    // arrastou até o fim: abre a unidade sem precisar soltar
    if (v >= 1 - BORDA) entrar("concept");
    else if (v <= BORDA) entrar("urban");
  };
  const aoLargar = () => {
    if (!arrastando.current) return;
    arrastando.current = false;
    soltar();
  };

  const aoTeclar = (e: React.KeyboardEvent) => {
    const passo = e.shiftKey ? 0.2 : 0.05;
    const v = p.get();
    const mapa: Record<string, number> = {
      ArrowRight: v + passo,
      ArrowLeft: v - passo,
      Home: ESCOLHE_URBAN,
      End: ESCOLHE_CONCEPT,
    };
    if (!(e.key in mapa)) return;
    e.preventDefault();
    irPara(limitar(mapa[e.key], ESCOLHE_URBAN, ESCOLHE_CONCEPT));
  };

  const cadeira = (src: string) => (
    <motion.img
      className="cadeira"
      src={src}
      alt=""
      draggable={false}
      style={{ x: "-50%", rotateY: giro, transformPerspective: 1200 }}
    />
  );

  return (
    <motion.section
      ref={hero}
      className={indo ? "hero hero--indo" : "hero"}
      aria-label="Escolha a sua D'Mens: Concept ou Urban"
      onPointerDown={aoApertar}
      onPointerMove={aoMover}
      onPointerUp={aoLargar}
      onPointerCancel={aoLargar}
    >
      {/* Urban: camada de baixo, inteira */}
      <div className="camada camada--urban">
        <div className="grao" />
        <img className="pole pole--urban" src="/hub/pole-urban.webp" alt="" draggable={false} />
        <div className="sombra" />
        {cadeira("/hub/cadeira-urban.webp")}
        <motion.div className="lado lado--urban" style={{ opacity: opUrban, x: xUrban }}>
          <img className="lado__logo" src="/hub/logo-urban.webp" alt="D'Mens Barbearia" />
          <span className="sobre">Olinda · Jardim Fragoso e Jardim Atlântico</span>
          <h1 className="titulo">
            Você impecável, <em>sempre.</em>
          </h1>
          <p className="apoio">Barbearia por assinatura com mais de 550 assinantes. Corte, barba e cuidado no seu ritmo.</p>
          <button className="botao" type="button" onClick={() => (lado === "urban" ? entrar("urban") : irPara(ESCOLHE_URBAN))}>
            Conhecer a Urban <span aria-hidden>→</span>
          </button>
        </motion.div>
      </div>

      {/* Concept: camada de cima, recortada até a divisória */}
      <motion.div className="camada camada--concept" style={{ clipPath: recorte }}>
        <div className="grao" />
        <img className="pole pole--concept" src="/hub/pole-concept.webp" alt="" draggable={false} />
        <div className="sombra" />
        {cadeira("/hub/cadeira-concept.webp")}
        <motion.div className="lado lado--concept" style={{ opacity: opConcept, x: xConcept }}>
          <img className="lado__logo" src="/hub/logo-concept.webp" alt="D'Mens Concept Barbearia" />
          <span className="sobre">Espinheiro · Recife</span>
          <h2 className="titulo">
            A experiência <em>elevada</em> D'Mens
          </h2>
          <p className="apoio">Excelência técnica e respeito ao seu tempo, num novo nível de exclusividade.</p>
          <button className="botao" type="button" onClick={() => (lado === "concept" ? entrar("concept") : irPara(ESCOLHE_CONCEPT))}>
            Conhecer a Concept <span aria-hidden>→</span>
          </button>
        </motion.div>
      </motion.div>

      {/* Celular: logos e texto no centro, do lado que domina */}
      <div className="logos-topo" aria-hidden>
        <motion.img src="/hub/logo-concept.webp" alt="" style={{ opacity: opCentroConcept }} />
        <motion.img src="/hub/logo-urban.webp" alt="" style={{ opacity: opCentroUrban, height: 44, top: 14 }} />
      </div>
      <div className="centro">
        <motion.div className="centro__bloco centro__neutro" style={{ opacity: opCentroNeutro, color: "#fff" }} aria-hidden>
          <span className="sobre">Duas experiências</span>
          <p className="titulo" style={{ textShadow: "0 2px 18px rgba(0,0,0,.35)" }}>
            Escolha a sua
          </p>
        </motion.div>
        <motion.div className="centro__bloco" style={{ opacity: opCentroConcept, color: "var(--c-petroleo)" }}>
          <span className="sobre">Espinheiro · Recife</span>
          <p className="titulo">
            A experiência <em>elevada</em>
          </p>
          <button className="botao" type="button" tabIndex={lado === "concept" ? 0 : -1} onClick={() => entrar("concept")}>
            Conhecer a Concept <span aria-hidden>→</span>
          </button>
        </motion.div>
        <motion.div className="centro__bloco" style={{ opacity: opCentroUrban, color: "var(--u-bege)" }}>
          <span className="sobre">Olinda · 2 unidades</span>
          <p className="titulo">
            Você impecável, <em style={{ color: "var(--u-laranja)" }}>sempre.</em>
          </p>
          <button className="botao" type="button" style={{ background: "var(--u-laranja)" }} tabIndex={lado === "urban" ? 0 : -1} onClick={() => entrar("urban")}>
            Conhecer a Urban <span aria-hidden>→</span>
          </button>
        </motion.div>
      </div>

      {/* Divisória com alça de barber pole */}
      <motion.div className="divisor" style={{ left: posicao }}>
        <div className="divisor__linha" />
        <button
          type="button"
          className="divisor__alca"
          role="slider"
          aria-label="Arraste para escolher entre Concept e Urban"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(p.get() * 100)}
          aria-valuetext={lado === "concept" ? "Concept" : lado === "urban" ? "Urban" : "Meio a meio"}
          onKeyDown={aoTeclar}
        >
          <span className="divisor__faixas" />
          <span className="divisor__setas" aria-hidden>
            ‹ ›
          </span>
        </button>
        <motion.span className="divisor__dica" animate={{ opacity: mexeu ? 0 : 1 }} transition={{ duration: 0.4 }}>
          Arraste para escolher
        </motion.span>
      </motion.div>

      {/* Alternativa ao arraste */}
      <nav className="seletor" aria-label="Escolher unidade">
        <button type="button" aria-pressed={lado === "concept"} onClick={() => irPara(ESCOLHE_CONCEPT)}>
          Concept
        </button>
        <button type="button" aria-pressed={lado === "urban"} onClick={() => irPara(ESCOLHE_URBAN)}>
          Urban
        </button>
      </nav>
      {indo && !passagemNativa && (
        <motion.div
          className={`passagem passagem--${indo}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reduzir ? 0 : 0.38, duration: reduzir ? 0 : 0.34, ease: "easeOut" }}
          aria-hidden
        />
      )}
    </motion.section>
  );
}
