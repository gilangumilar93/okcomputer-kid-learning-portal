import { createContext } from "react";
import type { AccountIdentity } from "@/lib/account-session";

export const AccountContext = createContext<AccountIdentity | null>(null);
