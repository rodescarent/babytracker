/* Sonidos de interfaz desactivados por solicitud del usuario.
   Se conservan las funciones globales para compatibilidad con las páginas existentes. */
const UI_SOUNDS = { enabled: false, sounds: { click: null, success: null, error: null, delete: null } };
function configureSounds() {}
function playSound() {}
function toggleSounds() { return false; }
function soundsEnabled() { return false; }
