import { defineStore } from 'pinia'

interface UserState {
	token: string | null
	nickname: string | null
}

export const useUserStore = defineStore('user', {
	state: (): UserState => ({ token: null, nickname: null }),
	actions: {
		setLogin(payload: { token: string; nickname: string }) {
			this.token = payload.token
			this.nickname = payload.nickname
			localStorage.setItem('token', payload.token)
			localStorage.setItem('nickname', payload.nickname)
		},
		loadFromStorage() {
			this.token = localStorage.getItem('token')
			this.nickname = localStorage.getItem('nickname')
		},
		logout() {
			this.token = null; this.nickname = null
			localStorage.removeItem('token'); localStorage.removeItem('nickname')
		}
	}
}) 