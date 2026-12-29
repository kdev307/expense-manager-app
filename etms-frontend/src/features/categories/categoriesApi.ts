import { api } from "../../app/api";

export interface Category {
    id: number;
    name: string;
}

const categoriesApi = api.injectEndpoints({
    endpoints: (build) => ({
        getCategories: build.query<Category[], void>({
            query: () => "/api/categories/",
        }),
    }),
});

export const { useGetCategoriesQuery } = categoriesApi;
