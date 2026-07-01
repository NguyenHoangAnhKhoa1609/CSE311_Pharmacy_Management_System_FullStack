
import axios from 'axios';

const API_URL = 'http://localhost:5129/api'; 

export const getFlashSaleProducts = async () => {
    try {
        const response = await axios.get(`${API_URL}/Products/flash-sale`);
        return response.data; 
    } catch (error) {
        console.error("Lỗi khi lấy dữ liệu Flash Sale:", error);
        return [];
    }
};
export const getBestSellerProducts = async () => {
    const res = await axios.get(`${API_URL}/Products/flash-sale`); 
    return res.data;
  };