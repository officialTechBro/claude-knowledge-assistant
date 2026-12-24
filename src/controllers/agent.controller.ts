import type { RequestHandler } from "express";
import type { AskAgentInput } from "../schemas/agent.schema.js";
import { askAgent } from "../services/agent.service.js";

export const askAgentController: RequestHandler = async ( req, res) => {
  const input = req.body as AskAgentInput;

  const result = await askAgent(input);

  res.status(200).json(result);
};