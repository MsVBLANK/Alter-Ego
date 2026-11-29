// SPDX-FileCopyrightText: 2026 LavCorps <lavcorps@protonmail.com>
// SPDX-FileCopyrightText: 2026 Ms. VBLANK <alteregomolly@pm.me>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type Command from "./Command.ts";
import type Context from "./Context.ts";
import type { ValidatedInvocation } from "./Invocation.ts";
import { SentinelToken, type Token } from "./Token.ts";
import TrieNode from "./TrieNode.ts";

/** Word type, a typed object representing a Word in a Trie, containing the original and cleaned word. */
type Word = {
    /**
     * Cleaned word, with all letters converted to locale lower case.
     * Used in tokenization.
     */
    clean: string;

    /**
     * Original word.
     * Used in the construction of Sentinel tokens, utilized in globs and error messages, so that downstream consumers can retain an exact copy of exact input.
     */
    original: string;
};

/** Trie class, representing a trie of words and their associations to game objects. Currently, no effort is made to recycle these, but construction is reasonably cheap. */
export default class Trie {
    /** The root TrieNode on this Trie. Contains all other TrieNodes, or their ancestors. */
    root: TrieNode;

    constructor() {
        this.root = new TrieNode();
    }

    /**
     * Construct and return a new Trie from the given Context and Patterns.
     * Used in command validation.
     * @param ctx - Command context to get lexicon from.
     * @param pat - Patterns to use when gathering lexicon.
     */
    static buildFromCommandAndPatterns<T extends Context, I extends ValidatedInvocation>(ctx: T, cmd: Command<T, I>): Trie {
        const trie = new Trie();
        const tokens = ctx.getLexicon(cmd.patterns, cmd.config);
        for (const token of tokens)
            trie.insert(token.value, token);
        return trie;
    }

    /**
     * Insert a new phrase into the Trie, with the value of the given token.
     * @param phrase - Phrase to insert into the Trie. Can be arbitrary, and will be split according to the regex `[^\S\n]`.
     * @param value - Token to insert into the Trie. Not deduplicated.
     */
    insert(phrase: string, value: Token): void {
        // Cleaning phase.
        // Before a phrase is inserted into the Trie, it is first coerced to lower case, trimmed, and split across non-newline whitespace.
        const words = phrase.trim().toLocaleLowerCase().split(/[^\S\n]/);

        // Node traversal phase.
        // We start at the root.
        let node = this.root;

        // Then, we traverse down from the root, getting or creating nodes corresponding to words as needed.
        // Since words are split by non-newline whitespace and coerced to lowercase, the game object corresponding to
        // "GLASS OF CHOCOLATE MILK" would be located by the nodes (root) -> glass -> of -> chocolate -> milk (token).
        for (const word of words) {
            node = node.getOrCreateNode(word);
        }

        // At the conclusion of traversal, the Token value is stored in the node.
        node.storeToken(value);
    }

    /**
     * Tokenize an array of strings into an array of token arrays, representing the possibilities represented by the input.
     * Tokenization is done on the basis of longest match.
     * @param words - The input to tokenize. Should be split according to the regex `[^\S\n]`.
     */
    tokenize(words: string[]): Token[][] {
        // Cleaning phase.
        // Forms an array of Word given an input of an array of string.
        const input: Word[] = words.map((word) => {
            return { clean: word.trim().toLocaleLowerCase().replace(/'/g, ""), original: word };
        });
        // Initialize the output array.
        // This array holds arrays of tokens in the shape of the input, matched to game data where possible.
        const output: Token[][] = [];
        // Initialize the main traversal index at 0.
        let i = 0;

        // Matching phase.
        while (i < input.length) {
            // Node traversal, starting at the root.
            let node = this.root;
            // Initialize a longest match. Null represents no match.
            let longestMatch: Token[] | null = null;
            // Initialize the length of the longest match.
            let longestLen = 0;
            // Initialize j from i.
            let j = i;
            // Recursive node traversal over children containing parts of input.
            while (j < input.length && node.children.has(input[j].clean)) {
                // Update node to child containing input part.
                node = node.children.get(input[j].clean);
                // Increment j
                j++;
                // If the node here has tokens stored inside of it, then this is a match.
                if (node.value.length !== 0) {
                    longestMatch = node.value;
                    longestLen = j - i;
                }
            }
            // Check if the longestMatch is not null.
            if (longestMatch !== null) {
                // Push match to output...
                output.push(
                    longestMatch.concat(
                        // Also concatenate in a SentinelToken representing the literal input captured, slicing from i (start) to j (finish)
                        new SentinelToken(
                            input.slice(i, j).map((word) => word.original).join(" "),
                        ),
                    ),
                );
                // Bump i by longestLen
                i += longestLen;
            } else {
                // longestMatch was null, so this part of input traversal failed to match anything.
                // Push a SentinelToken representing the smallest possible part of failed match...
                output.push([new SentinelToken(input[i].original)]);
                // And bump the outer index by 1.
                i++;
            }
        }
        // Everything should be done by this point, so return the output.
        return output;
    }

    /**
     * Query the size of the Trie.
     * @returns The size of the Trie, calculated starting from the root node of the Trie. Will always be a number greater than 0.
     */
    size(): number {
        return this.root.size();
    }
}
