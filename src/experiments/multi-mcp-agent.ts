import { query, tool, createSdkMcpServer } from "@anthropic-ai/claude-agent-sdk";
import {z} from "zod"
import { env } from "../config/env.js";

type Order = {
  orderId: string;
  product: string;
  status: "pending" | "shipped" | "delivered";
};

type Product = {
    productId: string
    name: string
    stock: number
}

const orders: Order[] = [
  {
    orderId: "ORD-1001",
    product: "Mechanical Keyboard",
    status: "shipped"
  },
  {
    orderId: "ORD-1002",
    product: "Wireless Mouse",
    status: "delivered"
  },
  {
    orderId: "ORD-1003",
    product: "USB-C Hub",
    status: "pending"
  }
];

const products: Product[] = [
  {
    productId: "PROD-001",
    name: "Mechanical Keyboard",
    stock: 15
  },
  {
    productId: "PROD-002",
    name: "Wireless Mouse",
    stock: 0
  },
  {
    productId: "PROD-003",
    name: "USB-C Hub",
    stock: 8
  }
];

function lookupOrder(orderId: string): Order | undefined {
    return orders.find(order => order.orderId === orderId)
}

function getProductStock(productId: string): Product | undefined {
    return products.find(product => product.productId === productId)
}


const lookupOrderTool = tool(
    "lookup_order",
    "Retrieve the product and delivery status of an order using its order ID. Use this tool when a user asks about an existing order.",
    {orderId: z.string().regex(/^ORD-\d{4}$/).describe("Order identifier, e.g ORD-1001")},
    async (args) => {
        console.log("[Tool executed] lookup_order")
        const order = lookupOrder(args.orderId)
        if (!order) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({error: "Order not found"})
                }],
                isError: true
            }
        }

        return {
            content: [{
                type: "text",
                text: JSON.stringify(order)
            }]
        }
    }
)

const getProductStockTool = tool(
    "get_product_stock",
    "Retrieve the current inventory quantity and availability of a product using its product ID. Use this tool when a user asks about product stock or availability.",
    {productId: z.string()
        .regex(/^PROD-\d{3}$/, "Invalid product ID")
        .describe("Product identifier, e.g. PROD-001")
    },
    async (args) => {
        console.log("[Tool executed] get_product_stock")
        const product = getProductStock(args.productId)

        if (!product) {
            return {
                content: [{
                    type: "text",
                    text: JSON.stringify({ error: "Product not found"})
                }],
                isError: true
            }
        }


        return {
            content: [{
                type: "text",
                text: JSON.stringify(product)
            }]
        }
    }
)


const orderServer = createSdkMcpServer({
    name: "orders",
    version: "1.0.0",
    tools: [lookupOrderTool]
})

const inventoryServer = createSdkMcpServer({
    name: "inventory",
    version: "1.0.0",
    tools: [getProductStockTool]
})



const SYSTEM_PROMPT = `
You are an order and inventory support assistant.

Your responsibilities:
- Help users check their order status.
- Help users check product stock and availability.
- Select the appropriate tool for each request.
- Base order and inventory information on actual tool results.

Rules:
- Never invent order or product information.
- Ask for the order ID when required for an order lookup.
- Ask for the product ID when required for a stock lookup.
- Clearly explain when an order or product is not found.
- Explain that a product is out of stock when its stock is zero.
- Do not claim to have completed an operation that failed.
- Do not disclose internal runtime information.
- Keep responses concise.
`;

async function main(): Promise<void> {
    const agent = query({
        // prompt: "what is the status of order ORD:1001?",
        // prompt: "Is PROD-002 available?",
        // prompt: `
        //     What is the status of order ORD-1001,
        //     and how many units of product PROD-003
        //     are currently available?`,
        prompt: `
            What is the status of order ORD-1001,
            and how many units of PROD-003 are available?
        `,
        options: {
            systemPrompt: SYSTEM_PROMPT,
            model: env.CLAUDE_MODEL,
            maxTurns: 5,
            maxBudgetUsd: env.CLAUDE_MAX_BUDGET_USD,
            tools: [],
            settingSources: [],
            persistSession: false,

            mcpServers: {
                orders: orderServer,
                inventory: inventoryServer
            },
            allowedTools: [
                "mcp__orders__lookup_order",
                "mcp__inventory__get_product_stock"
            ]
        }
    })

    let resultReceived = false;

    for await (const message of agent) {

        if ( message.type === "system" && message.subtype === "init") {
            console.log("\n--- MCP Initialization ---");
            console.table(message.mcp_servers);
            console.log("Available tools:", message.tools);
        }


        if (message.type === "assistant") {
            for (const block of message.message.content) {
                if (block.type === "tool_use") {
                    console.log("Tool requested:", block.name);
                    console.log("Arguments:", block.input);
                }
            }
        }

        if (message.type === "result") {
            resultReceived = true;

            if (message.subtype === "success" && !message.is_error) {
                console.log("\n--- Agent Result ---");

                console.log({
                    answer: message.result,
                    durationMs: message.duration_ms,
                    turns: message.num_turns,
                    inputTokens: message.usage.input_tokens,
                    outputTokens: message.usage.output_tokens,
                    totalCostUsd: message.total_cost_usd
                });
            } else {
                throw new Error(
                    `Agent execution failed: ${message.subtype}`
                );
            }
        }
    }

    if (!resultReceived) {
        throw new Error("Agent completed without a result");
    }
}

main().catch((error: unknown) => {
    console.error("Agent execution failed", error)
    process.exitCode = 1
})