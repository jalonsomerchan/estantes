import { blocked } from "./solver";
import { useMemo, useRef, useState, useEffect } from "react";
import { motion } from "motion/react";
import { Lightbulb, Undo2, Pause, ArrowDown } from "lucide-react";
import { count, front, shelf, won, type Move } from "./rules";
import { play, hint, undo, type Game } from "./history";
import { levels } from "./config";
import { update, useStore } from "./store";
import { celebrate, sound } from "./effects";
import { Product } from "./sprites";

export function Board({ game: g, pause }: { game: Game; pause: () => void }) {
  const board = g.current.board,
    cells = front(board);
  const [selected, select] = useState(-1),
    [tip, setTip] = useState<Move>(),
    [warning, warn] = useState(false);
  const anim = useStore((s) => s.settings.Animaciones);
  const drag = useRef<{
    a: number;
    id: number;
    x: number;
    y: number;
    el: HTMLElement;
    moved: boolean;
  } | null>(null);
  const stuck = useMemo(() => blocked(board), [board]);
  const progress = Math.round(
    100 * (1 - count(board) / (levels[g.level].types * 3)),
  );
  function reset() {
    select(-1);
    setTip(undefined);
    warn(false);
  }
  function attempt(a: number, d: number) {
    const next = play(g, [a, d]);
    if (!next) return false;
    const el = document.getElementById("slot" + d)!;
    if (count(next.current.board) < count(board)) {
      if (anim) {
        const rack = el.parentElement!;
        const trio = document.createElement("div");
        trio.className = "trio";
        for (let i = 0; i < 3; i++) {
          const img = new Image();
          img.src = "/items/" + cells[a] + ".webp";
          trio.append(img);
        }
        rack.append(trio);
        setTimeout(() => trio.remove(), 400);
      }
      celebrate(won(next.current.board), el);
    } else sound(1);
    reset();
    update({ game: next });
    return true;
  }
  function tap(i: number) {
    if (cells[i] >= 0) {
      sound();
      select(selected === i ? -1 : i);
      setTip(undefined);
    } else if (selected >= 0) attempt(selected, i);
  }
  function cancel() {
    const item = drag.current;
    if (item) {
      item.el.style.cssText = "";
      drag.current = null;
    }
  }
  useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => window.removeEventListener("blur", cancel);
  }, []);
  return (
    <main className={"game n" + board.length}>
      <header>
        <span>{g.level}</span>
        <div className="progress">
          <div style={{ width: progress + "%" }} />
          <b>{progress}%</b>
        </div>
        <span>{g.moves} mov.</span>
      </header>
      <section className="board" inert={warning || stuck}>
        {board.map(([row, ...back], i) => (
          <motion.div
            className="rack"
            key={i}
            initial={anim ? { opacity: 0, y: 20 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.028 }}
          >
            {back.map((r, l) => (
              <div className={"back layer" + l} key={l}>
                {r.map((v, k) => (
                  <Product key={k} id={v} />
                ))}
              </div>
            ))}
            {row.map((v, k) => {
              const a = i * 3 + k,
                valid = v < 0 && selected >= 0 && shelf(selected) !== i;
              return (
                <button
                  id={"slot" + a}
                  data-slot={a}
                  key={a}
                  aria-label={v < 0 ? "Hueco " + (a + 1) : undefined}
                  className={
                    "slot " +
                    (selected === a ? "selected " : "") +
                    (valid ? "valid " : "") +
                    (tip?.[1] === a ? "target" : "")
                  }
                  onClick={(e) => {
                    if (!e.detail && !drag.current) tap(a);
                  }}
                  onPointerDown={(e) => {
                    if (drag.current || e.button !== 0) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    drag.current = {
                      id: e.pointerId,
                      a,
                      x: e.clientX,
                      y: e.clientY,
                      el: e.currentTarget,
                      moved: false,
                    };
                  }}
                  onPointerMove={(e) => {
                    const t = drag.current;
                    if (!t || t.id !== e.pointerId || v < 0) return;
                    const x = e.clientX - t.x,
                      y = e.clientY - t.y;
                    if (!t.moved && Math.hypot(x, y) < 6) return;
                    if (!t.moved) {
                      t.moved = true;
                      select(a);
                      setTip(undefined);
                    }
                    t.el.style.cssText =
                      "z-index:20;pointer-events:none;transition:none;transform:translate(" +
                      x +
                      "px," +
                      y +
                      "px)";
                  }}
                  onPointerCancel={cancel}
                  onLostPointerCapture={(e) => {
                    if (drag.current?.id === e.pointerId) cancel();
                  }}
                  onPointerUp={(e) => {
                    const t = drag.current;
                    if (!t || t.id !== e.pointerId) return;
                    const d = document
                      .elementFromPoint(e.clientX, e.clientY)
                      ?.closest<HTMLElement>("[data-slot]")?.dataset.slot;
                    cancel();
                    if (t.moved) {
                      if (d == null || !attempt(a, Number(d))) select(-1);
                    } else tap(a);
                  }}
                >
                  {v >= 0 && (
                    <motion.div
                      key={v + "-" + back.length}
                      initial={anim ? { scale: 0.68, y: -9 } : false}
                      animate={{
                        scale: selected === a ? 1.09 : 1,
                        y: selected === a ? "-12%" : "0%",
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 450,
                        damping: 18,
                      }}
                    >
                      <Product id={v} />
                    </motion.div>
                  )}
                  {tip?.[1] === a && <ArrowDown />}
                </button>
              );
            })}
          </motion.div>
        ))}
      </section>
      <footer inert={warning || stuck}>
        <button
          disabled={g.hints >= 3 || !!tip}
          onClick={() => {
            if (drag.current || tip) return;
            const m = hint(g);
            if (!m) {
              warn(true);
              return;
            }
            sound();
            setTip(m);
            select(m[0]);
            update({ game: { ...g, hints: g.hints + 1 } });
          }}
        >
          <Lightbulb />
          Pista <b>{3 - g.hints}</b>
        </button>
        <button
          disabled={!g.moves}
          onClick={() => {
            cancel();
            reset();
            sound();
            update({ game: undo(g) });
          }}
        >
          <Undo2 />
          Deshacer
        </button>
        <button
          onClick={() => {
            cancel();
            pause();
          }}
        >
          <Pause />
          Pausa
        </button>
      </footer>
      {(warning || stuck) && (
        <div className="blocked">
          <p>
            {warning
              ? "No encontré una ruta segura."
              : "No quedan movimientos útiles."}
          </p>
          <button
            className="pill"
            onClick={() => {
              reset();
              update({ game: undo(g) });
            }}
          >
            Deshacer
          </button>
          <button
            className="pill red"
            onClick={() => {
              reset();
              update({
                game: {
                  ...g,
                  current: g.initial,
                  history: [],
                  moves: 0,
                  seconds: 0,
                  hints: 0,
                },
              });
            }}
          >
            Reiniciar
          </button>
        </div>
      )}
    </main>
  );
}
