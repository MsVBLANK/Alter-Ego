// SPDX-FileCopyrightText: 2026 Ms. VBLANK <alteregomolly@pm.me>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Events, type GuildEmoji } from "discord.js";
import ClientEvent from "../ClientEvent.ts";

export default new ClientEvent({
    name: Events.GuildEmojiUpdate,
    once: false,
    execute: async (oldEmoji: GuildEmoji, newEmoji: GuildEmoji) => {
        if (!ClientEvent.clientReady) return;
        // Cache the guild emojis.
        await ClientEvent.client.game.guildContext.guild.emojis.fetch();
    }
});
