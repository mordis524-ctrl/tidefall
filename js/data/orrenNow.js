// WHICH ORREN (switch `newOrren`): everybody who needs his body, fight, words or light asks here. false = the one from Dec 24 (js/data/duskGuardian.js), true = js/data/orrenNew.js.
import { NEW } from './newLooks.js';
import * as old from './duskGuardian.js';
import * as neu from './orrenNew.js';
export const NEW_ORREN = !!NEW.newOrren;
export const ORREN_MODEL = NEW_ORREN ? neu.ORREN_NEW_MODEL : old.ORREN_MODEL, ORREN_BODY = NEW_ORREN ? neu.ORREN_NEW_BODY : old.ORREN_BODY, ORREN_KIT = NEW_ORREN ? neu.ORREN_NEW_KIT : old.ORREN_KIT, ORREN_WORDS = NEW_ORREN ? neu.ORREN_NEW_WORDS : old.ORREN_WORDS;
