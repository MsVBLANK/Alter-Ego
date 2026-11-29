// SPDX-FileCopyrightText: 2026 Ms. VBLANK <alteregomolly@pm.me>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import FollowAction from '../Data/Actions/FollowAction.ts';

/** @import Moderator from '../Data/Moderator.ts'; */
/** @import GameSettings from '../Classes/GameSettings.ts'; */
/** @import Game from '../Data/Game.ts'; */

/** @type {CommandConfig} */
export const config = {
    name: "follow_moderator",
    description: "Makes the given player follow another player.",
    details: `Makes the first player follow the second player. Both players must be in the same room. The first player—`
        + `the follower—will no longer be able to move of their own volition. Instead, when the second player starts `
        + `moving, the follower will automatically start moving in the same direction. They will move at their own `
        + `speed, or the speed of the player they're following—whichever is lower.\n\n`
        + `The second player will be notified that they are being followed. If the follower isn't fast enough to keep `
        + `up with them, they will stop following them. This will happen if the second player reaches their destination `
        + `before their follower, and the follower doesn't see them in the room by the time they reach it.\n\n`
        + `If you wish to make the two players move synchronously with each other, you can use the \`lead\` command `
        + `after making the first player follow the second player to form a party between them. Or, you can use the `
        + `\`party\` command to form a party between them instantaneously. When players are in a party, they will `
        + `travel together at the lowest speed of all players in the party, ensuring no one gets left behind.\n\n`
        + `To make the follower stop following the second player, use the \`stop\` command.\n\n`
        + `This command supports NPC latching. For more information, see the help details for the \`latch\` command.`,
    usableBy: "Moderator",
    aliases: ["follow"],
    requiresGame: true
};

/**
 * @param {GameSettings} settings
 * @returns {string}
 */
export function usage(settings) {
    return `${settings.commandPrefix}follow Kelly Luna\n`
        + `${settings.commandPrefix}follow Elijah Flint`;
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
        return game.communicationHandler.reply(message, game.errorMessageGenerator.generateSpecifyErrorWithUsage("two players", usage));
    if (sentMessageInLatchChannel && args.length < 1)
        return game.communicationHandler.reply(message, game.errorMessageGenerator.generateSpecifyErrorWithUsage("a player to follow", usage));

    // First, find the player to follow.
    let followedPlayer = game.entityFinder.getLivingPlayer(args[1]?.replace(/'s/g, ""));
    if (followedPlayer) args.splice(1, 1);
    if (!followedPlayer && sentMessageInLatchChannel) {
        followedPlayer = game.entityFinder.getLivingPlayer(args[0]?.replace(/'s/g, ""));
        if (followedPlayer) args.splice(0, 1);
    }

    // Next, find the follower.
    let player = game.entityFinder.getLivingPlayer(args[0]?.replace(/'s/g, ""));
    if (player)
        args.splice(0, 1);
    if (!player && sentMessageInLatchChannel)
        player = moderator.getLatch();
    if (player === undefined) return game.communicationHandler.reply(message, game.errorMessageGenerator.generatePlayersNotFoundError([args[0]]));
    if (followedPlayer === undefined) return game.communicationHandler.reply(message, game.errorMessageGenerator.generatePlayersNotFoundError([args[0]]));
    if (args.length > 0) return game.communicationHandler.reply(message, game.errorMessageGenerator.generatePlayersNotFoundError(args));

    if (player.speed <= 0) return game.communicationHandler.reply(message, game.errorMessageGenerator.generateCannotMoveWithNoSpeedError(player, "Moderator"));

    if (player.name === followedPlayer.name) return game.communicationHandler.reply(message, game.errorMessageGenerator.generateCannotSelectSelfError(player, "Moderator", "follow"));
    if (player.location.id !== followedPlayer.location.id) return game.communicationHandler.reply(message, game.errorMessageGenerator.generatePlayersNotInSameRoomError([player, followedPlayer]));
    if (player.isFollowing(followedPlayer)) return game.communicationHandler.reply(message, game.errorMessageGenerator.generateAlreadyFollowingPlayerError(player, "Moderator"));
    // Prevent following loops.
    let nextFollowedPlayer = followedPlayer;
    while (nextFollowedPlayer) {
        if (nextFollowedPlayer.isFollowing(player))
            return game.communicationHandler.reply(message, game.errorMessageGenerator.generateFollowingWouldCauseInfiniteLoopError(player, "Moderator", followedPlayer));
        nextFollowedPlayer = nextFollowedPlayer.followedPlayer;
    }

    const action = new FollowAction(game, message, player, player.location, true);
    await action.performFollow(followedPlayer);
    action.sendSuccessMessageToCommandChannel();
}
