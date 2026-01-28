const cors = require('cors');
const express = require('express');
const { resolve } = require('path');
const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const INSTANCE_ID = process.env.INSTANCE_ID || 1;

app.post('/chat', async(req, res)=>{

    const {message} = req.body;

    console.log(`Instance ${INSTANCE_ID} Received message: ${message}`);

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Connection', 'keep-alive');

    const responseText = `This is a streaming response from Instance ${INSTANCE_ID} to your message: "${message}". `;
    const words = responseText.split(' ');

    for(const word of words){

        await new Promise(resolve => setTimeout(resolve, 100));

        res.write(word + ' ');



    }

    res.end();

});

app.listen(PORT, () => {
  console.log(`Instance ${INSTANCE_ID} running on port ${PORT}`);
});

