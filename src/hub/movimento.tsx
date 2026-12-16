import { useEffect, useRef, useState, type ReactNode } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Movimentos próprios da D'Mens, tirados do ofício da barbearia:
 * o fio da navalha que corta a seção, o título cortado ao meio que se encaixa,
 * a placa de preço que vira e a barra de progresso em faixas de barber pole.
 */

export const SAIDA = [0.16, 1, 0.3, 1] as const;

/** Rolagem suave só no computador; no toque a rolagem nativa é melhor. */
export function useRolagemSuave() {
  const reduzir = useReducedMotion();
  useEffect(() => {
    if (reduzir || window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({ lerp: 0.09 });
    let q = 0;
    const laco = (t: number) => {
      lenis.raf(t);
      q = requestAnimationFrame(laco);
    };
    q = requestAnimationFrame(laco);
    return () => {
      cancelAnimationFrame(q);
      lenis.destroy();
    };
  }, [reduzir]);
}

/**
 * Título cortado na horizontal: a metade de cima vem de um lado, a de baixo do outro,
 * e as duas se encaixam no lugar, como um corte preciso.
 */
export function TituloCortado({
  children,
  como: Tag = "h2",
  className,
  atraso = 0,
}: {
  children: ReactNode;
  como?: "h1" | "h2" | "h3" | "p";
  className?: string;
  atraso?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visto = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduzir = useReducedMotion();
  const desloc = reduzir ? 0 : 60;
  const t = { duration: 1.1, ease: SAIDA, delay: atraso };
  return (
    <div ref={ref} className="cortado">
      <Tag className={className}>
        <span className="cortado__fantasma">{children}</span>
      </Tag>
      <motion.span
        aria-hidden
        className={`cortado__metade cortado__metade--cima ${className ?? ""}`}
        initial={{ x: -desloc, opacity: reduzir ? 1 : 0 }}
        animate={visto ? { x: 0, opacity: 1 } : undefined}
        transition={t}
      >
        {children}
      </motion.span>
      <motion.span
        aria-hidden
        className={`cortado__metade cortado__metade--baixo ${className ?? ""}`}
        initial={{ x: desloc, opacity: reduzir ? 1 : 0 }}
        animate={visto ? { x: 0, opacity: 1 } : undefined}
        transition={t}
      >
        {children}
      </motion.span>
    </div>
  );
}

/**
 * Seção que entra pelo fio da navalha: uma linha laranja atravessa na diagonal
 * e o conteúdo aparece atrás dela.
 */
export function Navalha({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.35"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  // o corte vai de baixo-esquerda para cima-direita
  const recorte = useTransform(p, (v) => {
    const a = -20 + v * 140; // posição da lâmina em %
    return `polygon(0 0, ${a + 20}% 0, ${a}% 100%, 0 100%)`;
  });
  const lamina = useTransform(p, (v) => `${-20 + v * 140}%`);
  const opLamina = useTransform(p, [0, 0.1, 0.85, 1], [0, 1, 1, 0]);
  return (
    <section ref={ref} id={id} className={`navalha ${className ?? ""}`}>
      <motion.div className="navalha__conteudo" style={reduzir ? undefined : { clipPath: recorte }}>
        {children}
      </motion.div>
      {!reduzir && <motion.span aria-hidden className="navalha__fio" style={{ left: lamina, opacity: opLamina }} />}
    </section>
  );
}

const DIGITOS = "0123456789";

/** Um dígito de placa que vira até o número certo, como os letreiros antigos de barbearia. */
function Placa({ alvo, atraso, ativo }: { alvo: string; atraso: number; ativo: boolean }) {
  const [atual, setAtual] = useState(DIGITOS.includes(alvo) ? "0" : alvo);
  const [virando, setVirando] = useState(false);
  useEffect(() => {
    if (!ativo || !DIGITOS.includes(alvo)) return;
    const total = 10 + DIGITOS.indexOf(alvo); // uma volta inteira e para no número
    let i = 0;
    let t: ReturnType<typeof setTimeout>;
    const passo = () => {
      setVirando(i < total);
      setAtual(DIGITOS[i % 10]);
      if (i < total) {
        i++;
        t = setTimeout(passo, 40 + i * 3);
      }
    };
    t = setTimeout(passo, atraso);
    return () => clearTimeout(t);
  }, [ativo, alvo, atraso]);
  return (
    <span className={`placa ${virando ? "placa--virando" : ""} ${DIGITOS.includes(alvo) ? "" : "placa--sinal"}`} key={atual}>
      {atual}
    </span>
  );
}

/** Preço em placas: "129,90" vira dígito a dígito quando entra na tela. */
export function PrecoEmPlaca({ valor, className }: { valor: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visto = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduzir = useReducedMotion();
  return (
    <span ref={ref} className={`preco ${className ?? ""}`}>
      <span className="sr-only">R$ {valor}</span>
      <span aria-hidden className="preco__placas">
        <span className="preco__moeda">R$</span>
        {reduzir
          ? valor
          : valor.split("").map((c, i) => <Placa key={i} alvo={c} atraso={i * 90} ativo={visto} />)}
      </span>
    </span>
  );
}

/** Barra de progresso da página em faixas de barber pole. */
export function BarraPole({ cores }: { cores: [string, string, string] }) {
  const { scrollYProgress } = useScroll();
  const largura = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const [a, b, c] = cores;
  return (
    <motion.div
      aria-hidden
      className="barra-pole"
      style={{
        scaleX: largura,
        background: `repeating-linear-gradient(-45deg, ${a} 0 8px, ${b} 8px 16px, ${c} 16px 24px, ${b} 24px 32px)`,
      }}
    />
  );
}

/** Inclinação leve seguindo o ponteiro (desligada no toque e para quem pede menos movimento). */
export function useInclinar(forca = 8) {
  const ref = useRef<HTMLDivElement>(null);
  const reduzir = useReducedMotion();
  const [estilo, setEstilo] = useState({ rotateX: 0, rotateY: 0 });
  const aoMover = (e: React.PointerEvent) => {
    if (reduzir || e.pointerType === "touch" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    setEstilo({ rotateX: -y * forca, rotateY: x * forca });
  };
  const aoSair = () => setEstilo({ rotateX: 0, rotateY: 0 });
  return { ref, estilo, aoMover, aoSair };
}

/** Veio do hero pela passagem animada: a cadeira chega primeiro, e os textos esperam ela pousar. */
export const CHEGADA = typeof document !== "undefined" && document.documentElement.classList.contains("chegada");
export const atraso = (d = 0) => d + (CHEGADA ? 0.85 : 0);
