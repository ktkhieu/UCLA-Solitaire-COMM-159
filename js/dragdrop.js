/**
 * UCLA Solitaire - Drag and Drop Interaction Handler
 * Unified mouse and touch event handling for card movements
 */

const DragDrop = {
    // Drag state
    draggedCard: null,
    draggedCards: [],
    sourcePile: null,
    sourceIndex: null,
    offsetX: 0,
    offsetY: 0,
    placeholder: null,
    lastTap: 0,

    /**
     * Initialize drag and drop handlers
     */
    init() {
        document.addEventListener('mousedown', this.handleDragStart.bind(this));
        document.addEventListener('mousemove', this.handleDragMove.bind(this));
        document.addEventListener('mouseup', this.handleDragEnd.bind(this));

        document.addEventListener('touchstart', this.handleDragStart.bind(this), { passive: false });
        document.addEventListener('touchmove', this.handleDragMove.bind(this), { passive: false });
        document.addEventListener('touchend', this.handleDragEnd.bind(this));

        // Double-click/tap to auto-move to foundation
        document.addEventListener('dblclick', this.handleDoubleClick.bind(this));
    },

    /**
     * Handle drag start (mouse/touch)
     */
    handleDragStart(e) {
        const target = e.target.closest('.card');
        if (!target) return;

        // Check for double-tap on mobile
        if (e.type === 'touchstart') {
            const now = Date.now();
            const DOUBLE_TAP_DELAY = 300;

            if (now - this.lastTap < DOUBLE_TAP_DELAY) {
                this.handleDoubleClick({ target });
                this.lastTap = 0;
                return;
            }

            this.lastTap = now;
        }

        const pile = target.dataset.pile;

        // Only draggable from waste and tableau
        if (pile !== 'waste' && pile !== 'tableau') return;

        // Get card data
        const cardId = parseInt(target.dataset.id);
        const suit = target.dataset.suit;
        const rank = target.dataset.rank;

        let card;

        if (pile === 'waste') {
            // Only top card of waste is draggable
            if (Game.waste.length === 0) return;
            card = Game.waste[Game.waste.length - 1];

            if (card.id !== cardId) return;

            this.sourcePile = 'waste';
            this.sourceIndex = null;
            this.draggedCards = [card];
        } else if (pile === 'tableau') {
            const tableauIndex = parseInt(target.dataset.tableauIndex);
            const cardIndex = parseInt(target.dataset.cardIndex);
            const tableau = Game.tableau[tableauIndex];

            card = tableau[cardIndex];

            // Can only drag face-up cards
            if (!card.faceUp) return;

            this.sourcePile = 'tableau';
            this.sourceIndex = tableauIndex;

            // Collect all cards from clicked card to bottom
            this.draggedCards = tableau.slice(cardIndex);
        }

        // Prevent default to avoid text selection
        e.preventDefault();

        // Get mouse/touch position
        const clientX = e.clientX || e.touches[0].clientX;
        const clientY = e.clientY || e.touches[0].clientY;

        // Calculate offset
        const rect = target.getBoundingClientRect();
        this.offsetX = clientX - rect.left;
        this.offsetY = clientY - rect.top;

        // Create dragging elements
        this.createDragElements(target, clientX, clientY);

        // Add dragging class
        this.draggedCard.classList.add('dragging');
    },

    /**
     * Create dragging ghost elements
     */
    createDragElements(originalCard, clientX, clientY) {
        // Create primary drag element
        this.draggedCard = originalCard.cloneNode(true);
        this.draggedCard.style.position = 'fixed';
        this.draggedCard.style.pointerEvents = 'none';
        this.draggedCard.style.zIndex = 10000;
        this.draggedCard.style.left = `${clientX - this.offsetX}px`;
        this.draggedCard.style.top = `${clientY - this.offsetY}px`;

        document.body.appendChild(this.draggedCard);

        // Hide original card
        originalCard.style.opacity = '0.3';
    },

    /**
     * Handle drag move
     */
    handleDragMove(e) {
        if (!this.draggedCard) return;

        e.preventDefault();

        const clientX = e.clientX || e.touches[0].clientX;
        const clientY = e.clientY || e.touches[0].clientY;

        // Move dragged card
        this.draggedCard.style.left = `${clientX - this.offsetX}px`;
        this.draggedCard.style.top = `${clientY - this.offsetY}px`;

        // Highlight valid drop targets
        const elementBelow = document.elementFromPoint(clientX, clientY);
        const dropTarget = elementBelow?.closest('.pile');

        // Remove previous highlights
        document.querySelectorAll('.drag-over').forEach(el => {
            el.classList.remove('drag-over');
        });

        // Add highlight to valid target
        if (dropTarget && this.isValidDropTarget(dropTarget)) {
            dropTarget.classList.add('drag-over');
        }
    },

    /**
     * Handle drag end
     */
    handleDragEnd(e) {
        if (!this.draggedCard) return;

        const clientX = e.clientX || e.changedTouches?.[0].clientX;
        const clientY = e.clientY || e.changedTouches?.[0].clientY;

        const elementBelow = document.elementFromPoint(clientX, clientY);
        const dropTarget = elementBelow?.closest('.pile');

        // Restore original card opacity
        const originalCard = document.querySelector(`[data-id="${this.draggedCards[0].id}"]`);
        if (originalCard) {
            originalCard.style.opacity = '1';
        }

        // Remove dragged element
        this.draggedCard.remove();
        this.draggedCard = null;

        // Remove highlights
        document.querySelectorAll('.drag-over').forEach(el => {
            el.classList.remove('drag-over');
        });

        // Process drop
        if (dropTarget && this.isValidDropTarget(dropTarget)) {
            this.performDrop(dropTarget);
        }

        // Clear drag state
        this.draggedCards = [];
        this.sourcePile = null;
        this.sourceIndex = null;
    },

    /**
     * Check if drop target is valid
     */
    isValidDropTarget(dropTarget) {
        const piletype = dropTarget.dataset.pile;

        if (piletype === 'foundation') {
            // Only single cards can move to foundation
            if (this.draggedCards.length !== 1) return false;

            const foundationIndex = parseInt(dropTarget.dataset.index);
            return Game.canMoveToFoundation(this.draggedCards[0], foundationIndex);
        } else if (piletype === 'tableau') {
            const tableauIndex = parseInt(dropTarget.dataset.index);

            // Can't drop on same pile if from tableau
            if (this.sourcePile === 'tableau' && this.sourceIndex === tableauIndex) {
                return false;
            }

            return Game.canMoveToTableau(this.draggedCards, tableauIndex);
        }

        return false;
    },

    /**
     * Perform the drop action
     */
    performDrop(dropTarget) {
        const piletype = dropTarget.dataset.pile;

        if (piletype === 'foundation') {
            const foundationIndex = parseInt(dropTarget.dataset.index);
            Game.moveToFoundation(this.sourcePile, this.sourceIndex, foundationIndex);
        } else if (piletype === 'tableau') {
            const tableauIndex = parseInt(dropTarget.dataset.index);
            Game.moveToTableau(this.sourcePile, this.sourceIndex, this.draggedCards, tableauIndex);
        }

        UI.render();
        UI.updateUndoButton();
    },

    /**
     * Handle double-click for auto-move to foundation
     */
    handleDoubleClick(e) {
        const target = e.target.closest('.card');
        if (!target) return;

        const pile = target.dataset.pile;
        const cardId = parseInt(target.dataset.id);

        let card, fromPile, fromIndex;

        if (pile === 'waste') {
            if (Game.waste.length === 0) return;
            card = Game.waste[Game.waste.length - 1];
            if (card.id !== cardId) return;

            fromPile = 'waste';
            fromIndex = null;
        } else if (pile === 'tableau') {
            const tableauIndex = parseInt(target.dataset.tableauIndex);
            const tableau = Game.tableau[tableauIndex];

            if (tableau.length === 0) return;

            // Only top card of tableau
            const topCard = tableau[tableau.length - 1];
            if (topCard.id !== cardId || !topCard.faceUp) return;

            card = topCard;
            fromPile = 'tableau';
            fromIndex = tableauIndex;
        } else if (pile === 'foundation') {
            // Double-click foundation card to move back to tableau (optional feature)
            const foundationIndex = parseInt(target.dataset.index);
            const foundation = Game.foundations[foundationIndex];

            if (foundation.length === 0) return;

            card = foundation[foundation.length - 1];

            // Try to move to any valid tableau
            for (let i = 0; i < 7; i++) {
                if (Game.canMoveToTableau([card], i)) {
                    Game.moveToTableau('foundation', foundationIndex, [card], i);
                    UI.render();
                    UI.updateUndoButton();
                    return;
                }
            }

            return;
        } else {
            return;
        }

        // Try auto-move to foundation
        if (Game.autoMoveToFoundation(card, fromPile, fromIndex)) {
            UI.updateUndoButton();
        }
    }
};

// Initialize when UI is ready
document.addEventListener('DOMContentLoaded', () => {
    DragDrop.init();
});
