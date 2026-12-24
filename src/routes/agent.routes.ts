import { Router } from "express";
import { askAgentSchema, type AskAgentInput } from "../schemas/agent.schema.js";
import { validateBody } from "../middleware/validate.middleware.js";


export const agentRouter = Router()

agentRouter.post("/ask", validateBody(askAgentSchema), (req, res) => {
    const {question, conversationId} = req.body as AskAgentInput

    res.status(200).json({
        question, 
        conversationId,
        answer: "Claude integration coming soon"
    })
})