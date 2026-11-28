import {
    createSlice,
    type PayloadAction
} from "@reduxjs/toolkit";

const slice = createSlice({
    name: "loans",

    initialState: {
        selectedLoanId: ""
    },

    reducers: {
        setValue: (
            state,
            action: PayloadAction<string>
        ) => {
            state.selectedLoanId = action.payload;
        }
    }
});

export const {
    setValue
} = slice.actions;

export default slice.reducer;