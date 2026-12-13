"use client";

import { useEffect } from "react";
import { marcarBoasVindasVistas } from "./acoes";

/** Registra, ao abrir o painel, que as boas-vindas foram vistas. Não desenha nada. */
export function MarcarBoasVindas() {
  useEffect(() => {
    marcarBoasVindasVistas();
  }, []);
  return null;
}
