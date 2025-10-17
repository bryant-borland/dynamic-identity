"use strict";
/// <reference types="@citizenfx/client" />
Object.defineProperty(exports, "__esModule", { value: true });
on('onClientResourceStart', (resourceName) => {
    if (GetCurrentResourceName() !== resourceName)
        return;
    emit('chat:addMessage', {
        args: ['ID', 'Dynamic Identity client script loaded successfully!']
    });
});
//  /alias status -> ask server for current identity
RegisterCommand('alias', (_src, args) => {
    const sub = (args[0] || '').toLowerCase();
    switch (sub) {
        case 'status':
            emitNet('id:alias:status');
            break;
        case 'info':
            emitNet('id:alias:info');
            break;
        case 'set': {
            const name = args.slice(1).join(' ').trim();
            if (!name) {
                emit('chat:addMessage', { args: ['[ID]', 'Usage: /alias set <First Last>'] });
                return;
            }
            emitNet('id:alias:set', name);
            break;
        }
        case 'clear':
            emitNet('id:alias:clear');
            break;
        default:
            emit('chat:addMessage', { args: ['[ID]', 'Usage: /alias status | /alias set <First Last> | /alias clear'] });
    }
}, false);
RegisterCommand('showid', (_src, _args) => {
    const targetServerId = findNearestPlayer(3.0); // 3m range
    if (targetServerId === null) {
        emit('chat:addMessage', { args: ['[ID]', 'No one nearby to show your ID to.'] });
        return;
    }
    emitNet('id:show', targetServerId);
}, false);
// Utility: returns nearest player's server ID within radius, else null
function findNearestPlayer(radius) {
    const me = PlayerPedId();
    const myCoords = GetEntityCoords(me, false);
    let closestId = null;
    let closestDist = radius;
    const players = GetActivePlayers(); // client indices
    for (const p of players) {
        if (p === PlayerId())
            continue; // skip self
        const ped = GetPlayerPed(p);
        const coords = GetEntityCoords(ped, false);
        const dist = Math.sqrt((coords[0] - myCoords[0]) ** 2 +
            (coords[1] - myCoords[1]) ** 2 +
            (coords[2] - myCoords[2]) ** 2);
        if (dist <= closestDist) {
            closestDist = dist;
            // Convert client index → server ID
            const serverId = GetPlayerServerId(p);
            closestId = serverId;
        }
    }
    return closestId;
}
//# sourceMappingURL=client.js.map