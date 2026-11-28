import { baseApi } from "@/redux/base-api";

import type {
    Person,
    Page
} from "@/types/bank";

export const customersApi =
    baseApi.injectEndpoints({
        endpoints: (b) => ({
            getCustomers: b.query<
                Page<Person>,
                string
            >({
                query: (q) => "/customers?" + q,
                providesTags: ["Customers"]
            })
        })
    });

export const {
    useGetCustomersQuery
} = customersApi;