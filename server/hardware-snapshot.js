'use strict';

function buildHardwareSnapshot(hw, isSmbusRam) {
  const excluded = new Set(hw.studio ? (hw.studio.config.excluded || []) : (hw.store.data.studio?.excluded || Object.entries(hw.store.data.devices || {}).filter(([, d]) => d && ('color' in d || 'effect' in d || 'nativeMode' in d)).map(([k]) => k)));
  const transitionMs = hw.store.data.performance?.powerTransitionMs || 0;
  const studioActive = Boolean(hw.studio?.config.enabled && !hw.studio?.error);
  const lastFailure = hw.lastFailure ? {
    code: hw.lastFailure.code,
    phase: hw.lastFailure.phase,
    timeoutMs: hw.lastFailure.timeoutMs,
    controllerIndex: hw.lastFailure.controllerIndex,
    generation: hw.lastFailure.generation,
    firstOccurredAt: hw.lastFailure.firstOccurredAt,
    lastOccurredAt: hw.lastFailure.lastOccurredAt,
    count: hw.lastFailure.count
  } : null;
  const hasNative = hw.hasNativeControllers();
  const effectiveDevices = [...hw.devices];
  if (hw.controllerRegistry) {
    for (const d of hw.controllerRegistry.getDevices()) {
      if (!effectiveDevices.some(existing => existing.id === d.id)) {
        effectiveDevices.push(d);
      }
    }
  }
  return {
    connected: Boolean(hw.connected || (hasNative && hw.controllerRegistry.getDevices().some(d => hw.controllerRegistry.isConnected(d.id))) || hw.room?.devices().some(d => d.status === 'online')),
    detecting: hw.detecting,
    error: hw.error,
    controllerCount: effectiveDevices.length + (hw.room?.entries.length || 0),
    controllerHung: Boolean(hw.controllerHung),
    busTypes: Array.from(new Set(effectiveDevices.map(d => d.busType).filter(Boolean))),
    nativeControllers: hw.controllerRegistry ? hw.controllerRegistry.getSummary() : [],
    nativeError: hw.controllerRegistry?.discoveryError || null,
    lastFailure,
    metrics: {
      framesCalculated: hw.metrics.framesCalculated,
      framesSent: hw.metrics.framesSent,
      framesDeduplicated: hw.metrics.framesDeduplicated,
      framesDroppedTransport: hw.metrics.framesDroppedTransport,
      framesThrottledRam: hw.metrics.framesThrottledRam || 0
    },
    devices: effectiveDevices.flatMap(({ raw, direct, fixed, off, sdkId, components: channels, ...device }) => (channels || [device]).map(channel => {
      const { offset, ...component } = channel;
      const settings = hw.settings(component.id, !!channels);
      const smoothPowerCapable = Boolean(direct && (settings.nativeMode === undefined || (studioActive && !excluded.has(component.id))));
      const isSinglePiece = !channels || (channels.length === 1 && (channel.type === 5 || channel.type === 6));
      return {
        ...device,
        ...component,
        controllerId: device.id,
        controllerName: device.name,
        ...(device.type === 2 && !device.nativeController ? {delivery: (() => {
          const queued = hw.lastSentColors.get(device.id);
          const mode = hw.modes.has(device.id) ? JSON.parse(hw.modes.get(device.id)) : null;
          return {modeConfigured: Boolean(mode), modeId: mode?.id ?? null, modeBrightness: mode?.brightness ?? null,
            frameQueued: Boolean(queued), frameBlack: queued ? queued.every(c => c.red === 0 && c.green === 0 && c.blue === 0) : null,
            physicalConfirmation: 'not-measured'};
        })()} : {}),
        ...(channels && !isSinglePiece ? { modes: [], splitZone: true } : {}),
        status: device.error ? 'error' : (device.nativeController ? hw.controllerRegistry.isConnected(device.id) : hw.connected) ? 'online' : 'offline',
        stale: !(device.nativeController ? hw.controllerRegistry.isConnected(device.id) : hw.connected),
        customized: Object.hasOwn(hw.store.data.devices, component.id),
        mapExcluded: excluded.has(component.id),
        spatialCapable: Boolean(direct),
        smoothPowerCapable,
        rateLimited: isSmbusRam(device),
        powerTransitionFallback: Boolean(transitionMs >= 200 && !smoothPowerCapable),
        settings
      };
    })).concat(hw.room?.devices() || [])
  };
}

module.exports = { buildHardwareSnapshot };
