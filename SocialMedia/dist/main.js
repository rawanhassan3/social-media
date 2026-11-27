"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const modules_1 = require("./modules");
const middleware_1 = require("./common/middleware");
const database_1 = require("./database");
const config_service_1 = require("./config/config.service");
const app = (0, express_1.default)();
app.use(express_1.default.json());
(0, database_1.dbConnect)().then(() => {
    app.listen(config_service_1.port, () => {
        console.log(`server connected on port ${config_service_1.port}`);
    });
});
app.use("/auth", modules_1.authRouter);
app.use("/user", modules_1.userRouter);
app.use("/post", modules_1.postRouter);
app.use("/comment", modules_1.commentRouter);
app.get("/", async (req, res, next) => {
    return res.status(200).json({
        message: "server is healthy"
    });
});
app.use("{*dummy}", (req, res) => {
    return res.status(404).json({ message: `route ${req.method} ${req.originalUrl} not found` });
});
app.use(middleware_1.globalErrorHandler);
