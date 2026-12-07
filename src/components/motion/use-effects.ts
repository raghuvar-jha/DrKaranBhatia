"use client";

import { createLazyModule } from "./lazy-module";

export const useEffects = createLazyModule(() => import("./effects"));
