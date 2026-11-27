"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseRepository = void 0;
class BaseRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    async create({ data, options }) {
        if (Array.isArray(data))
            return await this.model.create(data, options);
        return await this.model.create(data);
    }
    async findOne({ filter, projection, options }) {
        let query = this.model.findOne(filter, projection);
        if (options?.populate) {
            query.populate(options.populate);
        }
        if (options?.lean) {
            query.lean(options.lean);
        }
        return await query.exec();
    }
    async findById({ id, projection, options }) {
        let query = this.model.findById(id, projection);
        if (options?.populate) {
            query.populate(options.populate);
        }
        if (options?.lean) {
            query.lean(options.lean);
        }
        return await query.exec();
    }
    async pagination({ filter = {}, projection, options, page, limit }) {
        page = page && page > 0 ? page : 1;
        limit = limit && limit > 0 ? limit : 10;
        let skip = (page - 1) * limit;
        let data = this.model.find(filter, projection).limit(limit);
        if (options?.populate) {
            data.populate(options.populate);
        }
        if (skip) {
            data.skip(skip);
        }
        if (options?.sort) {
            data.sort(options.sort);
        }
        let count = await this.model.countDocuments(filter);
        let totalPages = Math.ceil(count / limit);
        let hasNextPage = page != totalPages && totalPages > 0;
        let result = await data.lean().exec();
        return { data: result, meta: { count, totalPages, currentPage: page, hasNextPage, hasPreviousPage: page != 1, page } };
    }
    async countDocument({ filter, options }) {
        return await this.model.countDocuments(filter, options);
    }
    async updateOne({ filter, update, options }) {
        return await this.model.updateOne(filter, update, options);
    }
    async updateMany({ filter, update, options }) {
        return await this.model.updateMany(filter, update, options);
    }
    async findOneAndUpdate({ filter, update, options }) {
        return await this.model.findOneAndUpdate(filter, update, { ...options, returnDocument: "after" });
    }
    async findByIdAndUpdate({ id, update, options }) {
        return await this.model.findByIdAndUpdate(id, update, { ...options, returnDocument: "after" });
    }
    async deleteOne({ filter, options }) {
        return await this.model.deleteOne(filter, options);
    }
    async deleteMany({ filter, options }) {
        return await this.model.deleteMany(filter, options);
    }
    async findOneAndDelete({ filter, options }) {
        return await this.model.findOneAndDelete(filter, options);
    }
    async findByIdAndDelete({ id, options }) {
        return await this.model.findByIdAndDelete(id, options);
    }
}
exports.BaseRepository = BaseRepository;
