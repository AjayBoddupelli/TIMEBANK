import axios from "axios";

const BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000/api/";

const API = axios.create({
    baseURL: BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Attach access token to every request
API.interceptors.request.use((config) => {
    const token = localStorage.getItem("accessToken");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Automatically refresh expired access tokens
let refreshPromise = null;

API.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !originalRequest.url.includes("login/") &&
            !originalRequest.url.includes("token/refresh/")
        ) {
            originalRequest._retry = true;

            const refreshToken = localStorage.getItem("refreshToken");

            if (!refreshToken) {
                localStorage.clear();
                window.location.reload();
                return Promise.reject(error);
            }

            try {
                if (!refreshPromise) {
                    refreshPromise = axios.post(
                        BASE_URL + "token/refresh/",
                        {
                            refresh: refreshToken,
                        }
                    );
                }

                const response = await refreshPromise;

                const newAccessToken = response.data.access;

                localStorage.setItem("accessToken", newAccessToken);

                if (response.data.refresh) {
                    localStorage.setItem(
                        "refreshToken",
                        response.data.refresh
                    );
                }

                originalRequest.headers.Authorization =
                    `Bearer ${newAccessToken}`;

                return API(originalRequest);

            } catch (refreshError) {
                localStorage.removeItem("accessToken");
                localStorage.removeItem("refreshToken");

                window.location.reload();

                return Promise.reject(refreshError);

            } finally {
                refreshPromise = null;
            }
        }

        return Promise.reject(error);
    }
);

export default API;