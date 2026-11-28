// SPDX-FileCopyrightText: 2026 Ms. VBLANK <alteregomolly@pm.me>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import LeadAction from '../Data/Actions/LeadAction.ts';

/** @import Moderator from '../Data/Moderator.ts'; */
/** @import GameSettings from '../Classes/GameSettings.ts'; */
/** @import Game from '../Data/Game.ts'; */
/** @import Player from '../Data/Player.ts'; */

/** @type {CommandConfig} */
export const config = {
    name: "lead_moderator",
    description: "Makes the given player lead one or more followers.",
    details: `Makes the first player lead one or more other players. The other players must be following the first `
        + `player by having used the \`follow\` command. After using the \`lead\` command, the first player will become `
        + `the leader of a party consisting of them and all of the listed followers. When the party leader begins `
        + `moving, all members will move together at the lowest speed of any member in the party, ensuring no one gets `
        + `left behind. If the leader stops moving, or a party member becomes weary, they will all stop.\n\n`
        + `When a party is formed, a whisper channel will be created for all party members to talk amongst themselves `
        + `as they move from room to room. If new followers are added to the party, this channel will be deleted and `
        + `recreated with the new members.\n\n`
        + `You can view a player's party with the \`party\` command, as well as form a party between two or more `
        + `players without having to use multiple commands. To remove one or more players from a party, use the `
        + `\`dismiss\` command. To disband a party entirely, use the \`disband\` command.\n\n`
        + `This command supports NPC latching. For more information, see the help details for the \`latch\` command.`,
    usableBy: "Moderator",
    aliases: ["lead"],
    requiresGame: true
};

/**
 * @param {GameSettings} settings
 * @returns {string}
 */
export function usage(settings) {
    return `${settings.commandPrefix}lead Kelly Luna\n`
        + `${settings.commandPrefix}lead Roxanne Connie Mara\n`
        + `${settings.commandPrefix}party invite Sadie Lanfang\n`
        + `${settings.commandPrefix}party add Huiyu Colette`;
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
        return game.communicationHandler.reply(message, game.errorMessageGenerator.generateSpecifyErrorWithUsage("a leader and at least one follower", usage));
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
    // We don't want to be overzealous and assume the first player in a list is the player the user wants to make the leader.
    // Only make that assumption if there's at least one player in the room following the first player.
    if (!player || players.length > 1
        && !moderator.latchedPlayerHasName(players[0].name)
        && players[0].location.occupants.some(occupant => occupant.isFollowing(players[0]))
    ) {
        player = players[0];
        players.splice(0, 1);
    }

    // Next, find the followers.
    /**
     * The new players who will led by the player performing the command.
     * @type {Set<Player>}
     */
    const newLedPlayers = new Set();
    /**
     * The players who are already being led.
     * @type {Set<Player>}
     */
    const alreadyLedPlayers = new Set();
    for (const follower of players) {
        // Player cannot lead themself.
        if (follower.name === player.name) return game.communicationHandler.reply(message, game.errorMessageGenerator.generateCannotSelectSelfError(player, "Moderator", "lead"));
        if (player.location.id !== follower.location.id) return game.communicationHandler.reply(message, game.errorMessageGenerator.generatePlayersNotInSameRoomError([player, follower]));
        if (!follower.isFollowing(player)) return game.communicationHandler.reply(message, game.errorMessageGenerator.generateCannotSelectNonFollowerError(player, follower, "Moderator", "lead"));
        if (follower.ledPlayers.length !== 0) return game.communicationHandler.reply(message, game.errorMessageGenerator.generateCannotLeadLeaderError(player, follower, "Moderator"));

        if (player.ledPlayers.includes(follower)) alreadyLedPlayers.add(follower);
        else newLedPlayers.add(follower);
    }
    if (newLedPlayers.size === 0 && alreadyLedPlayers.size !== 0) return game.communicationHandler.reply(message, game.errorMessageGenerator.generateNoNewLedPlayersError(player, "Moderator"));
    else if (newLedPlayers.size === 0) return game.communicationHandler.reply(message, game.errorMessageGenerator.generatePlayersNotFoundError(args));

    const action = new LeadAction(game, message, player, player.location, true);
    await action.performLead(Array.from(newLedPlayers));
    action.sendSuccessMessageToCommandChannel();
}
