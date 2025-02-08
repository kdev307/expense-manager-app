import { createStore, combineReducers, applyMiddleware } from "redux";
import { thunk } from "redux-thunk";
import { authReducer } from "./reducers/authReducer";
import { categoryReducer } from "./reducers/categoriesReducer";
import { expenseReducer } from "./reducers/expenseReducers";

const rootReducer = combineReducers({
    auth: authReducer,
    expenses: expenseReducer,
    categories: categoryReducer,
});

const store = createStore(rootReducer, applyMiddleware(thunk));

export default store;
