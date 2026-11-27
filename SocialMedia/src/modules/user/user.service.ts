import { HydratedDocument, Types } from "mongoose"
import { IUser } from "../../common/interface"
import { userRepo, UserRepository } from "../../common/repository"
import { BadRequestException, ConflictException, NotFoundException } from "../../common/exceptions/application.exception"
import { decrypting, encrypting, myCompare, myHash } from "../../common/security"
import { providerEnum } from "../../common/enum"
import { updatePasswordDTO, updateProfileDTO } from "./dto/user.dto"


// fields anyone can see in lists (search , followers , suggestions)
const PUBLIC_FIELDS = "firstName lastName image bio isPrivate"

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

class UserService {
  private readonly userRepo: UserRepository

  constructor() {
    this.userRepo = userRepo
  }

  private isFollowing(user: HydratedDocument<IUser>, targetId: Types.ObjectId | string) {
    return user.following.some((id) => id.toString() == targetId.toString())
  }

  private async getActiveUser(userId: string): Promise<HydratedDocument<IUser>> {
    let user = await this.userRepo.findById({ id: userId }) as HydratedDocument<IUser> | null
    if (!user || user.deletedAt) throw new NotFoundException("user not found")
    return user
  }

  private formatProfile(user: HydratedDocument<IUser>) {
    let data: any = user.toJSON()
    if (data.phone) {
      try { data.phone = decrypting(data.phone) } catch { }
    }
    data.followersCount = user.followers.length
    data.followingCount = user.following.length
    return data
  }


  // =========================================================
  // 1) Profile retrieval & updates
  // =========================================================

  async getMyProfile(user: HydratedDocument<IUser>) {
    let data = this.formatProfile(user)
    data.followRequestsCount = user.followRequests.length
    delete data.followRequests
    return data
  }

  async getUserProfile(viewer: HydratedDocument<IUser>, userId: string) {
    if (viewer._id.toString() == userId) return this.getMyProfile(viewer)

    let user = await this.getActiveUser(userId)
    let canSeeAll = !user.isPrivate || this.isFollowing(viewer, user._id)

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
    }

    if (!canSeeAll) return { ...base, message: "this account is private" }

    return {
      ...base,
      gender: user.gender,
      DOB: user.DOB,
      createdAt: user.createdAt
    }
  }

  async updateProfile(user: HydratedDocument<IUser>, data: updateProfileDTO) {
    let { fullName, phone, ...rest } = data
    if (fullName) user.set("fullName", fullName)       // virtual splits it into first/last
    if (phone) user.phone = encrypting(phone)
    user.set(rest)
    await user.save()
    return this.getMyProfile(user)
  }

  async updatePassword(user: HydratedDocument<IUser>, { oldPassword, password }: updatePasswordDTO) {
    if (user.provider != providerEnum.system) throw new BadRequestException("this account uses google sign-in")
    if (!await myCompare({ plainText: oldPassword, hashedText: user.password })) {
      throw new BadRequestException("old password is wrong")
    }
    await user.updateOne({
      $set: { password: await myHash(password.trim()), changedAt: Date.now() }
    })
    return {}
  }


  // =========================================================
  // 2) Follow / Unfollow
  // =========================================================

  async follow(user: HydratedDocument<IUser>, userId: string) {
    if (user._id.toString() == userId) throw new BadRequestException("you can't follow yourself")
    let target = await this.getActiveUser(userId)

    if (this.isFollowing(user, target._id)) throw new ConflictException("you already follow this user")

    if (target.isPrivate) {
      if (target.followRequests.some((id) => id.toString() == user._id.toString())) {
        throw new ConflictException("follow request already sent")
      }
      await target.updateOne({ $addToSet: { followRequests: user._id } })
      return { status: "requested" }
    }

    await this.addFollow(user._id, target._id)
    return { status: "following" }
  }

  async unfollow(user: HydratedDocument<IUser>, userId: string) {
    if (user._id.toString() == userId) throw new BadRequestException("you can't unfollow yourself")
    let target = await this.getActiveUser(userId)

    let following = this.isFollowing(user, target._id)
    let requested = target.followRequests.some((id) => id.toString() == user._id.toString())
    if (!following && !requested) throw new BadRequestException("you don't follow this user")

    // also cancels a pending request
    await this.userRepo.updateOne({
      filter: { _id: target._id },
      update: { $pull: { followers: user._id, followRequests: user._id } }
    })
    await this.userRepo.updateOne({
      filter: { _id: user._id },
      update: { $pull: { following: target._id } }
    })
    return {}
  }

  async removeFollower(user: HydratedDocument<IUser>, userId: string) {
    if (!user.followers.some((id) => id.toString() == userId)) throw new NotFoundException("this user doesn't follow you")
    await this.userRepo.updateOne({ filter: { _id: user._id }, update: { $pull: { followers: userId } } })
    await this.userRepo.updateOne({ filter: { _id: userId }, update: { $pull: { following: user._id } } })
    return {}
  }

  async getFollowRequests(user: HydratedDocument<IUser>) {
    let data = await this.userRepo.findById({
      id: user._id,
      projection: { followRequests: 1 },
      options: { populate: [{ path: "followRequests", select: PUBLIC_FIELDS }] }
    }) as any
    return data?.followRequests ?? []
  }

  async acceptFollowRequest(user: HydratedDocument<IUser>, userId: string) {
    if (!user.followRequests.some((id) => id.toString() == userId)) throw new NotFoundException("follow request not found")
    await this.userRepo.updateOne({ filter: { _id: user._id }, update: { $pull: { followRequests: userId } } })
    await this.addFollow(new Types.ObjectId(userId), user._id)
    return {}
  }

  async rejectFollowRequest(user: HydratedDocument<IUser>, userId: string) {
    if (!user.followRequests.some((id) => id.toString() == userId)) throw new NotFoundException("follow request not found")
    await this.userRepo.updateOne({ filter: { _id: user._id }, update: { $pull: { followRequests: userId } } })
    return {}
  }

  async getFollowList(viewer: HydratedDocument<IUser>, userId: string, list: "followers" | "following", page = 1, limit = 20) {
    let target = viewer._id.toString() == userId ? viewer : await this.getActiveUser(userId)
    let isMe = viewer._id.toString() == target._id.toString()
    if (target.isPrivate && !isMe && !this.isFollowing(viewer, target._id)) {
      throw new BadRequestException("this account is private")
    }
    return await this.userRepo.pagination({
      filter: { _id: { $in: target[list] } },
      projection: PUBLIC_FIELDS,
      page,
      limit
    })
  }

  // follower -> following (both sides)
  private async addFollow(followerId: Types.ObjectId, followedId: Types.ObjectId) {
    await this.userRepo.updateOne({ filter: { _id: followedId }, update: { $addToSet: { followers: followerId } } })
    await this.userRepo.updateOne({ filter: { _id: followerId }, update: { $addToSet: { following: followedId } } })
  }


  // =========================================================
  // 3) Search & suggestions
  // =========================================================

  async search(user: HydratedDocument<IUser>, { q, page, limit }: { q: string, page?: number, limit?: number }) {
    let words = q.split(/\s+/).filter(Boolean).map((w) => new RegExp(escapeRegex(w), "i"))
    return await this.userRepo.pagination({
      filter: {
        _id: { $ne: user._id },
        deletedAt: { $exists: false },
        confirmEmail: true,
        // every word must match first or last name ("nada ay" finds "Nada Ayman")
        $and: words.map((rgx) => ({ $or: [{ firstName: rgx }, { lastName: rgx }] }))
      },
      projection: PUBLIC_FIELDS,
      options: { sort: { firstName: 1 } },
      ...(page ? { page } : {}),
      ...(limit ? { limit } : {})
    })
  }

  // friends of friends first , then newest users
  async suggestions(user: HydratedDocument<IUser>, limit = 10) {
    let exclude = [user._id, ...user.following]
    let baseFilter = { _id: { $nin: exclude }, deletedAt: { $exists: false }, confirmEmail: true }

    let friendsOfFriends = user.following.length
      ? (await this.userRepo.pagination({
        filter: { ...baseFilter, followers: { $in: user.following } },
        projection: PUBLIC_FIELDS,
        limit
      })).data
      : []

    let result: any[] = [...friendsOfFriends]
    if (result.length < limit) {
      let taken = result.map((u: any) => u._id)
      let others = await this.userRepo.pagination({
        filter: { ...baseFilter, _id: { $nin: [...exclude, ...taken] } },
        projection: PUBLIC_FIELDS,
        options: { sort: { createdAt: -1 } },
        limit: limit - result.length
      })
      result.push(...others.data)
    }
    return result
  }


  // =========================================================
  // 4) Account settings & privacy
  // =========================================================

  async updatePrivacy(user: HydratedDocument<IUser>, isPrivate: boolean) {
    // going public => accept every pending request automatically
    if (!isPrivate && user.followRequests.length) {
      let pending = [...user.followRequests]
      await this.userRepo.updateOne({
        filter: { _id: user._id },
        update: { $addToSet: { followers: { $each: pending } }, $set: { followRequests: [] } }
      })
      await this.userRepo.updateMany({
        filter: { _id: { $in: pending } },
        update: { $addToSet: { following: user._id } }
      })
    }
    await user.updateOne({ $set: { isPrivate } })
    return { isPrivate }
  }

  async deleteAccount(user: HydratedDocument<IUser>) {
    await user.updateOne({ $set: { deletedAt: new Date(), changedAt: Date.now() } })
    return {}
  }
}

export const userService = new UserService()
