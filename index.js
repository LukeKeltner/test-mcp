import express from "express";
import cors from "cors";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

const app = express();
app.use(cors());
app.use(express.json());

async function handleMcp(req, res) {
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

  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
}

app.get("/sse", handleMcp);
app.post("/sse", handleMcp);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`MCP server running on port ${PORT}`));
