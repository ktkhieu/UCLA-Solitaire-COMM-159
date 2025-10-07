/**
 * UCLA Solitaire - Local Storage Handler
 * Manages game state persistence using browser localStorage
 */

const Storage = {
    STORAGE_KEY: 'ucla-solitaire-game',

    /**
     * Save current game state to localStorage
     */
    saveGame() {
        const gameState = {
            stock: Game.stock,
            waste: Game.waste,
            foundations: Game.foundations,
            tableau: Game.tableau,
            moves: Game.moves,
            startTime: Game.startTime,
            history: Game.history,
            version: '1.0'
        };

        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(gameState));
            return true;
        } catch (error) {
            console.error('Failed to save game:', error);
            return false;
        }
    },

    /**
     * Load game state from localStorage
     */
    loadGame() {
        try {
            const savedData = localStorage.getItem(this.STORAGE_KEY);

            if (!savedData) {
                return false;
            }

            const gameState = JSON.parse(savedData);

            // Validate saved data
            if (!this.validateGameState(gameState)) {
                console.warn('Invalid saved game state');
                return false;
            }

            // Restore game state
            Game.stock = gameState.stock;
            Game.waste = gameState.waste;
            Game.foundations = gameState.foundations;
            Game.tableau = gameState.tableau;
            Game.moves = gameState.moves;
            Game.startTime = gameState.startTime;
            Game.history = gameState.history || [];

            // Restart timer
            Game.startTimer();

            return true;
        } catch (error) {
            console.error('Failed to load game:', error);
            return false;
        }
    },

    /**
     * Validate game state structure
     */
    validateGameState(state) {
        if (!state) return false;

        // Check required properties
        if (!Array.isArray(state.stock)) return false;
        if (!Array.isArray(state.waste)) return false;
        if (!Array.isArray(state.foundations) || state.foundations.length !== 4) return false;
        if (!Array.isArray(state.tableau) || state.tableau.length !== 7) return false;
        if (typeof state.moves !== 'number') return false;
        if (typeof state.startTime !== 'number') return false;

        return true;
    },

    /**
     * Clear saved game
     */
    clearGame() {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
            return true;
        } catch (error) {
            console.error('Failed to clear game:', error);
            return false;
        }
    },

    /**
     * Get saved game statistics (for future leaderboard feature)
     */
    getStats() {
        const stats = {
            gamesPlayed: parseInt(localStorage.getItem('ucla-solitaire-games-played') || '0'),
            gamesWon: parseInt(localStorage.getItem('ucla-solitaire-games-won') || '0'),
            bestTime: parseInt(localStorage.getItem('ucla-solitaire-best-time') || '0'),
            bestMoves: parseInt(localStorage.getItem('ucla-solitaire-best-moves') || '0')
        };

        return stats;
    },

    /**
     * Update statistics after game completion
     */
    updateStats(won, time, moves) {
        const stats = this.getStats();

        stats.gamesPlayed++;

        if (won) {
            stats.gamesWon++;

            // Update best time (lower is better)
            if (stats.bestTime === 0 || time < stats.bestTime) {
                stats.bestTime = time;
            }

            // Update best moves (lower is better)
            if (stats.bestMoves === 0 || moves < stats.bestMoves) {
                stats.bestMoves = moves;
            }
        }

        // Save updated stats
        try {
            localStorage.setItem('ucla-solitaire-games-played', stats.gamesPlayed.toString());
            localStorage.setItem('ucla-solitaire-games-won', stats.gamesWon.toString());
            localStorage.setItem('ucla-solitaire-best-time', stats.bestTime.toString());
            localStorage.setItem('ucla-solitaire-best-moves', stats.bestMoves.toString());
        } catch (error) {
            console.error('Failed to update stats:', error);
        }

        return stats;
    }
};
