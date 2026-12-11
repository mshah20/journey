import axios from "axios";

const getApiErrorMessage = (error: unknown, fallback: string) => (
    axios.isAxiosError<{ message?: unknown }>(error) && typeof error.response?.data?.message === "string"
        ? error.response.data.message
        : fallback
);

export default getApiErrorMessage;
