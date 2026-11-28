import { baseApi } from "@/redux/base-api";

import type {
    Transaction,
    Page
} from "@/types/bank";

export const transactionsApi =
    baseApi.injectEndpoints({
        endpoints: (b) => ({
            getTransactions: b.query<
                Page<Transaction>,
                string
            >({
                query: (q) => "/transactions?" + q,
                providesTags: ["Transactions"]
            })
        })
    });

export const {
    useGetTransactionsQuery
} = transactionsApi;