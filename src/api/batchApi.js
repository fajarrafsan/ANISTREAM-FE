import { api } from "./axios";

export async function getBatchListApi(page = 1, signal) {
    const response = await api.get("/anime/batch", { params: { page }, signal });
    return response.data;
}

export async function getBatchDetailApi(batchId) {
    const response = await api.get(`/anime/batch/${encodeURIComponent(batchId)}`);
    return response.data;
}
