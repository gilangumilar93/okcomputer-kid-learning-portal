import { and, eq, lte } from "drizzle-orm";
import { oauthTransactions } from "@db/schema";
import { getDb } from "./connection";

type OAuthTransactionInput = typeof oauthTransactions.$inferInsert;
export type OAuthTransaction = typeof oauthTransactions.$inferSelect;

export async function createOAuthTransaction(input: OAuthTransactionInput) {
  const db = getDb();
  await db
    .delete(oauthTransactions)
    .where(lte(oauthTransactions.expiresAt, new Date()));
  await db.insert(oauthTransactions).values(input);
}

export async function consumeOAuthTransaction(
  state: string,
  browserSessionId: string,
) {
  const db = getDb();
  const [transaction] = await db
    .select()
    .from(oauthTransactions)
    .where(
      and(
        eq(oauthTransactions.state, state),
        eq(oauthTransactions.browserSessionId, browserSessionId),
      ),
    )
    .limit(1);

  if (!transaction || transaction.expiresAt.getTime() <= Date.now()) {
    return null;
  }

  await db
    .delete(oauthTransactions)
    .where(
      and(
        eq(oauthTransactions.state, state),
        eq(oauthTransactions.browserSessionId, browserSessionId),
      ),
    );

  return transaction;
}
