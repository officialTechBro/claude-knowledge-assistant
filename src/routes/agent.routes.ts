import { Router } from "express";
import { askAgentSchema} from "../schemas/agent.schema.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { askAgentController } from "../controllers/agent.controller.js";


export const agentRouter = Router()

agentRouter.post(
    "/ask", 
    validateBody(askAgentSchema), 
    askAgentController
)