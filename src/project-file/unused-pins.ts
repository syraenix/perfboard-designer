import type {NetPin} from "./nets";
import type {ProjectFile} from "./project-file";
import {requiredPinKey} from "./requirements";

// Board annotations follow a part across layouts and ref changes. The circuit plan
// always takes precedence, even while its validation is switched off.
export function pinIntent(project: ProjectFile) {
  const ids = new Map([...project.placedIcs, ...project.placedStandardComponents, ...project.placedAdvancedComponents]
    .map(part => [part.ref, part.instanceId ?? part.ref]));
  const manual = new Set(project.unusedPins?.map(requiredPinKey));
  const planned = new Set(project.requirements?.unused.map(requiredPinKey));
  const required = new Set(project.requirements?.nets.flatMap(net => net.pins.map(requiredPinKey)));
  return (pin: NetPin) => {
    const identity = {componentId: ids.get(pin.ref) ?? pin.ref, pin: pin.pin};
    const key = requiredPinKey(identity);
    const source = required.has(key) ? "required" : planned.has(key) ? "plan" : manual.has(key) ? "board" : undefined;
    return {identity, source, unused: source === "plan" || source === "board"};
  };
}
