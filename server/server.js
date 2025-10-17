"use strict";
/// <reference types="@citizenfx/server" />
Object.defineProperty(exports, "__esModule", { value: true });
const players = new Map();
const NAME_REGEX = /^[A-Za-z]{2,}\s[A-Za-z]{2,}$/; // "First Last", letters only
const DEFAULT_LEGAL_NAME = "John Doe";
// Config: alias lifetime (e.g., 15 minutes)
//const ALIAS_DURATION_MS = 15 * 60 * 1000;
const ALIAS_DURATION_MS = 60 * 1000; // 1 minute for testing
// Utility: FiveM gives us the triggering player via globalThis.source
function getSrc() {
    return Number(globalThis.source);
}
function now() { return Date.now(); }
function currentName(state) {
    var _a, _b;
    return (_b = (_a = state.alias) === null || _a === void 0 ? void 0 : _a.name) !== null && _b !== void 0 ? _b : state.legalName;
}
function remainingMs(state) {
    var _a;
    if (!((_a = state.alias) === null || _a === void 0 ? void 0 : _a.expiresAt))
        return undefined;
    return Math.max(0, state.alias.expiresAt - now());
}
// Player lifecycle
// When a player joins, initialize their state
on('playerJoining', () => {
    const src = getSrc();
    if (!players.has(src)) {
        players.set(src, { legalName: DEFAULT_LEGAL_NAME });
    }
});
// Clean up on drop
on('playerDropped', () => {
    const src = getSrc();
    players.delete(src);
});
// Commands
onNet('id:alias:status', () => {
    var _a;
    const src = getSrc();
    const state = (_a = players.get(src)) !== null && _a !== void 0 ? _a : { legalName: DEFAULT_LEGAL_NAME };
    emitNet('chat:addMessage', src, { args: ['[ID]', `You are currently: ${currentName(state)}`] });
});
onNet('id:alias:info', () => {
    var _a;
    const src = getSrc();
    const state = (_a = players.get(src)) !== null && _a !== void 0 ? _a : { legalName: DEFAULT_LEGAL_NAME };
    if (state.alias) {
        const rem = remainingMs(state);
        const mins = rem !== undefined ? Math.ceil(rem / 60000) : '∞';
        emitNet('chat:addMessage', src, {
            args: ['[ID]', `Legal: ${state.legalName} | Alias: ${state.alias.name} | Remaining: ${mins} min`]
        });
    }
    else {
        emitNet('chat:addMessage', src, {
            args: ['[ID]', `Legal: ${state.legalName} | Alias: (none)`]
        });
    }
});
// /alias set <First Last>
onNet('id:alias:set', (name) => {
    var _a;
    const src = getSrc();
    const trimmed = (name || '').trim();
    // Basic validation
    if (!NAME_REGEX.test(trimmed)) {
        emitNet('chat:addMessage', src, { args: ['[ID]', 'Invalid name. Use "First Last" (letters only).'] });
        return;
    }
    const state = (_a = players.get(src)) !== null && _a !== void 0 ? _a : { legalName: DEFAULT_LEGAL_NAME };
    const expiresAt = now() + ALIAS_DURATION_MS;
    state.alias = { name: trimmed, expiresAt };
    state.lastSetAt = now();
    players.set(src, state);
    const mins = Math.ceil(ALIAS_DURATION_MS / 60000);
    emitNet('chat:addMessage', src, { args: ['[ID]', `Alias set to ${trimmed} (expires in ${mins}).`] });
});
// /alias clear
onNet('id:alias:clear', () => {
    var _a;
    const src = getSrc();
    const state = (_a = players.get(src)) !== null && _a !== void 0 ? _a : { legalName: DEFAULT_LEGAL_NAME };
    if (!state.alias) {
        emitNet('chat:addMessage', src, { args: ['[ID]', `No alias is active.`] });
        return;
    }
    delete state.alias;
    players.set(src, state);
    emitNet('chat:addMessage', src, { args: ['[ID]', `Alias cleared. You are ${state.legalName}.`] });
});
onNet('id:show', (targetServerId) => {
    var _a, _b, _c;
    const src = Number(globalThis.source);
    const target = Number(targetServerId);
    // Basic sanity checks
    if (!target || !GetPlayerName(String(target))) {
        emitNet('chat:addMessage', src, { args: ['[ID]', 'Target player not found.'] });
        return;
    }
    // Get source player state (who is showing their ID)
    const state = (_a = players.get(src)) !== null && _a !== void 0 ? _a : { legalName: DEFAULT_LEGAL_NAME };
    const alias = (_b = state.alias) === null || _b === void 0 ? void 0 : _b.name;
    const remMs = ((_c = state.alias) === null || _c === void 0 ? void 0 : _c.expiresAt) ? Math.max(0, state.alias.expiresAt - Date.now()) : undefined;
    const remMins = remMs !== undefined ? Math.ceil(remMs / 60000) : undefined;
    // Build a simple display line
    const display = alias
        ? `Alias: ${alias}${remMins !== undefined ? ` (expires in ${remMins} min)` : ''}`
        : `Name: ${state.legalName}`;
    // Send to the target’s chat
    emitNet('chat:addMessage', target, {
        args: ['[ID]', `${GetPlayerName(String(src))} shows you their ID → ${display}`]
    });
    // Optional feedback to the shower
    emitNet('chat:addMessage', src, {
        args: ['[ID]', `You showed your ID to ${GetPlayerName(String(target))}.`]
    });
});
console.log('[dynamic-identity] server loaded');
// Expiration sweep (every 30s)
setInterval(() => {
    for (const [src, state] of players) {
        const rem = remainingMs(state);
        if (rem !== undefined && rem <= 0 && state.alias) {
            delete state.alias;
            players.set(src, state);
            // notify player if they’re still connected
            if (GetPlayerName(String(src))) {
                emitNet('chat:addMessage', src, { args: ['[ID]', 'Your alias has expired.'] });
            }
        }
    }
}, 30000);
//# sourceMappingURL=server.js.map