import { memo } from 'react';
import { useLabStore } from '../../store/labStore';
import { VIEW_W, VIEW_H } from '../../lab/geometry';
import { Wire } from '../../lab/Wire';
import { Battery } from '../../lab/Battery';
import { Resistor } from '../../lab/Resistor';
import { Bulb } from '../../lab/Bulb';
import { Particles } from '../../lab/Particles';
import { Sparks } from '../../lab/Sparks';
import { particleSpeed } from '../../lib/physics';

/** Composes the 2.5D circuit scene. Reads the generic lab store. */
function CircuitStageInner() {
  const sim = useLabStore((s) => s.sim);
  const burnt = useLabStore((s) => s.burnt);

  const voltage = sim.a;
  const current = sim.primary;
  const brightness = sim.extra.brightness ?? 0;
  const heat = sim.extra.heat ?? 0;
  const status = sim.status;

  const energized = burnt ? 0 : particleSpeed(current);

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="w-full h-auto select-none"
        style={{ filter: 'drop-shadow(0 20px 40px rgba(0,0,0,.45))' }}
        role="img"
        aria-label="Interactive circuit: battery, resistor and bulb in a loop"
      >
        <Wire energized={energized} />
        <Particles current={current} active={!burnt} />
        <Battery voltage={voltage} />
        <Resistor heat={burnt ? 0 : heat} />
        <Bulb brightness={brightness} burnt={burnt} status={status} />
        <Sparks show={!burnt && status === 'danger'} />
        <Sparks show={burnt} intense />
      </svg>
    </div>
  );
}

export const CircuitStage = memo(CircuitStageInner);
