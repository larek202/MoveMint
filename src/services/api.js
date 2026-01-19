import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// URL вашего backend API
// Для разработки используйте IP вашего компьютера вместо localhost
// Чтобы узнать IP: Windows (ipconfig), Mac/Linux (ifconfig)
// ВАЖНО: Замените 192.168.1.XXX на IP вашего компьютера!
// Для эмулятора Android используйте: 10.0.2.2:3000
// Для iOS симулятора можно использовать: localhost:3000
const API_BASE_URL = __DEV__ 
  ? 'http://10.195.29.204:3000/api'  // ЗАМЕНИТЕ на IP вашего компьютера!
  : 'https://your-api.com/api';   // Для продакшена

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 секунд
});

// Добавление токена аутентификации к запросам
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      
      // Для FormData не устанавливаем Content-Type, axios сделает это автоматически
      // с правильным boundary
      if (config.data instanceof FormData) {
        delete config.headers['Content-Type'];
      }
      
      // Логирование для отладки
      if (__DEV__) {
        console.log('🌐 API Request:', config.method?.toUpperCase(), config.url);
        if (config.data instanceof FormData) {
          console.log('📤 Data: FormData (multipart/form-data)');
        } else {
          console.log('📤 Data:', config.data);
        }
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Обработка ответов и ошибок
api.interceptors.response.use(
  (response) => {
    // Logowanie dla debugowania
    if (__DEV__) {
      console.log('✅ API Response:', response.status, response.config.url);
      console.log('📥 Data:', response.data);
    }
    return response;
  },
  async (error) => {
    // Logowanie błędów dla debugowania
    if (__DEV__) {
      console.error('❌ API Error:', error.config?.url);
      console.error('Status:', error.response?.status);
      console.error('Error Data:', error.response?.data);
      console.error('Error Message:', error.message);
      if (!error.response) {
        console.error('⚠️ Błąd sieci – sprawdź, czy backend działa i adres IP jest poprawny!');
      }
    }
    
    // Jeśli token wygasł lub jest nieprawidłowy
    if (error.response?.status === 401) {
      try {
        await AsyncStorage.removeItem('authToken');
        // Можно добавить редирект на экран логина
        // navigationRef.current?.navigate('Login');
      } catch (e) {
        console.error('Error removing auth token:', e);
      }
    }
    
    // Obsługa innych błędów
    const errorMessage = error.response?.data?.error || error.message || 'Wystąpił błąd';
    return Promise.reject({
      ...error,
      message: errorMessage,
    });
  }
);

export default api;

