class MarbleGame {
    constructor() {
        this.board = [];
        this.boardSize = 6;
        this.colors = ['red', 'blue', 'green'];
        this.score = 0;
        this.timeLeft = 30;
        this.gameRunning = false;
        this.selectedMarble = null;
        this.timer = null;
        
        this.initializeElements();
        this.setupEventListeners();
        this.initializeBoard();
    }
    
    initializeElements() {
        this.gameBoard = document.getElementById('game-board');
        this.scoreDisplay = document.getElementById('score');
        this.timerDisplay = document.getElementById('timer');
        this.gameOverScreen = document.getElementById('game-over');
        this.finalScoreDisplay = document.getElementById('final-score');
        this.startBtn = document.getElementById('start-game');
        this.playAgainBtn = document.getElementById('play-again');
        this.shuffleBtn = document.getElementById('shuffle-board');
        this.viewHighscoresBtn = document.getElementById('view-highscores');
        this.highscoresModal = document.getElementById('highscores-modal');
        this.closeHighscoresBtn = document.getElementById('close-highscores');
        this.highscoresList = document.getElementById('highscores-list');
        this.playerNameInput = document.getElementById('player-name');
        this.submitScoreBtn = document.getElementById('submit-score');
        this.highscoreForm = document.getElementById('highscore-form');
        this.scoreSubmitted = document.getElementById('score-submitted');
        this.rankMessage = document.getElementById('rank-message');
    }
    
    setupEventListeners() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.playAgainBtn.addEventListener('click', () => this.restartGame());
        this.shuffleBtn.addEventListener('click', () => this.shuffleBoard());
        this.viewHighscoresBtn.addEventListener('click', () => this.showHighscores());
        this.closeHighscoresBtn.addEventListener('click', () => this.hideHighscores());
        this.submitScoreBtn.addEventListener('click', () => this.submitHighscore());
        this.playerNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.submitHighscore();
        });
        
        // Close modal when clicking outside
        this.highscoresModal.addEventListener('click', (e) => {
            if (e.target === this.highscoresModal) this.hideHighscores();
        });
    }
    
    initializeBoard() {
        this.board = [];
        for (let row = 0; row < this.boardSize; row++) {
            this.board[row] = [];
            for (let col = 0; col < this.boardSize; col++) {
                this.board[row][col] = this.getRandomColor();
            }
        }
        this.removeInitialMatches();
        this.renderBoard();
    }
    
    getRandomColor() {
        return this.colors[Math.floor(Math.random() * this.colors.length)];
    }
    
    removeInitialMatches() {
        let hasMatches = true;
        while (hasMatches) {
            hasMatches = false;
            for (let row = 0; row < this.boardSize; row++) {
                for (let col = 0; col < this.boardSize; col++) {
                    if (this.hasMatchAt(row, col)) {
                        this.board[row][col] = this.getRandomColor();
                        hasMatches = true;
                    }
                }
            }
        }
    }
    
    hasMatchAt(row, col) {
        const color = this.board[row][col];
        
        // Check horizontal match
        if (col >= 2) {
            if (this.board[row][col-1] === color && this.board[row][col-2] === color) {
                return true;
            }
        }
        
        // Check vertical match
        if (row >= 2) {
            if (this.board[row-1][col] === color && this.board[row-2][col] === color) {
                return true;
            }
        }
        
        return false;
    }
    
    renderBoard() {
        this.gameBoard.innerHTML = '';
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const marble = document.createElement('div');
                marble.className = `marble ${this.board[row][col]}`;
                marble.dataset.row = row;
                marble.dataset.col = col;
                marble.addEventListener('click', (e) => this.handleMarbleClick(e));
                this.gameBoard.appendChild(marble);
            }
        }
    }
    
    handleMarbleClick(event) {
        if (!this.gameRunning) return;
        
        const clickedMarble = event.target;
        const row = parseInt(clickedMarble.dataset.row);
        const col = parseInt(clickedMarble.dataset.col);
        
        if (!this.selectedMarble) {
            // First marble selection
            this.selectedMarble = { row, col, element: clickedMarble };
            clickedMarble.classList.add('selected');
        } else {
            // Second marble selection - attempt swap
            const selected = this.selectedMarble;
            
            if (selected.row === row && selected.col === col) {
                // Clicking same marble - deselect
                this.deselectMarble();
            } else if (this.areAdjacent(selected.row, selected.col, row, col)) {
                // Try to swap adjacent marbles
                this.attemptSwap(selected.row, selected.col, row, col);
            } else {
                // Select new marble
                this.deselectMarble();
                this.selectedMarble = { row, col, element: clickedMarble };
                clickedMarble.classList.add('selected');
            }
        }
    }
    
    deselectMarble() {
        if (this.selectedMarble) {
            this.selectedMarble.element.classList.remove('selected');
            this.selectedMarble = null;
        }
    }
    
    areAdjacent(row1, col1, row2, col2) {
        const rowDiff = Math.abs(row1 - row2);
        const colDiff = Math.abs(col1 - col2);
        return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
    }
    
    async attemptSwap(row1, col1, row2, col2) {
        // Temporarily swap
        const temp = this.board[row1][col1];
        this.board[row1][col1] = this.board[row2][col2];
        this.board[row2][col2] = temp;
        
        // Render the swap immediately
        this.renderBoard();
        
        // Check if swap creates matches
        const matches = this.findAllMatches();
        
        if (matches.length > 0) {
            // Valid swap
            this.deselectMarble();
            this.processMatches();
        } else {
            // Invalid swap - animate and revert
            await this.animateInvalidSwap(row1, col1, row2, col2);
            
            // Revert the swap
            this.board[row2][col2] = this.board[row1][col1];
            this.board[row1][col1] = temp;
            
            // Penalize and update display
            this.score = Math.max(0, this.score - 5);
            this.updateScore();
            this.deselectMarble();
            this.renderBoard();
        }
    }
    
    async animateInvalidSwap(row1, col1, row2, col2) {
        const marbleElements = this.gameBoard.children;
        const index1 = row1 * this.boardSize + col1;
        const index2 = row2 * this.boardSize + col2;
        const marble1 = marbleElements[index1];
        const marble2 = marbleElements[index2];
        
        // Add invalid animation class
        marble1.classList.add('invalid-swap');
        marble2.classList.add('invalid-swap');
        
        // Wait for animation to complete
        await this.delay(600);
        
        // Remove animation class
        marble1.classList.remove('invalid-swap');
        marble2.classList.remove('invalid-swap');
    }
    
    findAllMatches() {
        const matches = new Set();
        
        // Check horizontal matches
        for (let row = 0; row < this.boardSize; row++) {
            let count = 1;
            let currentColor = this.board[row][0];
            
            for (let col = 1; col < this.boardSize; col++) {
                if (this.board[row][col] === currentColor) {
                    count++;
                } else {
                    if (count >= 3) {
                        for (let i = col - count; i < col; i++) {
                            matches.add(`${row},${i}`);
                        }
                    }
                    count = 1;
                    currentColor = this.board[row][col];
                }
            }
            
            if (count >= 3) {
                for (let i = this.boardSize - count; i < this.boardSize; i++) {
                    matches.add(`${row},${i}`);
                }
            }
        }
        
        // Check vertical matches
        for (let col = 0; col < this.boardSize; col++) {
            let count = 1;
            let currentColor = this.board[0][col];
            
            for (let row = 1; row < this.boardSize; row++) {
                if (this.board[row][col] === currentColor) {
                    count++;
                } else {
                    if (count >= 3) {
                        for (let i = row - count; i < row; i++) {
                            matches.add(`${i},${col}`);
                        }
                    }
                    count = 1;
                    currentColor = this.board[row][col];
                }
            }
            
            if (count >= 3) {
                for (let i = this.boardSize - count; i < this.boardSize; i++) {
                    matches.add(`${i},${col}`);
                }
            }
        }
        
        return Array.from(matches).map(pos => {
            const [row, col] = pos.split(',').map(Number);
            return { row, col };
        });
    }
    
    async processMatches() {
        let matches = this.findAllMatches();
        
        while (matches.length > 0) {
            // Animate popping
            await this.animatePopping(matches);
            
            // Add to score
            this.score += matches.length;
            this.updateScore();
            
            // Remove matched marbles
            matches.forEach(({ row, col }) => {
                this.board[row][col] = null;
            });
            
            // Drop marbles down
            this.dropMarbles();
            
            // Fill empty spaces
            this.fillEmptySpaces();
            
            // Render and check for new matches
            this.renderBoard();
            await this.delay(300);
            
            matches = this.findAllMatches();
        }
    }
    
    async animatePopping(matches) {
        const marbleElements = this.gameBoard.children;
        
        matches.forEach(({ row, col }) => {
            const index = row * this.boardSize + col;
            const marble = marbleElements[index];
            if (marble) {
                marble.classList.add('popping');
            }
        });
        
        await this.delay(300);
    }
    
    dropMarbles() {
        for (let col = 0; col < this.boardSize; col++) {
            let writeIndex = this.boardSize - 1;
            
            for (let row = this.boardSize - 1; row >= 0; row--) {
                if (this.board[row][col] !== null) {
                    this.board[writeIndex][col] = this.board[row][col];
                    if (writeIndex !== row) {
                        this.board[row][col] = null;
                    }
                    writeIndex--;
                }
            }
        }
    }
    
    fillEmptySpaces() {
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] === null) {
                    this.board[row][col] = this.getRandomColor();
                }
            }
        }
    }
    
    startGame() {
        this.gameRunning = true;
        this.score = 0;
        this.timeLeft = 30;
        this.updateScore();
        this.updateTimer();
        this.startBtn.style.display = 'none';
        this.shuffleBtn.style.display = 'inline-block';
        
        this.timer = setInterval(() => {
            this.timeLeft--;
            this.updateTimer();
            
            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);
    }
    
    endGame() {
        this.gameRunning = false;
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        
        this.deselectMarble();
        this.finalScoreDisplay.textContent = this.score;
        this.gameOverScreen.classList.remove('hidden');
        this.shuffleBtn.style.display = 'none';
    }
    
    shuffleBoard() {
        if (!this.gameRunning) return;
        
        this.deselectMarble();
        this.initializeBoard();
    }
    
    updateScore() {
        this.scoreDisplay.textContent = this.score;
    }
    
    updateTimer() {
        this.timerDisplay.textContent = this.timeLeft;
        
        if (this.timeLeft <= 10) {
            this.timerDisplay.parentElement.style.background = '#ffebee';
            this.timerDisplay.parentElement.style.borderColor = '#f44336';
        }
    }
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    async showHighscores() {
        this.highscoresModal.classList.remove('hidden');
        this.highscoresList.innerHTML = '<div class="loading">Loading scores...</div>';
        
        try {
            const response = await fetch('/api/highscores');
            const scores = await response.json();
            this.renderHighscores(scores);
        } catch (error) {
            console.error('Error fetching highscores:', error);
            this.highscoresList.innerHTML = '<div class="no-scores">Unable to load scores. Make sure the server is running.</div>';
        }
    }
    
    hideHighscores() {
        this.highscoresModal.classList.add('hidden');
    }
    
    renderHighscores(scores) {
        if (scores.length === 0) {
            this.highscoresList.innerHTML = '<div class="no-scores">No high scores yet. Be the first!</div>';
            return;
        }
        
        let html = '';
        scores.forEach((score, index) => {
            const rank = index + 1;
            let entryClass = 'score-entry';
            
            if (rank === 1) entryClass += ' rank-1';
            else if (rank <= 3) entryClass += ' top-three';
            
            html += `
                <div class="${entryClass}">
                    <div class="score-rank">#${rank}</div>
                    <div class="score-name">${this.escapeHtml(score.playerName)}</div>
                    <div class="score-points">${score.score} pts</div>
                </div>
            `;
        });
        
        this.highscoresList.innerHTML = html;
    }
    
    async submitHighscore() {
        const playerName = this.playerNameInput.value.trim();
        
        if (!playerName) {
            alert('Please enter your name!');
            return;
        }
        
        if (playerName.length > 20) {
            alert('Name must be 20 characters or less!');
            return;
        }
        
        try {
            this.submitScoreBtn.disabled = true;
            this.submitScoreBtn.textContent = 'Submitting...';
            
            const response = await fetch('/api/highscores', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    playerName: playerName,
                    score: this.score
                })
            });
            
            const result = await response.json();
            
            if (response.ok) {
                this.highscoreForm.classList.add('hidden');
                this.scoreSubmitted.classList.remove('hidden');
                
                let message = `Score submitted! You ranked #${result.rank}`;
                if (result.isTopTen) {
                    message += ' - You made it to the top 10! 🎉';
                }
                
                this.rankMessage.textContent = message;
            } else {
                throw new Error(result.error || 'Failed to submit score');
            }
            
        } catch (error) {
            console.error('Error submitting score:', error);
            alert('Failed to submit score. Make sure the server is running.');
        } finally {
            this.submitScoreBtn.disabled = false;
            this.submitScoreBtn.textContent = 'Submit Score';
        }
    }
    
    restartGame() {
        this.gameOverScreen.classList.add('hidden');
        this.highscoreForm.classList.remove('hidden');
        this.scoreSubmitted.classList.add('hidden');
        this.playerNameInput.value = '';
        this.initializeBoard();
        this.startBtn.style.display = 'inline-block';
        this.shuffleBtn.style.display = 'none';
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new MarbleGame();
});