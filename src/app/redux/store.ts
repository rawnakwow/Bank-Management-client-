import { configureStore } from "@reduxjs/toolkit";

import { baseApi } from "./base-api";

import auth from "@/features/auth/authSlice";
import accounts from "@/features/accounts/accountsSlice";
import transactions from "@/features/transactions/transactionsSlice";
import loans from "@/features/loans/loansSlice";

export const makeStore = () =>
    configureStore({
        reducer: {
            auth,
            accounts,
            transactions,
            loans,

            [baseApi.reducerPath]:
                baseApi.reducer
        },

        middleware: (g) =>
            g().concat(baseApi.middleware)
    });

export type AppStore =
    ReturnType<typeof makeStore>;

export type RootState =
    ReturnType<AppStore["getState"]>;

export type AppDispatch =
    AppStore["dispatch"];