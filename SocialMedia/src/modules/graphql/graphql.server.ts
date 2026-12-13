import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { createGraphQLContext, GraphQLContext } from "./graphql.context";
import { resolvers } from "./graphql.resolvers";
import { typeDefs } from "./graphql.schema";

export const createGraphQLMiddleware = async () => {
  const server = new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers
  });
  await server.start();
  return expressMiddleware(server, {
    context: createGraphQLContext
  });
};
