const axios = require('axios');
const cors = require('cors');
const express = require('express');

const app = express();

app.use(cors());
app.use(express.json());

const SERVERS = ['http://localhost:3001', 'http://localhost:3002'];
let currentServerIndex = 0;

app.post('/api/chat', async(req, res)=>{

  let attempts = 0;
  let success = false;

  while(attempts < SERVERS.length && !success){

    const targetServer = SERVERS[currentServerIndex];
    currentServerIndex = (currentServerIndex + 1) % SERVERS.length;

    console.log(`Attempts ${attempts + 1}: Trying ${targetServer}...` );

    try {
      
      const response = await axios({

        method: 'post',
        url: `${targetServer}/chat`,
        data: req.body,
        responseType: 'stream'


      })

      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      response.data.pipe(res);
      success = true;


    } catch (error) {

      console.error(`Failed to connect to ${targetServer}: ${error.message}`);
      attempts++;
      
    }


  }

  if(!success){

    res.status(503).send('All backend instances are down.');

  }

});

app.listen(8080, () => {
  console.log('Load Balancer running on port 8080');
});
