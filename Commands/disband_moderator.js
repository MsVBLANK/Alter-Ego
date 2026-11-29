// SPDX-FileCopyrightText: 2026 Ms. VBLANK <alteregomolly@pm.me>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import DisbandPartyAction from '../Data/Actions/DisbandPartyAction.ts';

/** @import Moderator from '../Data/Moderator.ts'; */
/** @import GameSettings from '../Classes/GameSettings.ts'; */
/** @import Game from '../Data/Game.ts'; */

/** @type {CommandConfig} */
export const config = {
    name: "disband_moderator",
    description: "Disbands a player's party.",
    details: `Disbands the given player's party. This command can be used on any member of a party, regardless of `
        + `whether they are the leader or a follower. This will make the leader of the party stop leading all followers, `
        + `and it will automatically make all followers stop following the leader. The leader will be notified that `
        + `they have disbanded their party, and all followers will be notified that they are no longer following the `
        + `leader. The party's whisper channel will also be deleted.\n\n`
        + `If you wish to only remove specific members from a party without disbanding it, use the \`dismiss\` command. `
        + `To view the current members of a party, use the \`party\` command.\n\n`
        + `This command supports NPC latching. For more information, see the help details for the \`latch\` command.`,
    usableBy: "Moderator",
    aliases: ["disband", "dissolve"],
    requiresGame: true
};

/**
 * @param {GameSettings} settings
 * @returns {string}
 */
export function usage(settings) {
    return `${settings.commandPrefix}disband Ezekiel\n`
        + `${settings.commandPrefix}dissolve Fable`;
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
    if (!sentMessageInLatchChannel && args.length === 0)
        return game.communicationHandler.reply(message, game.errorMessageGenerator.generateSpecifyErrorWithUsage("a player", usage));

    let player = game.entityFinder.getLivingPlayer(args[0]?.replace(/'s/g, ""));
    if (player && !moderator.latchedPlayerHasName(args[0]))
        args.splice(0, 1);
    if (!player && sentMessageInLatchChannel)
        player = moderator.getLatch();
    if (!player) return game.communicationHandler.reply(message, game.errorMessageGenerator.generatePlayersNotFoundError([args[0]]));

    if (!player.party) return game.communicationHandler.reply(message, game.errorMessageGenerator.generateNotInPartyError(player, "Moderator"));

    const action = new DisbandPartyAction(game, message, player, player.location, true);
    await action.performDisbandParty(true);
    action.sendSuccessMessageToCommandChannel();
}
