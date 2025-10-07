/**
 * UCLA Solitaire - UI Rendering and Animation
 * Handles all DOM manipulation, rendering, and visual updates
 */

const UI = {
    // Element references
    elements: {
        stockPile: null,
        wastePile: null,
        foundationPiles: [],
        tableauPiles: [],
        timerEl: null,
        movesEl: null,
        undoBtn: null,
        newGameBtn: null,
        newGameModalBtn: null,
        winModal: null,
        finalTime: null,
        finalMoves: null
    },

    /**
     * Initialize UI and event listeners
     */
    init() {
        // Cache DOM elements
        this.elements.stockPile = document.getElementById('stock-pile');
        this.elements.wastePile = document.getElementById('waste-pile');
        this.elements.timerEl = document.getElementById('timer');
        this.elements.movesEl = document.getElementById('moves');
        this.elements.undoBtn = document.getElementById('undo-btn');
        this.elements.newGameBtn = document.getElementById('new-game-btn');
        this.elements.newGameModalBtn = document.getElementById('new-game-modal-btn');
        this.elements.winModal = document.getElementById('win-modal');
        this.elements.finalTime = document.getElementById('final-time');
        this.elements.finalMoves = document.getElementById('final-moves');

        // Foundation piles
        for (let i = 0; i < 4; i++) {
            this.elements.foundationPiles.push(document.getElementById(`foundation-${i}`));
        }

        // Tableau piles
        for (let i = 0; i < 7; i++) {
            this.elements.tableauPiles.push(document.getElementById(`tableau-${i}`));
        }

        // Event listeners
        this.elements.stockPile.addEventListener('click', () => {
            Game.drawFromStock();
            this.render();
        });

        this.elements.undoBtn.addEventListener('click', () => {
            if (Game.undo()) {
                this.updateUndoButton();
            }
        });

        this.elements.newGameBtn.addEventListener('click', () => this.startNewGame());
        this.elements.newGameModalBtn.addEventListener('click', () => this.startNewGame());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault();
                if (Game.undo()) {
                    this.updateUndoButton();
                }
            }
        });

        // Try to load saved game, otherwise start new game
        if (!Storage.loadGame()) {
            Game.init();
        }

        this.render();
        this.updateUndoButton();
    },

    /**
     * Start a new game
     */
    startNewGame() {
        // Hide win modal if showing
        this.elements.winModal.classList.remove('active');

        // Initialize new game
        Game.init();
        this.render();
        this.updateUndoButton();
    },

    /**
     * Render entire game board
     */
    render() {
        this.renderStock();
        this.renderWaste();
        this.renderFoundations();
        this.renderTableau();
        this.updateMoves();
        this.updateTimer();
    },

    /**
     * Render stock pile
     */
    renderStock() {
        const stockPile = this.elements.stockPile;

        // Clear existing cards
        stockPile.querySelectorAll('.card').forEach(card => card.remove());

        if (Game.stock.length > 0) {
            const cardEl = this.createCardElement(Game.stock[Game.stock.length - 1]);
            cardEl.style.position = 'absolute';
            cardEl.style.top = '0';
            cardEl.style.left = '0';
            stockPile.appendChild(cardEl);
        }
    },

    /**
     * Render waste pile
     */
    renderWaste() {
        const wastePile = this.elements.wastePile;

        // Clear existing cards
        wastePile.querySelectorAll('.card').forEach(card => card.remove());

        // Show up to 3 cards with offset
        const visibleCards = Game.waste.slice(-3);

        visibleCards.forEach((card, index) => {
            const cardEl = this.createCardElement(card);
            cardEl.dataset.pile = 'waste';
            wastePile.appendChild(cardEl);
        });
    },

    /**
     * Render foundation piles
     */
    renderFoundations() {
        for (let i = 0; i < 4; i++) {
            const foundationPile = this.elements.foundationPiles[i];

            // Clear existing cards
            foundationPile.querySelectorAll('.card').forEach(card => card.remove());

            const foundation = Game.foundations[i];

            if (foundation.length > 0) {
                const topCard = foundation[foundation.length - 1];
                const cardEl = this.createCardElement(topCard);
                cardEl.dataset.pile = 'foundation';
                cardEl.dataset.index = i;
                cardEl.style.position = 'absolute';
                cardEl.style.top = '0';
                cardEl.style.left = '0';
                foundationPile.appendChild(cardEl);
            }
        }
    },

    /**
     * Render tableau piles
     */
    renderTableau() {
        for (let i = 0; i < 7; i++) {
            const tableauPile = this.elements.tableauPiles[i];

            // Clear existing cards
            tableauPile.querySelectorAll('.card').forEach(card => card.remove());

            const tableau = Game.tableau[i];

            tableau.forEach((card, cardIndex) => {
                const cardEl = this.createCardElement(card);
                cardEl.dataset.pile = 'tableau';
                cardEl.dataset.tableauIndex = i;
                cardEl.dataset.cardIndex = cardIndex;

                // Position cards vertically with offset
                const offset = cardIndex * parseFloat(getComputedStyle(document.documentElement)
                    .getPropertyValue('--tableau-offset'));
                cardEl.style.top = `${offset}px`;
                cardEl.style.left = '0';

                // Set z-index for proper stacking
                cardEl.style.zIndex = cardIndex;

                tableauPile.appendChild(cardEl);
            });
        }
    },

    /**
     * Create a card DOM element
     */
    createCardElement(card) {
        const cardEl = document.createElement('div');
        cardEl.className = `card ${card.color}`;
        cardEl.dataset.id = card.id;
        cardEl.dataset.suit = card.suit;
        cardEl.dataset.rank = card.rank;

        if (card.faceUp) {
            cardEl.innerHTML = `
                <div class="card-face">
                    <div class="card-top">
                        <div class="card-rank">${card.rank}</div>
                        <div class="card-suit">${this.getSuitSymbol(card.suit)}</div>
                    </div>
                    <div class="card-center">${this.getSuitSymbol(card.suit)}</div>
                    <div class="card-bottom">
                        <div class="card-rank">${card.rank}</div>
                        <div class="card-suit">${this.getSuitSymbol(card.suit)}</div>
                    </div>
                </div>
            `;
        } else {
            cardEl.innerHTML = '<div class="card-back"></div>';
        }

        return cardEl;
    },

    /**
     * Get suit symbol
     */
    getSuitSymbol(suit) {
        const symbols = {
            hearts: '♥',
            diamonds: '♦',
            clubs: '♣',
            spades: '♠'
        };
        return symbols[suit];
    },

    /**
     * Update timer display
     */
    updateTimer() {
        const elapsed = Game.getElapsedTime();
        this.elements.timerEl.textContent = Game.formatTime(elapsed);
    },

    /**
     * Update moves counter
     */
    updateMoves() {
        this.elements.movesEl.textContent = Game.moves;
    },

    /**
     * Update undo button state
     */
    updateUndoButton() {
        this.elements.undoBtn.disabled = Game.history.length === 0;
    },

    /**
     * Show win modal
     */
    showWinModal() {
        const elapsed = Game.getElapsedTime();
        this.elements.finalTime.textContent = Game.formatTime(elapsed);
        this.elements.finalMoves.textContent = Game.moves;
        this.elements.winModal.classList.add('active');

        // Confetti effect (simple version with CSS)
        this.triggerCelebration();
    },

    /**
     * Trigger celebration animation
     */
    triggerCelebration() {
        // Add celebration class to body for potential animations
        document.body.classList.add('celebrating');

        setTimeout(() => {
            document.body.classList.remove('celebrating');
        }, 3000);
    },

    /**
     * Animate card movement
     */
    animateCardMove(cardEl, fromEl, toEl, callback) {
        // Get positions
        const fromRect = fromEl.getBoundingClientRect();
        const toRect = toEl.getBoundingClientRect();

        const deltaX = toRect.left - fromRect.left;
        const deltaY = toRect.top - fromRect.top;

        // Apply transform
        cardEl.style.transition = 'transform 0.3s ease';
        cardEl.style.transform = `translate(${deltaX}px, ${deltaY}px)`;

        // Reset after animation
        setTimeout(() => {
            cardEl.style.transition = '';
            cardEl.style.transform = '';
            if (callback) callback();
        }, 300);
    },

    /**
     * Show hint highlight
     */
    showHint() {
        const hint = Game.getHint();

        if (!hint) {
            alert('No obvious moves available. Try different combinations!');
            return;
        }

        // Find and highlight the suggested card
        const cardEl = document.querySelector(`[data-id="${hint.card.id}"]`);

        if (cardEl) {
            cardEl.style.boxShadow = '0 0 20px var(--ucla-gold)';
            cardEl.style.transform = 'translateY(-8px)';

            setTimeout(() => {
                cardEl.style.boxShadow = '';
                cardEl.style.transform = '';
            }, 1500);
        }
    }
};

// Initialize UI when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    UI.init();
});
