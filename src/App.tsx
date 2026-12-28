import { track } from "./analytics";
import { memo, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, MotionConfig } from "motion/react";
import {
  Settings,
  ChevronRight,
  X,
  Play,
  Check,
  CircleHelp,
  House,
  RotateCcw,
} from "lucide-react";
import { useStore, update, saveForUpdate } from "./store";
import { hasPwaUpdate, subscribePwaUpdate } from "./pwa";
import { Board } from "./Board";
import { Product } from "./sprites";
import { begin } from "./history";
import { won } from "./rules";
import { sound, sync } from "./effects";
import { levels, type Level } from "./config";
import "@fontsource/fredoka/latin-700.css";
import "./App.css";

const GameBoard = memo(
  Board,
  (a, b) =>
    a.game.current === b.game.current &&
    a.game.hints === b.game.hints &&
    a.game.moves === b.game.moves,
);
export default function App() {
  const { game, settings, active } = useStore();
  const [panel, show] = useState("");
  const win = game && won(game.current.board);
  const title = win && active ? "¡Victoria!" : panel;
  const pwaUpdate = useSyncExternalStore(subscribePwaUpdate, hasPwaUpdate);
  const reloading = useRef(false);
  useEffect(() => {
    // A paused game resumes from the home screen rather than unpausing.
    if (!pwaUpdate || reloading.current || !useStore.persist?.hasHydrated()) return;
    if (active ? title !== "Pausa" : !!title) return;
    if (!saveForUpdate()) return;
    reloading.current = true;
    window.location.reload();
  }, [pwaUpdate, active, title]);
  function start(level: Level) {
    track("game_start");
    update({ game: begin(level), active: true });
    show("");
  }
  function home() {
    update({ active: false });
    show("");
  }
  useEffect(() => {
    if (!active || title) return;
    const timer = setInterval(() => {
      const g = useStore.getState().game;
      if (g && !document.hidden)
        update({ game: { ...g, seconds: g.seconds + 1 } });
    }, 1000);
    return () => clearInterval(timer);
  }, [active, title]);
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && !win)
        show((p) =>
          p === "Ajustes" && active ? "Pausa" : p ? "" : active ? "Pausa" : "",
        );
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [active, win]);
  return (
    <MotionConfig reducedMotion={settings.Animaciones ? "never" : "always"}>
      <div
        className={
          (active ? "playing " : "") + (settings.Animaciones ? "" : "still")
        }
        onClick={(e) => {
          if ((e.target as Element).closest(".pill,.round")) sound();
        }}
      >
        <div className="scene" />
        {pwaUpdate && active && !title && (
          <aside className="pwa-update-notice" role="status">
            Actualización lista · se aplicará al pausar
          </aside>
        )}
        <div inert={!!title}>
          {active && game ? (
            <GameBoard game={game} pause={() => show("Pausa")} />
          ) : (
            <main className="home">
              <button
                className="round help"
                aria-label="Cómo jugar"
                onClick={() => show("Cómo jugar")}
              >
                <CircleHelp />
              </button>
              <button
                className="round gear"
                aria-label="Ajustes"
                onClick={() => show("Ajustes")}
              >
                <Settings />
              </button>
              <motion.img
                className="logo"
                src="/logo.webp"
                alt="Estantes"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
              />
              <div className="choices">
                {game && !win && (
                  <button
                    className="pill gold"
                    onClick={() => update({ active: true })}
                  >
                    <Play fill="white" />
                    Continuar
                  </button>
                )}
                {(Object.keys(levels) as Level[]).map((level, i) => (
                  <motion.button
                    key={level}
                    className={"pill mode " + ["green", "blue", "red"][i]}
                    onClick={() => start(level)}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: settings.Animaciones ? 0.1 * i : 0 }}
                  >
                    <Product id={[0, 21, 34][i]} />
                    {level}
                    <ChevronRight />
                  </motion.button>
                ))}
              </div>
            </main>
          )}
        </div>
        {title && (
          <div className="veil">
            <motion.section
              role="dialog"
              aria-label={title}
              className="modal"
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
            >
              <h1>{title}</h1>
              {panel === "Pausa" && game && (
                <>
                  <button className="pill green" onClick={() => show("")}>
                    <Play />
                    Continuar
                  </button>
                  <button
                    className="pill"
                    onClick={() => {
                      track("restart");
                      track("game_start");
                      update({
                        game: {
                          ...game,
                          current: game.initial,
                          moves: 0,
                          seconds: 0,
                          history: [],
                          hints: 0,
                        },
                      });
                      show("");
                    }}
                  >
                    <RotateCcw />
                    Reiniciar
                  </button>
                  <button className="pill gold" onClick={() => show("Ajustes")}>
                    <Settings />
                    Ajustes
                  </button>
                  <button className="pill red" onClick={home}>
                    <House />
                    Portada
                  </button>
                </>
              )}
              {panel === "Ajustes" &&
                (Object.keys(settings) as (keyof typeof settings)[]).map(
                  (k) => (
                    <button
                      className="toggle"
                      role="switch"
                      aria-checked={settings[k]}
                      key={k}
                      onClick={() => {
                        update({
                          settings: { ...settings, [k]: !settings[k] },
                        });
                        sync();
                      }}
                    >
                      {k}
                      <span>{settings[k] ? <Check /> : <X />}</span>
                    </button>
                  ),
                )}
              {panel === "Ajustes" && <p style={{fontSize: "0.8rem", lineHeight: 1.4}}>Analítica de juego: contamos aperturas, acciones y resultados agregados, además del tipo de dispositivo y navegador. No guardamos tu IP, User-Agent completo ni identificadores en la analítica, ni usamos cookies de medición. Respetamos DNT y GPC del navegador.</p>}
{panel === "Cómo jugar" && (
                <>
                  <div className="example">
                    {[1, 2, 3].map((i) => (
                      <Product key={i} id={32} />
                    ))}
                  </div>
                  <p>
                    Junta tres productos iguales en un estante para eliminarlos.
                  </p>
                  <p>
                    Arrastra un producto o tócalo y elige un hueco de otro
                    estante.
                  </p>
                  <p>
                    Vacía la fila para descubrir la siguiente. ¡Despeja toda la
                    tienda!
                  </p>
                </>
              )}
              {win && active && game ? (
                <>
                  <div className="example">
                    <Product id={34} />
                  </div>
                  <p>
                    {game.level} · {Math.floor(game.seconds / 60)}:
                    {String(game.seconds % 60).padStart(2, "0")}
                  </p>
                  <p>
                    {game.moves} movimientos · {game.hints} pistas
                  </p>
                  <button
                    className="pill green"
                    onClick={() => start(game.level)}
                  >
                    Otra partida
                  </button>
                  <button className="pill" onClick={home}>
                    Portada
                  </button>
                </>
              ) : (
                panel !== "Pausa" && (
                  <button
                    className="pill green"
                    onClick={() => show(active ? "Pausa" : "")}
                  >
                    Volver
                  </button>
                )
              )}
            </motion.section>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
