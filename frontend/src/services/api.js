import axios from "axios";

const API = axios.create({
    baseURL: "https://agriculture-market-api.onrender.com/api"
});

export default API;