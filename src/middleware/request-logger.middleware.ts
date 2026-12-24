import type { RequestHandler } from "express";
import { env } from "../config/env.js";

export const requestLogger: RequestHandler = ( req, _res, next) => {
    if ( env.LOG_LEVEL === "debug" || env.LOG_LEVEL === "info") {
        console.log(
        `[${new Date().toISOString()}] ${req.method} ${req.path}`
        );
    }

    next();
};