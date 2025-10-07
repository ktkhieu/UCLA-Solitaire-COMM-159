/**
 * UCLA Solitaire - Game Logic Engine
 * Handles core game state, rules validation, and game mechanics
 */

const Game = {
    // Game state
    stock: [],
    waste: [],
    foundations: [[], [], [], []],  // Hearts, Diamonds, Clubs, Spades
    tableau: [[], [], [], [], [], [], []],

    // Game metadata
    moves: 0,
    startTime: null,
    timerInterval: null,
    history: [],  // For undo functionality

    // Card suits and ranks
    suits: ['hearts', 'diamonds', 'clubs', 'spades'],
    ranks: ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'],

    /**
     * Initialize a new game
     */
    init() {
        this.stock = [];
        this.waste = [];
        this.foundations = [[], [], [], []];
        this.tableau = [[], [], [], [], [], [], []];
        this.moves = 0;
        this.startTime = Date.now();
        this.history = [];

        // Create and shuffle deck
        const deck = this.createDeck();
        this.shuffleDeck(deck);

        // Deal to tableau (1, 2, 3, 4, 5, 6, 7 cards)
        let deckIndex = 0;
        for (let i = 0; i < 7; i++) {
            for (let j = 0; j <= i; j++) {
                const card = deck[deckIndex++];
                card.faceUp = (j === i);  // Only last card face up
                this.tableau[i].push(card);
            }
        }

        // Remaining cards go to stock
        while (deckIndex < deck.length) {
            const card = deck[deckIndex++];
            card.faceUp = false;
            this.stock.push(card);
        }

        // Start timer
        this.startTimer();

        // Save initial state
        Storage.saveGame();
    },

    /**
     * Create a standard 52-card deck
     */
    createDeck() {
        const deck = [];
        let id = 0;

        for (const suit of this.suits) {
            for (const rank of this.ranks) {
                deck.push({
                    id: id++,
                    suit,
                    rank,
                    faceUp: false,
                    color: (suit === 'hearts' || suit === 'diamonds') ? 'red' : 'black'
                });
            }
        }

        return deck;
    },

    /**
     * Shuffle deck using Fisher-Yates algorithm
     */
    shuffleDeck(deck) {
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
    },

    /**
     * Start the game timer
     */
    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }

        this.timerInterval = setInterval(() => {
            UI.updateTimer();
        }, 1000);
    },

    /**
     * Stop the game timer
     */
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    },

    /**
     * Get elapsed time in seconds
     */
    getElapsedTime() {
        return Math.floor((Date.now() - this.startTime) / 1000);
    },

    /**
     * Format time as MM:SS
     */
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    /**
     * Draw cards from stock to waste
     */
    drawFromStock() {
        if (this.stock.length > 0) {
            // Draw 3 cards (or remaining cards if less than 3)
            const numToDraw = Math.min(3, this.stock.length);

            for (let i = 0; i < numToDraw; i++) {
                const card = this.stock.pop();
                card.faceUp = true;
                this.waste.push(card);
            }

            this.incrementMoves();
            Storage.saveGame();
            return true;
        } else if (this.waste.length > 0) {
            // Reset: move all waste back to stock
            while (this.waste.length > 0) {
                const card = this.waste.pop();
                card.faceUp = false;
                this.stock.push(card);
            }

            this.incrementMoves();
            Storage.saveGame();
            return true;
        }

        return false;
    },

    /**
     * Increment move counter
     */
    incrementMoves() {
        this.moves++;
        UI.updateMoves();
    },

    /**
     * Save current state to history for undo
     */
    saveStateToHistory() {
        const state = {
            stock: JSON.parse(JSON.stringify(this.stock)),
            waste: JSON.parse(JSON.stringify(this.waste)),
            foundations: JSON.parse(JSON.stringify(this.foundations)),
            tableau: JSON.parse(JSON.stringify(this.tableau)),
            moves: this.moves
        };

        this.history.push(state);

        // Limit history to last 50 moves to save memory
        if (this.history.length > 50) {
            this.history.shift();
        }
    },

    /**
     * Undo last move
     */
    undo() {
        if (this.history.length === 0) return false;

        const state = this.history.pop();

        this.stock = state.stock;
        this.waste = state.waste;
        this.foundations = state.foundations;
        this.tableau = state.tableau;
        this.moves = state.moves;

        Storage.saveGame();
        UI.render();

        return true;
    },

    /**
     * Get rank value (A=1, J=11, Q=12, K=13)
     */
    getRankValue(rank) {
        if (rank === 'A') return 1;
        if (rank === 'J') return 11;
        if (rank === 'Q') return 12;
        if (rank === 'K') return 13;
        return parseInt(rank);
    },

    /**
     * Validate move to foundation
     */
    canMoveToFoundation(card, foundationIndex) {
        const foundation = this.foundations[foundationIndex];

        // Foundation must match suit
        const foundationSuit = this.suits[foundationIndex];
        if (card.suit !== foundationSuit) return false;

        // If foundation is empty, only Ace can be placed
        if (foundation.length === 0) {
            return card.rank === 'A';
        }

        // Card must be one rank higher than top card
        const topCard = foundation[foundation.length - 1];
        const cardValue = this.getRankValue(card.rank);
        const topValue = this.getRankValue(topCard.rank);

        return cardValue === topValue + 1;
    },

    /**
     * Validate move to tableau
     */
    canMoveToTableau(cards, tableauIndex) {
        const tableau = this.tableau[tableauIndex];
        const firstCard = cards[0];

        // If tableau is empty, only King can be placed
        if (tableau.length === 0) {
            return firstCard.rank === 'K';
        }

        // Card must be one rank lower and opposite color
        const topCard = tableau[tableau.length - 1];

        if (!topCard.faceUp) return false;

        const cardValue = this.getRankValue(firstCard.rank);
        const topValue = this.getRankValue(topCard.rank);

        return cardValue === topValue - 1 && firstCard.color !== topCard.color;
    },

    /**
     * Move card(s) to foundation
     */
    moveToFoundation(fromPile, fromIndex, toFoundationIndex) {
        this.saveStateToHistory();

        let card;

        if (fromPile === 'waste') {
            card = this.waste.pop();
        } else if (fromPile === 'tableau') {
            card = this.tableau[fromIndex].pop();
            // Flip top card if exists
            this.flipTopTableauCard(fromIndex);
        }

        this.foundations[toFoundationIndex].push(card);
        this.incrementMoves();

        Storage.saveGame();
        this.checkWin();
    },

    /**
     * Move card(s) to tableau
     */
    moveToTableau(fromPile, fromIndex, cards, toTableauIndex) {
        this.saveStateToHistory();

        if (fromPile === 'waste') {
            const card = this.waste.pop();
            this.tableau[toTableauIndex].push(card);
        } else if (fromPile === 'tableau') {
            // Remove cards from source tableau
            const sourceTableau = this.tableau[fromIndex];
            const cardIndex = sourceTableau.indexOf(cards[0]);
            const movedCards = sourceTableau.splice(cardIndex);

            // Add to destination tableau
            this.tableau[toTableauIndex].push(...movedCards);

            // Flip top card of source tableau if exists
            this.flipTopTableauCard(fromIndex);
        } else if (fromPile === 'foundation') {
            const card = this.foundations[fromIndex].pop();
            this.tableau[toTableauIndex].push(card);
        }

        this.incrementMoves();
        Storage.saveGame();
    },

    /**
     * Flip top card of tableau pile if face down
     */
    flipTopTableauCard(tableauIndex) {
        const tableau = this.tableau[tableauIndex];
        if (tableau.length > 0 && !tableau[tableau.length - 1].faceUp) {
            tableau[tableau.length - 1].faceUp = true;

            // Add flip animation
            setTimeout(() => {
                UI.render();
            }, 50);
        }
    },

    /**
     * Auto-move card to foundation (double-click feature)
     */
    autoMoveToFoundation(card, fromPile, fromIndex) {
        // Find matching foundation
        const foundationIndex = this.suits.indexOf(card.suit);

        if (this.canMoveToFoundation(card, foundationIndex)) {
            this.moveToFoundation(fromPile, fromIndex, foundationIndex);
            UI.render();
            return true;
        }

        return false;
    },

    /**
     * Check if game is won
     */
    checkWin() {
        // All foundations must have 13 cards (complete suit)
        for (const foundation of this.foundations) {
            if (foundation.length !== 13) return false;
        }

        // Player won!
        this.stopTimer();
        UI.showWinModal();
        return true;
    },

    /**
     * Get hint for next move (optional feature)
     */
    getHint() {
        // Check if any waste card can move to foundation
        if (this.waste.length > 0) {
            const card = this.waste[this.waste.length - 1];
            for (let i = 0; i < 4; i++) {
                if (this.canMoveToFoundation(card, i)) {
                    return { type: 'waste-to-foundation', card, foundationIndex: i };
                }
            }
        }

        // Check if any tableau card can move to foundation
        for (let i = 0; i < 7; i++) {
            const tableau = this.tableau[i];
            if (tableau.length > 0) {
                const card = tableau[tableau.length - 1];
                if (card.faceUp) {
                    for (let j = 0; j < 4; j++) {
                        if (this.canMoveToFoundation(card, j)) {
                            return { type: 'tableau-to-foundation', card, tableauIndex: i, foundationIndex: j };
                        }
                    }
                }
            }
        }

        // More complex hints can be added here
        return null;
    }
};
