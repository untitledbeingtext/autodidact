import scratchModules from './scratch.json';
import pythonModules from './python.json';
import codecombatData from './codecombat.json';

export const SUBJECT_MODULES = [...scratchModules, ...pythonModules];
export const CODECOMBAT_DATA = codecombatData;
export const CODECOMBAT_COURSES = codecombatData.courses || [];

export { scratchModules, pythonModules, codecombatData };