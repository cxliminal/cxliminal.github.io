import test from 'node:test';
import assert from 'node:assert/strict';
import { FLUID_PRESETS, FluidSimulation } from './fluidEngine';

test('FluidSimulation injects dye and velocity on splat', () => {
  const sim = new FluidSimulation({ cols: 32, rows: 24 });
  assert.equal(sim.getTotalDyeEnergy(), 0);
  assert.equal(sim.getMaxSpeed(), 0);

  sim.addSplat(0.5, 0.5, 12, -8, 0, 4, 1.0);
  assert.ok(sim.getTotalDyeEnergy() > 100, 'Dye energy should increase after splat');
  assert.ok(sim.getMaxSpeed() > 5, 'Velocity magnitude should increase after splat');
});

test('FluidSimulation steps stably without NaN or Infinity and dissipates over time', () => {
  const sim = new FluidSimulation({ cols: 32, rows: 24 });
  sim.triggerVortexBurst(0.5, 0.5, 6, 16);
  const initialEnergy = sim.getTotalDyeEnergy();
  assert.ok(initialEnergy > 0);

  for (let i = 0; i < 30; i++) {
    sim.step(0.016);
  }

  for (let i = 0; i < sim.size; i++) {
    assert.ok(Number.isFinite(sim.u[i]), 'u velocity must remain finite');
    assert.ok(Number.isFinite(sim.v[i]), 'v velocity must remain finite');
    assert.ok(Number.isFinite(sim.r[i]), 'red channel must remain finite');
  }

  const laterEnergy = sim.getTotalDyeEnergy();
  assert.ok(laterEnergy < initialEnergy, 'Dye energy should smoothly dissipate');
  assert.ok(laterEnergy > 0, 'Dye energy should remain visible over short runs');
});

test('FluidSimulation writes valid RGBA buffer and switches presets', () => {
  const sim = new FluidSimulation({ cols: 24, rows: 16 });
  sim.setPreset('sunset');
  assert.equal(sim.getPreset().id, 'sunset');
  assert.equal(sim.getPreset().label, FLUID_PRESETS.sunset.label);

  sim.injectAmbientFlow(0.016);
  sim.step(0.016);

  const rgba = new Uint8ClampedArray(sim.size * 4);
  sim.writeRgba(rgba);

  assert.equal(rgba[3], 255);
  let hasColoredPixel = false;
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i] > 15 || rgba[i + 1] > 15 || rgba[i + 2] > 15) {
      hasColoredPixel = true;
      break;
    }
  }
  assert.equal(hasColoredPixel, true, 'Rendered RGBA buffer should contain luminous fluid dye');
});

test('FluidSimulation clear resets all fields to zero', () => {
  const sim = new FluidSimulation({ cols: 24, rows: 16 });
  sim.triggerVortexBurst(0.5, 0.5);
  assert.ok(sim.getTotalDyeEnergy() > 0);
  sim.clear();
  assert.equal(sim.getTotalDyeEnergy(), 0);
  assert.equal(sim.getMaxSpeed(), 0);
});
