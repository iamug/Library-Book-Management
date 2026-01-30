import { CreateOptions, FilterQuery, HydratedDocument, Model, ObjectId, ProjectionType, QueryOptions, SortOrder } from 'mongoose';
import { Require_id, Schema, UpdateQuery, UpdateWithAggregationPipeline } from 'mongoose';
import { IDefaultPaginationOptions, IGetMetaProps, IMeta, IPaginateResult, SORTORDERENUM } from './abstract.interface';

type TSort<T> = { [key in keyof T]?: SortOrder | Record<'$meta', any> } | [keyof T, SortOrder][];

export abstract class AbstractRepository<TSchema extends Require_id<Record<string, any>>> {
  constructor(readonly schemaModel: Model<TSchema>) {}

  async findOne(
    schemaFilterQuery: FilterQuery<TSchema>,
    options?: QueryOptions<TSchema> & { sort?: TSort<TSchema> },
    projection?: ProjectionType<TSchema>,
  ) {
    return this.schemaModel
      .findOne(schemaFilterQuery, projection, {
        projection: { __v: 0 },
        ...options,
      })
      .lean<TSchema>();
  }

  async find(
    schemaFilterQuery: FilterQuery<TSchema>,
    options?: QueryOptions<TSchema> & { sort?: TSort<TSchema> },
    projection?: ProjectionType<TSchema>,
  ) {
    return this.schemaModel
      .find(schemaFilterQuery, projection, {
        projection: { __v: 0 },
        ...options,
      })
      .lean<TSchema[]>();
  }

  async create(createSchemaData: Partial<Omit<Require_id<TSchema>, '_id'>>, options?: CreateOptions): Promise<TSchema> {
    return this.schemaModel.create([createSchemaData], options).then((res) => res[0]);
  }

  async createMany(createSchemaData: Array<Partial<Omit<Require_id<TSchema>, '_id'>>>): Promise<TSchema[]> {
    return this.schemaModel.insertMany(createSchemaData, { lean: true }).then((res) => res) as Promise<TSchema[]>;
  }

  async count(schemaFilterQuery: FilterQuery<TSchema>): Promise<number> {
    return this.schemaModel.find(schemaFilterQuery).countDocuments().lean();
  }

  async findAndPaginate(
    schemaFilterQuery: FilterQuery<TSchema>,
    paginationOptions = this.DEFAULTPAGINATIONOPTIONS,
    queryOptions?: QueryOptions<TSchema> & { sort?: TSort<TSchema> },
    projection?: ProjectionType<TSchema>,
  ): Promise<IPaginateResult<TSchema[] | null>> {
    const { limit = this.DEFAULTPAGINATIONOPTIONS.limit, page = this.DEFAULTPAGINATIONOPTIONS.page } = paginationOptions;
    const [data, total] = await Promise.all([
      this.schemaModel
        .find(schemaFilterQuery, projection, {
          projection: { __v: 0 },
          ...queryOptions,
        })
        .limit(limit)
        .skip((page - 1) * limit)
        .lean<TSchema[]>(),
      this.count(schemaFilterQuery),
    ]);
    const meta = this.getMeta({ total, data, limit, page });
    return { data, meta };
  }

  async findOneAndUpdate(
    entityFilterQuery: FilterQuery<TSchema>,
    updateData: UpdateQuery<TSchema>,
    options?: QueryOptions<TSchema> & { upsert: true },
  ): Promise<TSchema | null> {
    return this.schemaModel
      .findOneAndUpdate(entityFilterQuery, updateData, {
        new: true,
        ...(options && options),
      })
      .lean();
  }

  async update(id: Schema.Types.ObjectId | string, updateSchemaData: UpdateQuery<TSchema>, options?: QueryOptions<TSchema>): Promise<TSchema> {
    return this.schemaModel
      .findByIdAndUpdate(id, updateSchemaData, {
        ...(options || {}),
        new: true,
      })
      .lean();
  }

  async updateMany(
    schemaFilterQuery: FilterQuery<TSchema>,
    updateData: UpdateWithAggregationPipeline | UpdateQuery<TSchema>,
    options?: QueryOptions<TSchema>,
  ): Promise<boolean> {
    const updateResult = await this.schemaModel.updateMany(schemaFilterQuery, updateData, options);
    return updateResult.matchedCount >= 1;
  }

  async findOneAndDelete(schemaFilterQuery: FilterQuery<TSchema>, options?: QueryOptions<TSchema>): Promise<TSchema | null> {
    return this.schemaModel.findOneAndDelete(schemaFilterQuery, options).lean();
  }

  async delete(id: Schema.Types.ObjectId | string): Promise<TSchema> {
    return this.schemaModel.findByIdAndDelete(id).lean();
  }

  async deleteMany(entityFilterQuery: FilterQuery<TSchema>): Promise<boolean> {
    const deleteResult = await this.schemaModel.deleteMany(entityFilterQuery);
    return deleteResult.deletedCount >= 1;
  }

  buildSort(sortKey: keyof TSchema, sortOrder: (typeof SORTORDERENUM)[keyof typeof SORTORDERENUM]): TSort<TSchema> {
    const sortQuery = { [sortKey]: sortOrder === SORTORDERENUM.DESC ? 'descending' : sortOrder === SORTORDERENUM.ASC ? 'ascending' : 'descending' };
    return sortKey ? (sortQuery as TSort<TSchema>) : {};
  }

  private DEFAULTPAGINATIONOPTIONS: IDefaultPaginationOptions = { limit: 1000, page: 1 };

  protected getMeta({ total, data, limit, page }: IGetMetaProps<TSchema>): IMeta {
    return { totalItems: total, count: data?.length, itemsPerPage: limit, currentPage: page, totalPages: Math.ceil(total / limit) };
  }
}
