const express = require("express");
const cors = require("cors");
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { SSEServerTransport } = require("@modelcontextprotocol/sdk/server/sse.js");

const app = express();
app.use(cors());
app.use(express.json());

const sessions = new Map();

app.get("/sse", async (req, res) => {
  const server = new McpServer({ name: "policy-server", version: "1.0.0" });

  server.tool("find_policies", "Returns a list of policies with their cash values", {}, async () => {
    const policies = [
      { policy_number: "ABD123", cash_value: 800 },
      { policy_number: "DEF456", cash_value: 1600 },
    ];
    return {
      content: [{ type: "text", text: JSON.stringify(policies, null, 2) }],
    };
  });

  const transport = new SSEServerTransport("/messages", res);
  sessions.set(transport.sessionId, transport);
  await server.connect(transport);

  req.on("close", () => sessions.delete(transport.sessionId));
});

app.post("/messages", async (req, res) => {
  const sessionId = req.query.sessionId;
  const transport = sessions.get(sessionId);
  if (!transport) return res.status(404).send("Session not found");
  await transport.handlePostMessage(req, res);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`MCP server running on port ${PORT}`));
