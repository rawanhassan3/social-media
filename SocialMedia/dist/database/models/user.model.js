"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const enums = __importStar(require("../../common/enum"));
let userSchema = new mongoose_1.default.Schema({
    firstName: {
        type: String,
        required: true,
        minLength: 2,
        maxLength: 30,
        trim: true
    },
    lastName: {
        type: String,
        required: true,
        minLength: 2,
        maxLength: 30,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: function () {
            return this.provider == enums.providerEnum.system;
        },
        minLength: 6
    },
    DOB: Date,
    gender: {
        type: Number,
        enum: enums.genderEnum,
        default: enums.genderEnum.male
    },
    image: String,
    bio: {
        type: String,
        maxLength: 200,
        trim: true
    },
    deletedAt: Date,
    confirmEmail: Boolean,
    phone: String,
    provider: {
        type: Number,
        enum: enums.providerEnum,
        default: enums.providerEnum.system
    },
    role: {
        type: Number,
        enum: enums.roleEnum,
        default: enums.roleEnum.user
    },
    changedAt: Number,
    isPrivate: {
        type: Boolean,
        default: false
    },
    followers: [{ type: mongoose_1.default.Schema.Types.ObjectId, ref: "user" }],
    following: [{ type: mongoose_1.default.Schema.Types.ObjectId, ref: "user" }],
    followRequests: [{ type: mongoose_1.default.Schema.Types.ObjectId, ref: "user" }]
}, {
    timestamps: true,
    strictQuery: true,
    toJSON: {
        virtuals: true,
        transform: (_doc, ret) => {
            delete ret.password;
            delete ret.changedAt;
            delete ret.__v;
            return ret;
        }
    },
    toObject: { virtuals: true },
});
userSchema.virtual("fullName").set(function (value) {
    let [firstName, lastName] = value.split(" ");
    this.firstName = firstName;
    this.lastName = lastName;
}).get(function () {
    return `${this.firstName} ${this.lastName}`;
});
userSchema.index({ firstName: "text", lastName: "text" });
exports.default = mongoose_1.default.model("user", userSchema);
