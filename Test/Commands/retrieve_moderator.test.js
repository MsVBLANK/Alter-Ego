// SPDX-FileCopyrightText: 2019 Alter Ego Contributors
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import ModeratorCommand from "../../Classes/ModeratorCommand.ts";
import { usage, execute, config } from '../../Commands/retrieve_moderator.js'
import RetrieveAction from "../../Data/Actions/RetrieveAction.ts";
import { clearQueue, sendQueuedMessages } from "../../Modules/messageHandler.ts";
import { createMockMessage } from "../__mocks__/libs/discord.js";
import { createMockModerator } from "../__mocks__/utility.ts";

describe("retrieve_moderator command", () => {
    beforeAll(async () => {
        if (!testGame.inProgress) await testGame.entityLoader.loadAll();
        // @ts-expect-error
        moderator = createMockModerator();
    });

    afterEach(async () => {
        await testGame.entityLoader.loadInventoryItems(false);
        clearQueue(testGame);
        vi.resetAllMocks();
    });

    const retrieve_moderator = new ModeratorCommand(config, usage, execute);

    /** @type {typeof import('../../Data/Moderator.ts')} */
    let moderator;

    test("valid item from valid container", async () => {
        const player = testGame.entityFinder.getPlayer("Vivian");
        const container = testGame.entityFinder.getInventoryItem("PACK OF TOILET PAPER 2", player.name);
        const [slot] = container.inventory.values();
        const [item] = slot.items;
        const spy = vi.spyOn(RetrieveAction.prototype, "performRetrieve");
        // @ts-ignore
        await retrieve_moderator.execute(testGame, createMockMessage(), "retrieve", ["vivian", "hamburger", "bun", "from", "pack", "of", "toilet", "paper", "2"], moderator);
        expect(spy).toBeInvokedWith(item, expect.toBeOneOf(testGame.entityFinder.getPlayerHands(player)), container, slot);
    });
    test("valid item without specified container", async () => {
        const player = testGame.entityFinder.getPlayer("Vivian");
        const containers = [testGame.entityFinder.getInventoryItem("PACK OF TOILET PAPER 2", player.name).container, testGame.entityFinder.getInventoryItem("PACK OF TOILET PAPER 3", player.name).container];
        const slots = containers.flatMap(item => Array.from(item.inventory.values()));
        const items = slots.flatMap(slot => slot.items).filter(item => item.name === "PACK OF TOILET PAPER");
        const spy = vi.spyOn(RetrieveAction.prototype, "performRetrieve");
        // @ts-ignore
        await retrieve_moderator.execute(testGame, createMockMessage(), "retrieve", ["vivian", "pack", "of", "toilet", "paper"], moderator);
        expect(spy).toBeInvokedWith(expect.toBeOneOf(items), expect.toBeOneOf(testGame.entityFinder.getPlayerHands(player)), expect.toBeOneOf(containers), expect.toBeOneOf(slots));
    });
    test("valid item with item of same name in hand", async () => {
        const player = testGame.entityFinder.getPlayer("Vivian");
        const spy = vi.spyOn(RetrieveAction.prototype, "performRetrieve");
        // @ts-ignore
        await retrieve_moderator.execute(testGame, createMockMessage(), "retrieve", ["vivian", "pack", "of", "toilet", "paper"], moderator);
        // @ts-ignore
        await retrieve_moderator.execute(testGame, createMockMessage(), "retrieve", ["vivian", "pack", "of", "toilet", "paper"], moderator);
        expect(spy).toHaveBeenCalledTimes(2);
    });
    test("invalid item from valid container", async () => {
        const player = testGame.entityFinder.getPlayer("Vivian");
        const message = createMockMessage();
        const author = message.author;
        const spy = vi.spyOn(RetrieveAction.prototype, "performRetrieve");
        // @ts-ignore
        await retrieve_moderator.execute(testGame, message, "retrieve", ["vivian", "hamburger", "from", "pack", "of", "toilet", "paper"], moderator);
        await sendQueuedMessages(testGame);
        expect(spy).not.toHaveBeenCalled();
        expect(author.send).toBeInvokedWith("Couldn't find \"PACK OF TOILET PAPER\" in Vivian's inventory containing \"HAMBURGER\".");
    });
    test("valid item from invalid container", async () => {
        const player = testGame.entityFinder.getPlayer("Vivian");
        const message = createMockMessage();
        const author = message.author;
        const spy = vi.spyOn(RetrieveAction.prototype, "performRetrieve");
        // @ts-ignore
        await retrieve_moderator.execute(testGame, message, "retrieve", ["vivian", "hamburger", "bun", "from", "bag", "of", "toilet", "paper"], moderator);
        await sendQueuedMessages(testGame);
        expect(spy).not.toHaveBeenCalled();
        expect(author.send).toBeInvokedWith("Couldn't find \"BAG OF TOILET PAPER\" in Vivian's inventory containing \"HAMBURGER BUN\".");
    });
    test("no free hand", async () => {
        const player = testGame.entityFinder.getPlayer("Vivian");
        const message = createMockMessage();
        const author = message.author;
        const spy = vi.spyOn(RetrieveAction.prototype, "performRetrieve");
        // @ts-ignore
        await retrieve_moderator.execute(testGame, message, "retrieve", ["vivian", "hamburger", "bun", "from", "pack", "of", "toilet", "paper"], moderator);
        // @ts-ignore
        await retrieve_moderator.execute(testGame, message, "retrieve", ["vivian", "detergent", "from", "pack", "of", "toilet", "paper"], moderator);
        // @ts-ignore
        await retrieve_moderator.execute(testGame, message, "retrieve", ["vivian", "pack", "of", "toilet", "paper", "from", "white", "jeans"], moderator);
        await sendQueuedMessages(testGame);
        expect(spy).toHaveBeenCalledTimes(2);
        expect(author.send).toBeInvokedWith("Vivian does not have a free hand to retrieve an item.");
    });
    test("valid item without container", async () => {
        const player = testGame.entityFinder.getPlayer("Kyra");
        const message = createMockMessage();
        const author = message.author;
        const spy = vi.spyOn(RetrieveAction.prototype, "performRetrieve");
        // @ts-ignore
        await retrieve_moderator.execute(testGame, message, "retrieve", ["kyra", "mug", "of", "coffee"], moderator);
        await sendQueuedMessages(testGame);
        expect(spy).not.toHaveBeenCalled();
        expect(author.send).toBeInvokedWith("MUG OF COFFEE is not contained in another item and cannot be retrieved.");
    });
});
