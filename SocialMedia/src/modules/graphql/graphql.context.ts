import type { Request } from "express";
import { GraphQLError } from "graphql";
import { HydratedDocument } from "mongoose";
import { IUser } from "../../common/interface";
import { decodeToken } from "../../common/security";

export interface GraphQLContext {
  user: HydratedDocument<IUser> | null;
  authError?: string;
}

export const createGraphQLContext = async ({ req }: { req: Request }): Promise<GraphQLContext> => {
  const authorization = req.headers.authorization;
  if (!authorization) {
    return { user: null };
  }

  try {
    const { user } = await decodeToken({ authorization });
    return { user };
  } catch (err: any) {
    return {
      user: null,
      authError: err?.message || "Invalid or expired token"
    };
  }
};

export const requireAuth = (ctx: GraphQLContext): HydratedDocument<IUser> => {
  if (!ctx.user) {
    throw new GraphQLError(ctx.authError || "Authentication required", {
      extensions: { code: "UNAUTHENTICATED" }
    });
  }
  return ctx.user;
};
