import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Game } from "./history";
export const defaults = {
  Música: true,
  Efectos: true,
  Vibración: false,
  Animaciones: true,
};
type State = { game?: Game; settings: typeof defaults; active: boolean };
export const useStore = create<State>()(
  persist<State>(() => ({ settings: defaults, active: false }), {
    name: "estantes-v1",
  }),
);
export const update = useStore.setState;
