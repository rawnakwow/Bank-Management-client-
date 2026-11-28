import { baseApi } from "@/redux/base-api";

import type {
    Loan,
    Page
} from "@/types/bank";

export const loansApi =
    baseApi.injectEndpoints({
        endpoints: (b) => ({
            getLoans: b.query<
                Page<Loan>,
                string
            >({
                query: (q) => "/loans?" + q,
                providesTags: ["Loans"]
            })
        })
    });

export const {
    useGetLoansQuery
} = loansApi;