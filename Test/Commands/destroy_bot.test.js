// SPDX-FileCopyrightText: 2019 Alter Ego Contributors
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import BotCommand from "../../Classes/BotCommand.ts";
import { usage, execute, config } from '../../Commands/destroy_bot.js'
import DestroyInventoryItemAction from '../../Data/Actions/DestroyInventoryItemAction.ts';
import DestroyRoomItemAction from '../../Data/Actions/DestroyRoomItemAction.ts';
import { clearQueue, sendQueuedMessages } from "../../Modules/messageHandler.ts";

describe('destroy_bot command', () => {
    beforeAll(async () => {
        if (!testGame.inProgress) await testGame.entityLoader.loadAll();
    });

    beforeEach(() => {
        clearQueue(testGame);
    });

    afterEach(async () => {
        clearQueue(testGame);
        await testGame.entityLoader.loadInventoryItems(false);
        await testGame.entityLoader.loadRoomItems(false);
        vi.resetAllMocks();
    });

    const destroy_bot = new BotCommand(config, usage, execute);

    test('given inventory item with quantity', async () => {
        const player = testGame.entityFinder.getPlayer("Vivian");
        const item = testGame.entityFinder.getInventoryItem("hamburger bun", "Vivian");
        /** @type {DestroyInventoryItemAction} */
        let context;
        const original = DestroyInventoryItemAction.prototype.performDestroyInventoryItem;
        const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
        spy.mockImplementation(function (...args) {
            // @ts-expect-error
            context = this;
            // @ts-expect-error
            return original.apply(this, args);
        });
        // @ts-ignore
        await destroy_bot.execute(testGame, "destroy", ["3", "Vivian's", "HAMBURGER", "BUN"], undefined, undefined);
        expect(spy).toBeInvokedWith(item, 3, true);
        expect(context).not.toBeUndefined();
        expect(context.player.name).toBe(player.name);
    });

    test('given quantity with all', async () => {
        const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
        // @ts-ignore
        await destroy_bot.execute(testGame, "destroy", ["3", "all", "in", "Vivian's", "VIVIANS", "SATCHEL"], undefined, undefined);
        await sendQueuedMessages(testGame);
        expect(spy).not.toHaveBeenCalled();
        expect(testGame.guildContext.commandChannel.send).toHaveBeenCalledExactlyOnceWith(`Error: Couldn't execute command "destroy 3 all in Vivian's VIVIANS SATCHEL". A quantity cannot be specified when destroying all items.`);
    });

    test('given room item with quantity', async () => {
        const item = testGame.entityFinder.getRoomItem("spoon", "kitchen");
        const spy = vi.spyOn(DestroyRoomItemAction.prototype, "performDestroyRoomItem");
        // @ts-ignore
        await destroy_bot.execute(testGame, "destroy", ["3", "SPOON", "at", "kitchen"], undefined, undefined);
        expect(spy).toBeInvokedWith(item, 3, true);
    });

    test('given equipped slot with invalid quantity', async () => {
        const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
        // @ts-ignore
        await destroy_bot.execute(testGame, "destroy", ["2", "Kyra's", "RIGHT", "HAND"], undefined, undefined);
        await sendQueuedMessages(testGame);
        expect(spy).not.toHaveBeenCalled();
        expect(testGame.guildContext.commandChannel.send).toHaveBeenCalledExactlyOnceWith(`Error: Couldn't execute command "destroy 2 Kyra's RIGHT HAND". A quantity other than 1 cannot be specified when destroying an equipped item.`);
    });

    test('given equipped item with invalid quantity', async () => {
        const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
        // @ts-ignore
        await destroy_bot.execute(testGame, "destroy", ["2", "Kyra's", "MUG", "OF", "COFFEE"], undefined, undefined);
        await sendQueuedMessages(testGame);
        expect(spy).not.toHaveBeenCalled();
        expect(testGame.guildContext.commandChannel.send).toHaveBeenCalledExactlyOnceWith(`Error: Couldn't execute command "destroy 2 Kyra's MUG OF COFFEE". A quantity other than 1 cannot be specified when destroying an equipped item.`);
    });

    test('given inventory item with quantity exceeding available', async () => {
        const item = testGame.entityFinder.getInventoryItem("hamburger bun", "Vivian");
        const quantity = item.quantity;
        const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
        // @ts-ignore
        await destroy_bot.execute(testGame, "destroy", ["13", "Vivian's", "HAMBURGER", "BUN"], undefined, undefined);
        expect(spy).toBeInvokedWith(item, quantity, true);
    });

    test('given room item with quantity exceeding available', async () => {
        const item = testGame.entityFinder.getRoomItem("spoon", "kitchen");
        const quantity = item.quantity;
        const spy = vi.spyOn(DestroyRoomItemAction.prototype, "performDestroyRoomItem");
        // @ts-ignore
        await destroy_bot.execute(testGame, "destroy", ["6", "SPOON", "at", "kitchen"], undefined, undefined);
        expect(spy).toBeInvokedWith(item, quantity, true);
    });
});
