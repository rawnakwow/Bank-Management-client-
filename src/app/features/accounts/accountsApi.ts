import { baseApi } from "@/redux/base-api";

import type {
    Account,
    Page
} from "@/types/bank";

export const accountsApi =
    baseApi.injectEndpoints({
        endpoints: (b) => ({
            getAccounts: b.query<
                Page<Account>,
                string
            >({
                query: (q) => "/accounts?" + q,
                providesTags: ["Accounts"]
            })
        })
    });

export const {
    useGetAccountsQuery
} = accountsApi;