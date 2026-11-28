// SPDX-FileCopyrightText: 2026 Ms. VBLANK <alteregomolly@pm.me>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import DismissAction from '../Data/Actions/DismissAction.ts';
import DisbandPartyAction from '../Data/Actions/DisbandPartyAction.ts';

/** @import Moderator from '../Data/Moderator.ts'; */
/** @import GameSettings from '../Classes/GameSettings.ts'; */
/** @import Game from '../Data/Game.ts'; */
/** @import Player from '../Data/Player.ts'; */

/** @type {CommandConfig} */
export const config = {
    name: "dismiss_moderator",
    description: "Removes one or more followers from a player's party.",
    details: `Removes one or more players from the first player's party. The first player given must be the leader of `
        + `the party. When a player is dismissed from the leader's party, they will be notified, and removed from the `
        + `party's whisper channel. They will also automatically stop following the leader.\n\n`
        + `If you wish to break up a party entirely, use the \`disband\` command. To view the current members of a `
        + `party, use the \`party\` command.\n\n`
        + `This command supports NPC latching. For more information, see the help details for the \`latch\` command.`,
    usableBy: "Moderator",
    aliases: ["dismiss", "kick"],
    requiresGame: true
};

/**
 * @param {GameSettings} settings
 * @returns {string}
 */
export function usage(settings) {
    return `${settings.commandPrefix}dismiss Kyra Stephanie\n`
        + `${settings.commandPrefix}kick Sanemi Sid Clover\n`
        + `${settings.commandPrefix}party remove Walter Xiuying Diego Piper`;
}

/**
 * @param {Game} game - The game in which the command is being executed.
 * @param {UserMessage} message - The message in which the command was issued.
 * @param {string} command - The command alias that was used.
 * @param {string[]} args - A list of arguments passed to the command as individual words.
 * @param {Moderator} moderator - The moderator who issued the command.
 */
export async function execute(game, message, command, args, moderator) {
    const sentMessageInLatchChannel = moderator?.sentMessageInLatchChannel(message) ?? false;
    if (!sentMessageInLatchChannel && args.length < 2)
        return game.communicationHandler.reply(message, game.errorMessageGenerator.generateSpecifyErrorWithUsage("the leader of a party and at least one follower", usage));
    if (sentMessageInLatchChannel && args.length < 1)
        return game.communicationHandler.reply(message, game.errorMessageGenerator.generateSpecifyErrorWithUsage("at least one follower", usage));

    // First, find all players.
    /** @type {Player[]} */
    let players = [];
    /** @type {string[]} */
    let invalidPlayers = [];
    for (let i = 0; i < args.length; i++) {
        const foundPlayer = game.entityFinder.getLivingPlayer(args[i].replace(/'s/g, ""));
        if (foundPlayer) players.push(foundPlayer);
        else invalidPlayers.push(args[i]);
    }
    if (invalidPlayers.length !== 0) return game.communicationHandler.reply(message, game.errorMessageGenerator.generatePlayersNotFoundError(invalidPlayers));

    // First, find the leader.
    /** @type {Player} */
    let player;
    if (sentMessageInLatchChannel)
        player = moderator.getLatch();
    // We don't want to be overzealous and assume the first player in a list is the leader.
    // Only make that assumption if there's at least one player in the room following the first player.
    if (!player || players.length > 1
        && !moderator.latchedPlayerHasName(players[0].name)
        && players[0].location.occupants.some(occupant => occupant.isFollowing(players[0]))
    ) {
        player = players[0];
        players.splice(0, 1);
    }

    if (!player.party) return game.communicationHandler.reply(message, game.errorMessageGenerator.generateNotInPartyError(player, "Moderator"));
    if (!player.party.hasLeader(player)) return game.communicationHandler.reply(message, game.errorMessageGenerator.generateNotPartyLeaderError(player, "Moderator", false));

    // Next, find the followers to dismiss.
    /**
     * @type {Set<Player>}
     */
    const dismissedPlayers = new Set();
    for (const follower of players) {
        // Player cannot dismiss themself.
        if (follower.name === player.name) return game.communicationHandler.reply(message, game.errorMessageGenerator.generateCannotSelectSelfError(player, "Moderator", "dismiss"));
        if (!follower.isFollowing(player)) return game.communicationHandler.reply(message, game.errorMessageGenerator.generateCannotSelectNonFollowerError(player, follower, "Moderator", "dismiss"));
        if (player.location.id !== follower.location.id) return game.communicationHandler.reply(message, game.errorMessageGenerator.generatePlayersNotInSameRoomError([player, follower]));

        dismissedPlayers.add(follower);
    }
    if (dismissedPlayers.size === 0) return game.communicationHandler.reply(message, game.errorMessageGenerator.generatePlayersNotFoundError(args));

    // If all players are being dismissed, disband the party entirely.
    if (dismissedPlayers.size === player.party.followers.size) {
        const disbandAction = new DisbandPartyAction(game, message, player, player.location, true);
        await disbandAction.performDisbandParty(true);
        disbandAction.sendSuccessMessageToCommandChannel();
    }
    // Otherwise, just dismiss the selected players.
    else {
        const dismissAction = new DismissAction(game, message, player, player.location, true);
        await dismissAction.performDismissAction(Array.from(dismissedPlayers), true);
        dismissAction.sendSuccessMessageToCommandChannel();
    }
}
