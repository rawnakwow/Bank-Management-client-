import {
    createSlice,
    type PayloadAction
} from "@reduxjs/toolkit";

const slice = createSlice({
    name: "accounts",

    initialState: {
        selectedAccountId: ""
    },

    reducers: {
        setValue: (
            state,
            action: PayloadAction<string>
        ) => {
            state.selectedAccountId = action.payload;
        }
    }
});

export const {
    setValue
} = slice.actions;

export default slice.reducer;