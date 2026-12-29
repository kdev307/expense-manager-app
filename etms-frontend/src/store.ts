import {
    createStore,
    combineReducers,
    applyMiddleware,
    type UnknownAction,
} from "redux";
import { thunk, type ThunkAction, type ThunkDispatch } from "redux-thunk";
import { authReducer } from "./reducers/authReducer";
import { categoryReducer } from "./reducers/categoriesReducer";
import { expenseReducer } from "./reducers/expenseReducers";

const rootReducer = combineReducers({
    auth: authReducer,
    expenses: expenseReducer,
    categories: categoryReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = ThunkDispatch<RootState, undefined, UnknownAction>;

const store = createStore(
    rootReducer,
    undefined,
    applyMiddleware<AppDispatch, RootState>(thunk)
);

export default store;

export type AppThunk<Result = void> = ThunkAction<
    Result,
    RootState,
    unknown,
    UnknownAction
>;
