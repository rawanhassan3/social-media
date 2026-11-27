"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = void 0;
const mongoose_1 = require("mongoose");
const repository_1 = require("../../common/repository");
const application_exception_1 = require("../../common/exceptions/application.exception");
const security_1 = require("../../common/security");
const enum_1 = require("../../common/enum");
const PUBLIC_FIELDS = "firstName lastName image bio isPrivate";
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
class UserService {
    userRepo;
    constructor() {
        this.userRepo = repository_1.userRepo;
    }
    isFollowing(user, targetId) {
        return user.following.some((id) => id.toString() == targetId.toString());
    }
    async getActiveUser(userId) {
        let user = await this.userRepo.findById({ id: userId });
        if (!user || user.deletedAt)
            throw new application_exception_1.NotFoundException("user not found");
        return user;
    }
    formatProfile(user) {
        let data = user.toJSON();
        if (data.phone) {
            try {
                data.phone = (0, security_1.decrypting)(data.phone);
            }
            catch { }
        }
        data.followersCount = user.followers.length;
        data.followingCount = user.following.length;
        return data;
    }
    async getMyProfile(user) {
        let data = this.formatProfile(user);
        data.followRequestsCount = user.followRequests.length;
        delete data.followRequests;
        return data;
    }
    async getUserProfile(viewer, userId) {
        if (viewer._id.toString() == userId)
            return this.getMyProfile(viewer);
        let user = await this.getActiveUser(userId);
        let canSeeAll = !user.isPrivate || this.isFollowing(viewer, user._id);
        let base = {
            _id: user._id,
            fullName: `${user.firstName} ${user.lastName}`,
            image: user.image,
            bio: user.bio,
            isPrivate: user.isPrivate,
            followersCount: user.followers.length,
            followingCount: user.following.length,
            isFollowing: this.isFollowing(viewer, user._id),
            requestSent: user.followRequests.some((id) => id.toString() == viewer._id.toString())
        };
        if (!canSeeAll)
            return { ...base, message: "this account is private" };
        return {
            ...base,
            gender: user.gender,
            DOB: user.DOB,
            createdAt: user.createdAt
        };
    }
    async updateProfile(user, data) {
        let { fullName, phone, ...rest } = data;
        if (fullName)
            user.set("fullName", fullName);
        if (phone)
            user.phone = (0, security_1.encrypting)(phone);
        user.set(rest);
        await user.save();
        return this.getMyProfile(user);
    }
    async updatePassword(user, { oldPassword, password }) {
        if (user.provider != enum_1.providerEnum.system)
            throw new application_exception_1.BadRequestException("this account uses google sign-in");
        if (!await (0, security_1.myCompare)({ plainText: oldPassword, hashedText: user.password })) {
            throw new application_exception_1.BadRequestException("old password is wrong");
        }
        await user.updateOne({
            $set: { password: await (0, security_1.myHash)(password.trim()), changedAt: Date.now() }
        });
        return {};
    }
    async follow(user, userId) {
        if (user._id.toString() == userId)
            throw new application_exception_1.BadRequestException("you can't follow yourself");
        let target = await this.getActiveUser(userId);
        if (this.isFollowing(user, target._id))
            throw new application_exception_1.ConflictException("you already follow this user");
        if (target.isPrivate) {
            if (target.followRequests.some((id) => id.toString() == user._id.toString())) {
                throw new application_exception_1.ConflictException("follow request already sent");
            }
            await target.updateOne({ $addToSet: { followRequests: user._id } });
            return { status: "requested" };
        }
        await this.addFollow(user._id, target._id);
        return { status: "following" };
    }
    async unfollow(user, userId) {
        if (user._id.toString() == userId)
            throw new application_exception_1.BadRequestException("you can't unfollow yourself");
        let target = await this.getActiveUser(userId);
        let following = this.isFollowing(user, target._id);
        let requested = target.followRequests.some((id) => id.toString() == user._id.toString());
        if (!following && !requested)
            throw new application_exception_1.BadRequestException("you don't follow this user");
        await this.userRepo.updateOne({
            filter: { _id: target._id },
            update: { $pull: { followers: user._id, followRequests: user._id } }
        });
        await this.userRepo.updateOne({
            filter: { _id: user._id },
            update: { $pull: { following: target._id } }
        });
        return {};
    }
    async removeFollower(user, userId) {
        if (!user.followers.some((id) => id.toString() == userId))
            throw new application_exception_1.NotFoundException("this user doesn't follow you");
        await this.userRepo.updateOne({ filter: { _id: user._id }, update: { $pull: { followers: userId } } });
        await this.userRepo.updateOne({ filter: { _id: userId }, update: { $pull: { following: user._id } } });
        return {};
    }
    async getFollowRequests(user) {
        let data = await this.userRepo.findById({
            id: user._id,
            projection: { followRequests: 1 },
            options: { populate: [{ path: "followRequests", select: PUBLIC_FIELDS }] }
        });
        return data?.followRequests ?? [];
    }
    async acceptFollowRequest(user, userId) {
        if (!user.followRequests.some((id) => id.toString() == userId))
            throw new application_exception_1.NotFoundException("follow request not found");
        await this.userRepo.updateOne({ filter: { _id: user._id }, update: { $pull: { followRequests: userId } } });
        await this.addFollow(new mongoose_1.Types.ObjectId(userId), user._id);
        return {};
    }
    async rejectFollowRequest(user, userId) {
        if (!user.followRequests.some((id) => id.toString() == userId))
            throw new application_exception_1.NotFoundException("follow request not found");
        await this.userRepo.updateOne({ filter: { _id: user._id }, update: { $pull: { followRequests: userId } } });
        return {};
    }
    async getFollowList(viewer, userId, list, page = 1, limit = 20) {
        let target = viewer._id.toString() == userId ? viewer : await this.getActiveUser(userId);
        let isMe = viewer._id.toString() == target._id.toString();
        if (target.isPrivate && !isMe && !this.isFollowing(viewer, target._id)) {
            throw new application_exception_1.BadRequestException("this account is private");
        }
        return await this.userRepo.pagination({
            filter: { _id: { $in: target[list] } },
            projection: PUBLIC_FIELDS,
            page,
            limit
        });
    }
    async addFollow(followerId, followedId) {
        await this.userRepo.updateOne({ filter: { _id: followedId }, update: { $addToSet: { followers: followerId } } });
        await this.userRepo.updateOne({ filter: { _id: followerId }, update: { $addToSet: { following: followedId } } });
    }
    async search(user, { q, page, limit }) {
        let words = q.split(/\s+/).filter(Boolean).map((w) => new RegExp(escapeRegex(w), "i"));
        return await this.userRepo.pagination({
            filter: {
                _id: { $ne: user._id },
                deletedAt: { $exists: false },
                confirmEmail: true,
                $and: words.map((rgx) => ({ $or: [{ firstName: rgx }, { lastName: rgx }] }))
            },
            projection: PUBLIC_FIELDS,
            options: { sort: { firstName: 1 } },
            ...(page ? { page } : {}),
            ...(limit ? { limit } : {})
        });
    }
    async suggestions(user, limit = 10) {
        let exclude = [user._id, ...user.following];
        let baseFilter = { _id: { $nin: exclude }, deletedAt: { $exists: false }, confirmEmail: true };
        let friendsOfFriends = user.following.length
            ? (await this.userRepo.pagination({
                filter: { ...baseFilter, followers: { $in: user.following } },
                projection: PUBLIC_FIELDS,
                limit
            })).data
            : [];
        let result = [...friendsOfFriends];
        if (result.length < limit) {
            let taken = result.map((u) => u._id);
            let others = await this.userRepo.pagination({
                filter: { ...baseFilter, _id: { $nin: [...exclude, ...taken] } },
                projection: PUBLIC_FIELDS,
                options: { sort: { createdAt: -1 } },
                limit: limit - result.length
            });
            result.push(...others.data);
        }
        return result;
    }
    async updatePrivacy(user, isPrivate) {
        if (!isPrivate && user.followRequests.length) {
            let pending = [...user.followRequests];
            await this.userRepo.updateOne({
                filter: { _id: user._id },
                update: { $addToSet: { followers: { $each: pending } }, $set: { followRequests: [] } }
            });
            await this.userRepo.updateMany({
                filter: { _id: { $in: pending } },
                update: { $addToSet: { following: user._id } }
            });
        }
        await user.updateOne({ $set: { isPrivate } });
        return { isPrivate };
    }
    async deleteAccount(user) {
        await user.updateOne({ $set: { deletedAt: new Date(), changedAt: Date.now() } });
        return {};
    }
}
exports.userService = new UserService();
