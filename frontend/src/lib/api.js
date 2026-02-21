const API_BASE = typeof window !== 'undefined'
    ? '/api'
    : (process.env.NEXT_PUBLIC_API_URL || 'http://backend:8000/api');

class ApiClient {
    constructor() {
        this.baseUrl = API_BASE;
    }

    getToken() {
        if (typeof window === 'undefined') return null;
        return localStorage.getItem('access_token');
    }

    setTokens(access, refresh) {
        localStorage.setItem('access_token', access);
        localStorage.setItem('refresh_token', refresh);
    }

    clearTokens() {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
    }

    async request(path, options = {}) {
        const url = `${this.baseUrl}${path}`;
        const headers = { ...options.headers };

        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        if (!(options.body instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
        }

        const res = await fetch(url, { ...options, headers });

        if (res.status === 401) {
            // Try refresh
            const refreshed = await this.refreshToken();
            if (refreshed) {
                headers['Authorization'] = `Bearer ${this.getToken()}`;
                const retry = await fetch(url, { ...options, headers });
                if (!retry.ok) throw new Error(`API error: ${retry.status}`);
                if (retry.status === 204) return null;
                return retry.json();
            } else {
                this.clearTokens();
                if (typeof window !== 'undefined') window.location.href = '/login';
                throw new Error('Session expired');
            }
        }

        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw { status: res.status, data: err };
        }
        if (res.status === 204) return null;
        return res.json();
    }

    async refreshToken() {
        const refresh = typeof window !== 'undefined' ? localStorage.getItem('refresh_token') : null;
        if (!refresh) return false;
        try {
            const res = await fetch(`${this.baseUrl}/auth/token/refresh/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh }),
            });
            if (!res.ok) return false;
            const data = await res.json();
            localStorage.setItem('access_token', data.access);
            return true;
        } catch {
            return false;
        }
    }

    // Auth
    login(phone, password) {
        return this.request('/auth/login/', {
            method: 'POST',
            body: JSON.stringify({ phone, password }),
        });
    }

    register(data) {
        return this.request('/auth/register/', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    getMe() {
        return this.request('/auth/me/');
    }

    // Locations
    getRegions() {
        return this.request('/locations/regions/');
    }

    getCities(regionId) {
        const q = regionId ? `?region=${regionId}` : '';
        return this.request(`/locations/cities/${q}`);
    }

    // Tailors
    getTailors(params = {}) {
        const q = new URLSearchParams(params).toString();
        return this.request(`/tailors/${q ? '?' + q : ''}`);
    }

    getNearestTailors(lat, lng, radius = 10) {
        return this.request(`/tailors/nearest/?lat=${lat}&lng=${lng}&radius=${radius}`);
    }

    getTailor(id) {
        return this.request(`/tailors/${id}/`);
    }

    getMyProfile() {
        return this.request('/tailors/profile/');
    }

    createProfile(data) {
        return this.request('/tailors/profile/create/', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    updateProfile(data) {
        return this.request('/tailors/profile/', {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    // Portfolio
    getPortfolioItems(params = {}) {
        const q = new URLSearchParams(params).toString();
        return this.request(`/portfolio/${q ? '?' + q : ''}`);
    }

    getFeaturedItems() {
        return this.request('/portfolio/featured/');
    }

    createPortfolioItem(data) {
        return this.request('/portfolio/', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    updatePortfolioItem(id, data) {
        return this.request(`/portfolio/${id}/`, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    deletePortfolioItem(id) {
        return this.request(`/portfolio/${id}/`, { method: 'DELETE' });
    }

    uploadImages(itemId, files) {
        const formData = new FormData();
        files.forEach(f => formData.append('images', f));
        return this.request(`/portfolio/${itemId}/images/`, {
            method: 'POST',
            body: formData,
        });
    }

    deleteImage(imageId) {
        return this.request(`/portfolio/images/${imageId}/`, { method: 'DELETE' });
    }

    // Requests
    submitRequest(data) {
        return this.request('/requests/', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    getRequests() {
        return this.request('/requests/');
    }

    updateRequestStatus(id, status) {
        return this.request(`/requests/${id}/`, {
            method: 'PATCH',
            body: JSON.stringify({ status }),
        });
    }
}

const api = new ApiClient();
export default api;
