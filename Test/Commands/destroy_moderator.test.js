// SPDX-FileCopyrightText: 2019 Alter Ego Contributors
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import ModeratorCommand from '../../Classes/ModeratorCommand.ts';
import { usage, execute, config } from '../../Commands/destroy_moderator.js'
import DestroyInventoryItemAction from '../../Data/Actions/DestroyInventoryItemAction.ts';
import DestroyRoomItemAction from '../../Data/Actions/DestroyRoomItemAction.ts';
import { clearQueue, sendQueuedMessages } from '../../Modules/messageHandler.ts';
import { createMockMessage } from '../__mocks__/libs/discord.js';
import { createMockModerator } from '../__mocks__/utility.ts';

describe('destroy_moderator command', () => {
    beforeAll(async () => {
        if (!testGame.inProgress) await testGame.entityLoader.loadAll();
        // @ts-expect-error
        moderator = createMockModerator();
    });

    afterEach(async () => {
        clearQueue(testGame);
        vi.resetAllMocks();
    });

    const destroy_moderator = new ModeratorCommand(config, usage, execute);

    /** @type {typeof import('../../Data/Moderator.ts')} */
    let moderator;

    describe('on inventory items', () => {
        describe('shallow nested', () => {
            describe('valid invocations', () => {
                afterEach(async () => {
                    await testGame.entityLoader.loadInventoryItems(false);
                });

                test('given player hand with item', async () => {
                    const player = testGame.entityFinder.getPlayer("Kyra");
                    const item = testGame.entityFinder.getInventoryItem("mug of coffee", "Kyra");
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
                    await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["kyra's", "right", "hand"], moderator);
                    expect(spy).toBeInvokedWith(item, item.quantity, true, true);
                    expect(context).not.toBeUndefined();
                    expect(context.player.name).toBe(player.name);
                });
                test('given player item', async () => {
                    const player = testGame.entityFinder.getPlayer("Kyra");
                    const item = testGame.entityFinder.getInventoryItem("mug of coffee", "Kyra");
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
                    await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["kyra's", "mug", "of", "coffee"], moderator);
                    expect(spy).toBeInvokedWith(item, item.quantity, true, true);
                    expect(context).not.toBeUndefined();
                    expect(context.player.name).toBe(player.name);
                });
                test('given player all in container', async () => {
                    const player = testGame.entityFinder.getPlayer("Kyra");
                    const items = testGame.entityFinder.getInventoryItems(null, "Kyra", "kyras pants");
                    /** @type {DestroyInventoryItemAction[]} */
                    let contexts = [];
                    const original = DestroyInventoryItemAction.prototype.performDestroyInventoryItem;
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    spy.mockImplementation(function (...args) {
                        // @ts-expect-error
                        contexts.push(this);
                        // @ts-expect-error
                        return original.apply(this, args);
                    });
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["all", "in", "kyra's", "kyras", "pants"], moderator);
                    expect(spy).toHaveBeenCalledTimes(items.length);
                    for (const context of contexts) {
                        expect(context.player.name).toBe(player.name);
                    }
                });
                test('given player all in container slot', async () => {
                    const player = testGame.entityFinder.getPlayer("Kyra");
                    const items = testGame.entityFinder.getInventoryItems(null, "Kyra", "kyras pants", "right pocket");
                    /** @type {DestroyInventoryItemAction[]} */
                    let contexts = [];
                    const original = DestroyInventoryItemAction.prototype.performDestroyInventoryItem;
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    spy.mockImplementation(function (...args) {
                        // @ts-expect-error
                        contexts.push(this);
                        // @ts-expect-error
                        return original.apply(this, args);
                    });
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["all", "in", "kyra's", "right", "pocket", "of", "kyras", "pants"], moderator);
                    expect(spy).toHaveBeenCalledTimes(items.length);
                    for (const context of contexts) {
                        expect(context.player.name).toBe(player.name);
                    }
                });
                test('given player item in container', async () => {
                    const player = testGame.entityFinder.getPlayer("Kyra");
                    const item = testGame.entityFinder.getInventoryItem("master key", "Kyra");
                    const quantity = item.quantity;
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
                    await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["master", "key", "in", "kyra's", "kyras", "pants"], moderator);
                    expect(spy).toBeInvokedWith(item, quantity, true);
                    expect(context).not.toBeUndefined();
                    expect(context.player.name).toBe(player.name);
                });
                test('given player item in container slot', async () => {
                    const player = testGame.entityFinder.getPlayer("Kyra");
                    const item = testGame.entityFinder.getInventoryItem("master key", "Kyra");
                    const quantity = item.quantity;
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
                    await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["master", "key", "in", "kyra's", "right", "pocket", "of", "kyras", "pants"], moderator);
                    expect(spy).toBeInvokedWith(item, quantity, true);
                    expect(context).not.toBeUndefined();
                    expect(context.player.name).toBe(player.name);
                });
            });
            describe('invalid invocations', () => {
                test('given player all in equipment slot', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["all", "in", "kyra's", "right", "hand"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    //expect(author.send).toBeInvokedWith("The \"all\" argument cannot be used when the container is an equipment slot.") // TODO: not called?
                });
                test('given quantity with all', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["3", "all", "in", "vivian's", "vivians", "satchel"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("A quantity cannot be specified when destroying all items.");
                });
                test('given invalid quantity', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["0", "vivian's", "hamburger", "bun"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("The quantity must be greater than or equal to 1.");
                });
                test('given equipped item with invalid quantity', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["2", "kyra's", "right", "hand"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("A quantity other than 1 cannot be specified when destroying an equipped item.");
                });
                /*test('given player all when ???', async () => {
                    const spy = vi.spyOn(DestroyAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(game, createMockMessage(), "destroy", ["all", "in", "kyra's", "mug", "of", "coffee"]);
                    await sendQueuedMessages(game);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("The \"all\" argument cannot be used when the container is an equipped item.")
                });*/ // TODO: what conditions trigger this?
                test('given player hand without item', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["kyra's", "left", "hand"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("Cannot destroy item equipped to LEFT HAND because nothing is equipped to it.");
                });
                test('given nonexistent item', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["kyra's", "INVALID", "ITEM"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("Couldn't find \"INVALID ITEM\" in Kyra's inventory.");
                });
                test('given nonexistent item in nonexistent container', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["INVALID", "ITEM", "in", "kyra's", "INVALID", "CONTAINER"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("Couldn't find \"INVALID ITEM IN INVALID CONTAINER\" in Kyra's inventory.");
                });
                test('given nonexistent item in existent container', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["INVALID", "ITEM", "in", "kyra's", "kyras", "pants"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("Couldn't find item \"INVALID ITEM\" in RIGHT POCKET of KYRAS PANTS 1 in Kyra's inventory.");
                });
                test('given nonexistent item in nonexistent container nonexistent slot', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["INVALID", "ITEM", "in", "kyra's", "INVALID", "SLOT", "of", "INVALID", "CONTAINER"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("Couldn't find \"INVALID ITEM IN INVALID SLOT OF INVALID CONTAINER\" in Kyra's inventory.");
                });
                test('given nonexistent item in nonexistent container existent slot', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["INVALID", "ITEM", "in", "kyra's", "right", "pocket", "of", "INVALID", "CONTAINER"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("Couldn't find \"INVALID ITEM IN RIGHT POCKET OF INVALID CONTAINER\" in Kyra's inventory.");
                });
                test('given nonexistent item in existent container nonexistent slot', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["INVALID", "ITEM", "in", "kyra's", "INVALID", "SLOT", "of", "kyras", "pants"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("Couldn't find \"INVALID SLOT\" of KYRAS PANTS 1.");
                });
                test('given nonexistent item in existent container existent slot', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["INVALID", "ITEM", "in", "kyra's", "right", "pocket", "of", "kyras", "pants"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("Couldn't find item \"INVALID ITEM\" in RIGHT POCKET of KYRAS PANTS 1 in Kyra's inventory.");
                });
                test('given existent item in nonexistent container', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["master", "key", "in", "kyra's", "INVALID", "CONTAINER"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("Couldn't find \"MASTER KEY IN INVALID CONTAINER\" in Kyra's inventory.");
                });
                test('given existent item in nonexistent container nonexistent slot', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["master", "key", "in", "kyra's", "INVALID", "SLOT", "of", "INVALID", "CONTAINER"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("Couldn't find \"MASTER KEY IN INVALID SLOT OF INVALID CONTAINER\" in Kyra's inventory.");
                });
                test('given existent item in nonexistent container existent slot', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["master", "key", "in", "kyra's", "right", "pocket", "of", "INVALID", "CONTAINER"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("Couldn't find \"MASTER KEY IN RIGHT POCKET OF INVALID CONTAINER\" in Kyra's inventory.");
                });
                test('given existent item in existent container nonexistent slot', async () => {
                    const spy = vi.spyOn(DestroyInventoryItemAction.prototype, "performDestroyInventoryItem");
                    const message = createMockMessage();
                    const author = message.author;
                    // @ts-ignore
                    await destroy_moderator.execute(testGame, message, "destroy", ["master", "key", "in", "kyra's", "INVALID", "SLOT", "of", "kyras", "pants"], moderator);
                    await sendQueuedMessages(testGame);
                    expect(spy).not.toHaveBeenCalled();
                    expect(author.send).toBeInvokedWith("Couldn't find \"INVALID SLOT\" of KYRAS PANTS 1.");
                });
            });
        });
        describe('deep nested', () => {
            describe('valid invocations', () => {
                afterEach(async () => {
                    await testGame.entityLoader.loadInventoryItems(false);
                });

                test('given deep-nested player item', async () => {
                    const player = testGame.entityFinder.getPlayer("Vivian");
                    const item = testGame.entityFinder.getInventoryItem("hamburger bun", "Vivian");
                    const quantity = item.quantity;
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
                    await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["vivian's", "hamburger", "bun"], moderator);
                    expect(spy).toBeInvokedWith(item, quantity, true);
                    expect(context).not.toBeUndefined();
                    expect(context.player.name).toBe(player.name);
                });
                test('given deep-nested player item with quantity', async () => {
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
                    await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["3", "vivian's", "hamburger", "bun"], moderator);
                    expect(spy).toBeInvokedWith(item, 3, true);
                    expect(context).not.toBeUndefined();
                    expect(context.player.name).toBe(player.name);
                });
                test('given deep-nested player item with quantity exceeding available', async () => {
                    const player = testGame.entityFinder.getPlayer("Vivian");
                    const item = testGame.entityFinder.getInventoryItem("hamburger bun", "Vivian");
                    const quantity = item.quantity;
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
                    await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["13", "vivian's", "hamburger", "bun"], moderator);
                    expect(spy).toBeInvokedWith(item, quantity, true);
                    expect(context).not.toBeUndefined();
                    expect(context.player.name).toBe(player.name);
                });
                test('given deep-nested player item on container', async () => {
                    const player = testGame.entityFinder.getPlayer("Vivian");
                    const item = testGame.entityFinder.getInventoryItem("hamburger bun", "Vivian");
                    const quantity = item.quantity;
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
                    await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["hamburger", "bun", "in", "vivian's", "pack", "of", "toilet", "paper"], moderator);
                    expect(spy).toBeInvokedWith(item, quantity, true);
                    expect(context).not.toBeUndefined();
                    expect(context.player.name).toBe(player.name);
                });
                test('given deep-nested player item on container slot', async () => {
                    const player = testGame.entityFinder.getPlayer("Vivian");
                    const item = testGame.entityFinder.getInventoryItem("hamburger bun", "Vivian");
                    const quantity = item.quantity;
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
                    await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["hamburger", "bun", "in", "vivian's", "pack", "of", "pack", "of", "toilet", "paper"], moderator);
                    expect(spy).toBeInvokedWith(item, quantity, true);
                    expect(context).not.toBeUndefined();
                    expect(context.player.name).toBe(player.name);
                });
            });
        });
    });

    describe('on room items', () => {
        describe('valid invocations', () => {
            afterEach(async () => {
                await testGame.entityLoader.loadRoomItems(false);
            });

            test('given room item with quantity', async () => {
                const item = testGame.entityFinder.getRoomItem("spoon", "kitchen");
                /** @type {DestroyRoomItemAction} */
                let context;
                const original = DestroyRoomItemAction.prototype.performDestroyRoomItem;
                const spy = vi.spyOn(DestroyRoomItemAction.prototype, "performDestroyRoomItem");
                spy.mockImplementation(function (...args) {
                    // @ts-expect-error
                    context = this;
                    // @ts-expect-error
                    return original.apply(this, args);
                });
                // @ts-ignore
                await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["3", "SPOON", "at", "kitchen"], moderator);
                expect(spy).toBeInvokedWith(item, 3, true);
                expect(context).not.toBeUndefined();
            });

            test('given room item with quantity exceeding available', async () => {
                const item = testGame.entityFinder.getRoomItem("spoon", "kitchen");
                const quantity = item.quantity;
                /** @type {DestroyRoomItemAction} */
                let context;
                const original = DestroyRoomItemAction.prototype.performDestroyRoomItem;
                const spy = vi.spyOn(DestroyRoomItemAction.prototype, "performDestroyRoomItem");
                spy.mockImplementation(function (...args) {
                    // @ts-expect-error
                    context = this;
                    // @ts-expect-error
                    return original.apply(this, args);
                });
                // @ts-ignore
                await destroy_moderator.execute(testGame, createMockMessage(), "destroy", ["6", "SPOON", "at", "kitchen"], moderator);
                expect(spy).toBeInvokedWith(item, quantity, true);
                expect(context).not.toBeUndefined();
            });
        });
    });
});
