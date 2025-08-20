import axios from 'axios'
import { ElMessage } from 'element-plus'

const http = axios.create({
	baseURL: '/api',
	timeout: 15000,
})

http.interceptors.response.use(
	(resp) => resp.data,
	(error) => {
		const msg = error?.response?.data?.message || error.message || '网络错误'
		ElMessage.error(msg)
		return Promise.reject(error)
	}
)

export default http 