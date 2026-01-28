# Streaming Chat with Load Balancer

Built following our pair programming discussion at Epiminds.

## Architecture

### System Flow
User → Frontend → Load Balancer → Backend Instance → AI (simulated) → Stream back

### Components

**Frontend (React)**
- Chat UI with streaming message display
- Uses Fetch API ReadableStream for chunk-by-chunk rendering
- Immutable React state updates for real-time UI

**Load Balancer (Express)**
- Round-robin routing across 3 backend instances
- Automatic fallback if instance fails
- Streams responses without buffering (uses `pipe()`)

**Backend Instances (Express)**
- Simulates AI response with word-by-word streaming
- Configurable via PORT and INSTANCE_ID environment variables
- Proper streaming headers (Transfer-Encoding: chunked)

## Design Decisions

### Why Round-Robin?
- Simple and effective for identical instances
- Fair distribution without tracking request counts
- Easy to reason about and debug
- Would switch to least-connections if instances had different performance

### Why Streaming?
- Better UX - user sees progress immediately
- Perceived performance improvement even if total time is same
- Standard pattern for LLM responses (ChatGPT, Claude, etc.)

### Error Handling
- Load balancer retries next instance if connection fails
- Frontend shows error if all instances down
- Mid-stream failures show "Connection lost" (acceptable for MVP)

## Running Locally

### Terminal 1 - Backend Instance 1
```bash
cd backend-instance
npm install
PORT=3001 INSTANCE_ID=1 node instance.js
```

### Terminal 2 - Backend Instance 2
```bash
cd backend-instance
PORT=3002 INSTANCE_ID=2 node instance.js
```

### Terminal 3 - Load Balancer
```bash
cd load-balancer
npm install
node server.js
```

### Terminal 4 - Frontend
```bash
cd frontend
npm install
npm start
```

Open http://localhost:3000 and test!

## What I Would Improve

**For Production:**
- Replace custom load balancer with AWS ALB or Nginx
- Add health checks so we don't route to unhealthy instances
- Implement proper timeout handling
- Add monitoring/logging (track which instance handles each request)
- Rate limiting at load balancer level
- Actual AI API integration (Claude, GPT, etc.)

**For Scale:**
- Auto-scaling based on traffic
- Connection pooling to AI API
- Caching for common queries
- Multi-region deployment

## Technical Notes

- Frontend uses `response.body.getReader()` for streaming (Axios doesn't support this well in browser)
- Backend uses Axios with `responseType: 'stream'` for easy piping
- React state requires immutable updates - create new array/object on each chunk
- Load balancer doesn't buffer - streams through to maintain real-time experience

---

Built in response to our 2025-01-28 pair programming session. The environment issues prevented us from building this live, but I wanted to demonstrate the architecture we discussed.