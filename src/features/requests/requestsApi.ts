import { baseApi } from "@/redux/base-api";

import type {
    BankRequest,
    Page
} from "@/types/bank";

export const requestsApi =
    baseApi.injectEndpoints({
        endpoints: (b) => ({
            getRequests: b.query<
                Page<BankRequest>,
                string
            >({
                query: (q) => "/requests?" + q,
                providesTags: ["Requests"]
            })
        })
    });

export const {
    useGetRequestsQuery
} = requestsApi;