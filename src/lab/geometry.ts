/** Shared circuit geometry so the wire, components, and particles all align. */
export const VIEW_W = 520;
export const VIEW_H = 340;

/** Single closed loop the current flows around (rounded rectangle). */
export const WIRE_PATH =
  'M 98 80 H 422 Q 450 80 450 108 V 232 Q 450 260 422 260 H 98 Q 70 260 70 232 V 108 Q 70 80 98 80 Z';

/** Component anchor positions on the loop edges. */
export const BATTERY = { x: 70, y: 170 }; // left edge center
export const RESISTOR = { x: 260, y: 80 }; // top edge center
export const BULB = { x: 450, y: 170 }; // right edge center
