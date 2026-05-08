import axios from 'axios';

const getBaseURL = () => {
  const envUrl = process.env.NEXT_PUBLIC_API_URL;
  return envUrl || 'http://localhost:5000';
};

const api = axios.create({
  baseURL: getBaseURL(),
  withCredentials: true, // refresh token cookie'sini otomatik gönder
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: access token ekle
api.interceptors.request.use((config) => {
  const isSuperAdminReq = config.url?.includes('/super-admin/');
  const token = localStorage.getItem(isSuperAdminReq ? 'superAdminToken' : 'accessToken');
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: 401'de refresh token ile yenile
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Eğer istek login ise refresh token döngüsüne girmesin, direkt hatayı fırlatsın.
    if (originalRequest.url?.includes('/auth/login') || originalRequest.url?.includes('/super-admin/auth/login')) {
      return Promise.reject(error);
    }
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      // Eğer süper admin isteğiyse refresh denemesi yapma, direkt super-admin/login'e at
      if (originalRequest.url?.includes('/super-admin/')) {
        localStorage.removeItem('superAdminToken');
        if (typeof window !== 'undefined') {
          window.location.href = '/super-admin/login';
        }
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(
          `${getBaseURL()}/auth/refresh`,
          {},
          { withCredentials: true } // refresh token cookie'den gidecek
        );
        localStorage.setItem('accessToken', data.access_token);
        originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
        const isPublicPage = 
          pathname === '/' || 
          pathname.startsWith('/hakkimizda') || 
          pathname.startsWith('/hizmetlerimiz') || 
          pathname.startsWith('/iletisim') ||
          pathname.startsWith('/showcase');

        if (typeof window !== 'undefined' && !window.location.pathname.includes('/super-admin') && !isPublicPage) {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;