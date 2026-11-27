"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
let postSchema = new mongoose_1.default.Schema({
    content: {
        type: String,
        required: true,
        minLength: 1,
        maxLength: 2000,
        trim: true
    },
    createdBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "user",
        required: true
    }
}, {
    timestamps: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
postSchema.virtual("comments", {
    ref: "comment",
    localField: "_id",
    foreignField: "postId"
});
postSchema.index({ createdBy: 1, createdAt: -1 });
exports.default = mongoose_1.default.model("post", postSchema);
