// SPDX-FileCopyrightText: 2026 LavCorps <lavcorps@protonmail.com>
// SPDX-FileCopyrightText: 2026 Ms. VBLANK <alteregomolly@pm.me>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type GameEntity from "../../Data/GameEntity.ts";
import InventorySlot from "../../Data/InventorySlot.ts";
import type ItemInstance from "../../Data/ItemInstance.ts";

/** Token abstract base class. */
export abstract class Token {
    value: string;

    protected constructor(value: string) {
        this.value = value;
    }
}

/**
 * SentinelToken class.
 * Effectively identical to an abstract Token, but represents a value that could not be matched.
 */
export class SentinelToken extends Token {
    constructor(value: string) {
        super(value);
    }
}

/**
 * PrepositionToken class.
 * Effectively identical to an abstract Token, but represents a matched preposition.
 */
export class PrepositionToken extends Token {
    constructor(value: string) {
        super(value);
    }
}

/**
 * ConstantToken class.
 * Effectively identical to an abstract Token, but represents a matched constant value.
 */
export class ConstantToken extends Token {
    constructor(value: string) {
        super(value);
    }
}

/**
 * EntityToken class.
 * Represents a text input matched to a GameEntity.
 */
export class EntityToken<T extends GameEntity> extends Token {
    // Reference to the GameEntity represented by this Token.
    reference: T;

    constructor(value: string, reference: T) {
        super(value);
        this.reference = reference;
    }
}

/**
 * ItemContainerToken class.
 * Represents a text input matched to a RoomItemContainer or ItemInstance.
 */
export class ItemContainerToken<T extends RoomItemContainer | ItemInstance> extends EntityToken<T> {
    // Preposition for the Item Container entity represented by this Token.
    preposition: string;

    constructor(value: string, reference: T) {
        super(value, reference);
        this.preposition = reference.getPreposition();
    }
}

/**
 * PocketToken class.
 * Represents a text input matched to an InventorySlot of an ItemInstance.
 */
export class PocketToken<T extends ItemInstance> extends EntityToken<InventorySlot<T>> {
    // Reference to the ItemInstance the InventorySlot is attached to.
    parent: T;

    constructor(value: string, reference: InventorySlot<T>, parent: T) {
        super(value, reference);
        this.parent = parent;
    }
}
