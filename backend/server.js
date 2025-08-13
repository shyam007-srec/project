require('dotenv').config();
const express = require('express');
const { OpenAI } = require('openai');

const app = express();
const openai = new OpenAI(process.env.OPENAI_API_KEY);

app.use(express.json());
app.use(express.static('../frontend'));

app.post('/api/chat', async (req, res) => {
    try {
        const { messages } = req.body;
        
        const stream = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages,
            stream: true
        });
        
        res.setHeader('Content-Type', 'text/event-stream');
        for await (const chunk of stream) {
            res.write(`data: ${JSON.stringify(chunk)}\n\n`);
        }
        res.end();
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));