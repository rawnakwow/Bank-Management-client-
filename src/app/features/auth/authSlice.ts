import {
    createSlice,
    type PayloadAction
} from "@reduxjs/toolkit";

const slice = createSlice({
    name: "auth",

    initialState: {
        userId: ""
    },

    reducers: {
        setValue: (
            state,
            action: PayloadAction<string>
        ) => {
            state.userId = action.payload;
        }
    }
});

export const {
    setValue
} = slice.actions;

export default slice.reducer;