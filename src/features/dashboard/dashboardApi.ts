import { baseApi } from "@/redux/base-api";

import type {
    Dashboard,
    Person
} from "@/types/bank";

export const dashboardApi =
    baseApi.injectEndpoints({
        endpoints: (b) => ({
            dashboard: b.query<
                Dashboard,
                void
            >({
                query: () => "/dashboard",
                providesTags: ["Dashboard"]
            }),

            me: b.query<
                Person,
                void
            >({
                query: () => "/me",
                providesTags: ["Auth"]
            }),

            operation: b.mutation<
                unknown,
                {
                    url: string;
                    method?: string;
                    body: unknown;
                }
            >({
                query: ({
                    url,
                    method = "POST",
                    body
                }) => ({
                    url,
                    method,
                    body
                }),

                invalidatesTags: [
                    "Accounts",
                    "Transactions",
                    "Requests",
                    "Loans",
                    "Customers",
                    "Dashboard"
                ]
            })
        })
    });

export const {
    useDashboardQuery,
    useMeQuery,
    useOperationMutation
} = dashboardApi;