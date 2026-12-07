// The story of "The Lighthouse Keeper's Last Night".
// One job: the game's state and what happens when the player acts.
// Mara, keeper of the Gull Rock light, must relight the lamp before the
// storm swallows the coast. The puzzle is solved from the story, not by
// combining everything with everything: read the logbook, unlock the
// gallery with the brass key, strike a match to the lamp.

export const SPEAKERS = {
  MARA: 'MARA',
  CAPTAIN: 'CAPTAIN',
  RADIO: 'RADIO',
  LOGBOOK: 'LOGBOOK',
};

export const DEFAULT_LINE = {
  speaker: SPEAKERS.MARA,
  text: "The lamp is out, and the storm is coming. I have my key, my matches — and one long night.",
};

/** A fresh game state. Nothing here is read from anywhere else. */
export function createState() {
  return {
    logbookRead: false,
    galleryUnlocked: false,
    lampLit: false,
    won: false,
    gullMet: false,
    gullHinted: false,
    radioHeard: false,
    selectedItem: null,
    hovered: null,
    focused: null,
    dialogue: { ...DEFAULT_LINE },
    maraX: 430,
    maraTargetX: 430,
    maraFacing: 1,
    sound: null,
  };
}

/** Reset a state to a fresh game, keeping nothing of the old one. */
export function resetState(state) {
  const fresh = createState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  return state;
}

function say(state, speaker, text, sound = null) {
  state.dialogue = { speaker, text };
  state.sound = sound;
  return state.dialogue;
}

/** What the logbook says when Mara opens it. */
export function clickLogbook(state) {
  if (state.won) {
    return say(state, SPEAKERS.LOGBOOK, "The last entry is mine now: 'Light restored. The sea can see us again.'");
  }
  if (!state.logbookRead) {
    state.logbookRead = true;
    return say(
      state,
      SPEAKERS.LOGBOOK,
      "Last entry, in my own hand: 'The wick is drowned. Dry the gallery, strike a match — and the light will answer.'",
      'page'
    );
  }
  return say(
    state,
    SPEAKERS.LOGBOOK,
    "'The wick is drowned. Dry the gallery, strike a match — and the light will answer.' That is the whole of it.",
    'page'
  );
}

/** What the radio says when Mara turns it on. */
export function clickRadio(state) {
  if (state.won) {
    return say(
      state,
      SPEAKERS.RADIO,
      "Harbour master, warm as lamplight: 'We see your light, Mara. Come home safe when the storm is done.'",
      'radio'
    );
  }
  if (!state.radioHeard) {
    state.radioHeard = true;
    return say(
      state,
      SPEAKERS.RADIO,
      "Static — then the harbour master: 'Storm's coming, Mara. Keep that light burning. The ships are counting on it.'",
      'radio'
    );
  }
  return say(
    state,
    SPEAKERS.RADIO,
    "Only static and the harbour master's voice, faint: 'Keep that light burning, Mara.'",
    'radio'
  );
}

/** What the lamp (and its locked gallery door) answers. */
export function clickLamp(state) {
  if (state.won) {
    return say(
      state,
      SPEAKERS.MARA,
      "The beam sweeps the sea, steady as a heartbeat. The light is restored — and so am I.",
      'chime'
    );
  }
  if (!state.galleryUnlocked) {
    if (state.selectedItem === 'key') {
      state.galleryUnlocked = true;
      state.selectedItem = null;
      return say(
        state,
        SPEAKERS.MARA,
        "The brass key turns. The gallery door swings open — cold air, wet glass, and the lamp waiting inside.",
        'unlock'
      );
    }
    if (state.selectedItem === 'matches') {
      return say(
        state,
        SPEAKERS.MARA,
        "I can't reach the lamp yet — the gallery door is locked. The key should open it.",
        'thunk'
      );
    }
    return say(
      state,
      SPEAKERS.MARA,
      "The lamp is cold and dark behind the locked gallery door. Something in the logbook might explain it.",
      'thunk'
    );
  }
  // The gallery is open; the lamp still needs fire.
  if (state.selectedItem === 'matches') {
    if (!state.logbookRead) {
      state.lampLit = true;
      state.won = true;
      state.selectedItem = null;
      return say(
        state,
        SPEAKERS.MARA,
        "I strike a match — the wick catches! The beam sweeps out over the sea. THE LIGHT IS RESTORED!",
        'win'
      );
    }
    state.lampLit = true;
    state.won = true;
    state.selectedItem = null;
    return say(
      state,
      SPEAKERS.MARA,
      "Just as the logbook promised: the match kisses the wick, and the lamp burns bright. THE LIGHT IS RESTORED!",
      'win'
    );
  }
  if (state.selectedItem === 'key') {
    return say(state, SPEAKERS.MARA, "The door is already open. What the lamp needs now is fire — my matches.", 'thunk');
  }
  return say(
    state,
    SPEAKERS.MARA,
    "The wick is soaked through. It needs fire — the box of matches in my pocket.",
    'thunk'
  );
}

/** Captain the gull remembers what Mara has done. His lines change with it. */
export function clickGull(state) {
  if (state.won) {
    return say(
      state,
      SPEAKERS.CAPTAIN,
      "'Kree! The sea can see us again, keeper. Captain approves.' He puffs his chest like he lit it himself.",
      'gull'
    );
  }
  if (!state.gullMet) {
    state.gullMet = true;
    return say(
      state,
      SPEAKERS.CAPTAIN,
      "'Kree! The storm took the light, keeper. The storm always takes.' Captain the gull watches you, unblinking.",
      'gull'
    );
  }
  if (!state.logbookRead) {
    state.gullHinted = true;
    return say(
      state,
      SPEAKERS.CAPTAIN,
      "Captain hops closer and pecks at the logbook's crate. 'The book knows, keeper. The book always knows.'",
      'gull'
    );
  }
  if (!state.galleryUnlocked) {
    return say(
      state,
      SPEAKERS.CAPTAIN,
      "'Kree — the wick, the match, the key. You know the way now, keeper.' He says it like he invented the plan.",
      'gull'
    );
  }
  return say(
    state,
    SPEAKERS.CAPTAIN,
    "'Kree! The door is open, keeper. One match and the dark is done for.' Captain flaps, impatient as the sea.",
    'gull'
  );
}

/** Route a hotspot click to the right story beat. */
export function clickHotspot(state, id) {
  if (id === 'lamp') return clickLamp(state);
  if (id === 'logbook') return clickLogbook(state);
  if (id === 'radio') return clickRadio(state);
  return state.dialogue;
}

/** The hint line for the lamp hotspot, so the player always knows the next step. */
export function lampHint(state) {
  if (state.won) return 'The light is restored.';
  if (!state.galleryUnlocked) return 'Locked. The brass key should open it.';
  if (!state.lampLit) return 'Open. The wick needs a match.';
  return 'The lamp burns bright.';
}
