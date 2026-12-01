/* ==========================================
   SISTEMA DE SONIDOS - INTERFAZ
   ========================================== */

const UI_SOUNDS = {
    enabled: localStorage.getItem("uiSoundsEnabled") !== "false",
    sounds: {
        click: null,
        success: null,
        error: null,
        delete: null
    }
};

function configureSounds() {
    UI_SOUNDS.sounds.click = new Audio("sounds/click.mp3");
    UI_SOUNDS.sounds.success = new Audio("sounds/success.mp3");
    UI_SOUNDS.sounds.error = new Audio("sounds/error.mp3");
    UI_SOUNDS.sounds.delete = new Audio("sounds/delete.mp3");

    Object.values(UI_SOUNDS.sounds).forEach(sound => {
        sound.volume = 0.35;
        sound.preload = "auto";
    });
}

function playSound(type = "click") {
    if (!UI_SOUNDS.enabled) return;
    const sound = UI_SOUNDS.sounds[type];
    if (!sound) return;
    try {
        sound.currentTime = 0;
        sound.play().catch(() => {});
    } catch (error) {
        console.log("Error reproduciendo sonido:", error);
    }
}

function toggleSounds() {
    UI_SOUNDS.enabled = !UI_SOUNDS.enabled;
    localStorage.setItem("uiSoundsEnabled", UI_SOUNDS.enabled);
    playSound(UI_SOUNDS.enabled ? "success" : "click");
    return UI_SOUNDS.enabled;
}

function soundsEnabled() {
    return UI_SOUNDS.enabled;
}

// Click automático en botones, excepto los marcados .no-sound
document.addEventListener("click", function(event) {
    const button = event.target.closest("button, .btn, [role='button']");
    if (!button || button.disabled || button.classList.contains("no-sound")) return;
    playSound("click");
});

configureSounds();
