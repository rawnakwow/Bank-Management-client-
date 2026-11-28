import {
    createSlice,
    type PayloadAction
} from "@reduxjs/toolkit";

const slice = createSlice({
    name: "transactions",

    initialState: {
        search: ""
    },

    reducers: {
        setValue: (
            state,
            action: PayloadAction<string>
        ) => {
            state.search = action.payload;
        }
    }
});

export const {
    setValue
} = slice.actions;

export default slice.reducer;