const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const HIGHSCORES_FILE = path.join(__dirname, 'highscores.json');

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Initialize highscores file if it doesn't exist
async function initializeHighscores() {
    try {
        await fs.access(HIGHSCORES_FILE);
    } catch (error) {
        // File doesn't exist, create it with empty array
        await fs.writeFile(HIGHSCORES_FILE, JSON.stringify([]));
    }
}

// Get top 10 highscores
app.get('/api/highscores', async (req, res) => {
    try {
        const data = await fs.readFile(HIGHSCORES_FILE, 'utf8');
        const highscores = JSON.parse(data);
        
        // Sort by score descending and return top 10
        const topScores = highscores
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);
            
        res.json(topScores);
    } catch (error) {
        console.error('Error reading highscores:', error);
        res.status(500).json({ error: 'Failed to read highscores' });
    }
});

// Submit a new highscore
app.post('/api/highscores', async (req, res) => {
    try {
        const { playerName, score } = req.body;
        
        // Validation
        if (!playerName || typeof score !== 'number') {
            return res.status(400).json({ error: 'Player name and score are required' });
        }
        
        if (playerName.length > 20 || playerName.length < 1) {
            return res.status(400).json({ error: 'Player name must be 1-20 characters' });
        }
        
        if (score < 0) {
            return res.status(400).json({ error: 'Score must be non-negative' });
        }
        
        // Read existing scores
        const data = await fs.readFile(HIGHSCORES_FILE, 'utf8');
        const highscores = JSON.parse(data);
        
        // Add new score with timestamp
        const newScore = {
            playerName: playerName.trim(),
            score: score,
            timestamp: new Date().toISOString()
        };
        
        highscores.push(newScore);
        
        // Keep only top 100 scores to prevent file from growing too large
        const sortedScores = highscores
            .sort((a, b) => b.score - a.score)
            .slice(0, 100);
        
        // Write back to file
        await fs.writeFile(HIGHSCORES_FILE, JSON.stringify(sortedScores, null, 2));
        
        // Return the rank of the submitted score
        const rank = sortedScores.findIndex(s => 
            s.playerName === newScore.playerName && 
            s.score === newScore.score && 
            s.timestamp === newScore.timestamp
        ) + 1;
        
        res.json({ 
            message: 'Score submitted successfully', 
            rank: rank,
            isTopTen: rank <= 10
        });
        
    } catch (error) {
        console.error('Error saving highscore:', error);
        res.status(500).json({ error: 'Failed to save highscore' });
    }
});

// Start server
async function startServer() {
    await initializeHighscores();
    app.listen(PORT, () => {
        console.log(`Marble Game server running on http://localhost:${PORT}`);
    });
}

startServer().catch(console.error);