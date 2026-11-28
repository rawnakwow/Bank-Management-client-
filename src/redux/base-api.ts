import {
    createApi,
    fetchBaseQuery
} from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
    reducerPath: "bankApi",

    baseQuery: fetchBaseQuery({
        baseUrl: "/api",
        credentials: "same-origin"
    }),

    tagTypes: [
        "Accounts",
        "Transactions",
        "Requests",
        "Loans",
        "Customers",
        "Dashboard",
        "Auth"
    ],

    endpoints: () => ({})
});