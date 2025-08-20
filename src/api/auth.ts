import http from './http'

export type Channel = 'email' | 'phone'
export type Scene = 'login' | 'register'

export async function sendCode(params: { channel: Channel; target: string; scene: Scene }) {
	return http.post('/auth/send-code', params)
}

export async function loginByPassword(data: { identifier: string; password: string }) {
	return http.post('/auth/login', data)
}

export async function loginByCode(data: { channel: Channel; target: string; code: string }) {
	return http.post('/auth/login/code', data)
}

export async function registerByPassword(data: { nickname?: string; gender?: number; email?: string; phone?: string; password: string }) {
	return http.post('/auth/register', data)
}

export async function registerByCode(data: { nickname?: string; gender?: number; email?: string; phone?: string; code: string }) {
	return http.post('/auth/register/code', data)
} 