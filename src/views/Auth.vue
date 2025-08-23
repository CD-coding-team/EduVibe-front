<template>
	<div class="auth">
		<el-card class="panel" shadow="always">
			<div class="hero">
				<h1>EduVibe 学生社区</h1>
				<p>与同学一起交流、学习、成长</p>
			</div>
			<div class="panel-header">
				<el-segmented v-model="mode" :options="[{label:'登录', value:'login'}, {label:'注册', value:'register'}]" size="large" />
			</div>

			<div class="switches">
				<el-segmented v-model="channel" :options="[{label:'手机号', value:'phone'}, {label:'邮箱', value:'email'}]" />
				<el-segmented v-model="authWay" :options="[{label:'密码', value:'password'}, {label:'验证码', value:'code'}]" />
			</div>

			<el-form :model="form" :rules="rules" ref="formRef" label-width="60" hide-required-asterisk>
				<el-form-item :label="channel==='phone' ? '手机号' : '邮箱'" prop="target">
					<el-input v-model.trim="form.target" :placeholder="channel==='phone' ? '请输入手机号' : '请输入邮箱'" clearable />
				</el-form-item>

				<el-form-item v-if="authWay==='password'" label="密码" prop="password">
					<el-input v-model.trim="form.password" type="password" show-password placeholder="请输入密码" />
				</el-form-item>

				<el-form-item v-else label="验证码" prop="code">
					<el-input v-model.trim="form.code" placeholder="请输入验证码" />
					<template #append>
						<el-button :disabled="countdown>0 || sending" @click="onSendCode" type="primary" plain>
							{{ countdown>0 ? countdown + 's' : (sending ? '发送中' : '获取验证码') }}
						</el-button>
					</template>
				</el-form-item>

				<el-form-item v-if="mode==='register'" label="昵称">
					<el-input v-model.trim="form.nickname" maxlength="50" placeholder="不填则自动生成" />
				</el-form-item>
				<el-form-item v-if="mode==='register'" label="性别">
					<el-select v-model="form.gender">
						<el-option :value="0" label="保密" />
						<el-option :value="1" label="男" />
						<el-option :value="2" label="女" />
					</el-select>
				</el-form-item>

				<el-form-item>
					<el-button type="primary" :loading="loading" @click="onSubmit" class="submit" size="large">
						{{ mode==='login' ? '登录' : '注册' }}
					</el-button>
				</el-form-item>
			</el-form>
		</el-card>
	</div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { sendCode, loginByPassword, loginByCode, registerByPassword, registerByCode, type Channel } from '@/api/auth'

const mode = ref<'login' | 'register'>('login')
const channel = ref<Channel>('phone')
const authWay = ref<'password' | 'code'>('password')

const formRef = ref()
const form = reactive({
	target: '',
	password: '',
	code: '',
	nickname: '',
	gender: 0 as 0|1|2,
})

const rules = {
	target: [
		{ required: true, validator: (_, v, cb) => {
			const ok = channel.value === 'phone' ? /^\+?[0-9\-]{6,20}$/.test(v) : /^[\w.-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(v)
			cb(ok ? undefined : new Error(channel.value==='phone' ? '手机号格式不正确' : '邮箱格式不正确'))
		}, trigger: 'blur' },
	],
	password: [ { required: () => authWay.value==='password', min: 6, message: '至少6位密码', trigger: 'blur' } ],
	code: [ { required: () => authWay.value==='code', len: 6, message: '请输入6位验证码', trigger: 'blur' } ],
}

const loading = ref(false)
const sending = ref(false)
const countdown = ref(0)
let timer: number | null = null

watch(authWay, () => { form.password = ''; form.code = '' })

async function onSendCode() {
	if (sending.value || countdown.value > 0) return
	await formRef.value.validateField('target').catch(() => {})
	if (!form.target) return
	try {
		sending.value = true
		await sendCode({ channel: channel.value, target: form.target, scene: mode.value })
		ElMessage.success('验证码已发送')
		startCountdown()
	} finally {
		sending.value = false
	}
}

function startCountdown() {
	countdown.value = 60
	timer && window.clearInterval(timer)
	timer = window.setInterval(() => {
		countdown.value--
		if (countdown.value <= 0) { timer && window.clearInterval(timer); timer = null }
	}, 1000)
}

async function onSubmit() {
	await formRef.value.validate().catch(() => {})
	if (!form.target) return
	loading.value = true
	try {
		if (mode.value === 'login') {
			if (authWay.value === 'password') {
				await loginByPassword({ identifier: form.target, password: form.password })
			} else {
				await loginByCode({ channel: channel.value, target: form.target, code: form.code })
			}
			ElMessage.success('登录成功')
		} else {
			if (authWay.value === 'password') {
				const payload: any = { nickname: form.nickname || undefined, gender: form.gender, password: form.password }
				if (channel.value === 'phone') payload.phone = form.target; else payload.email = form.target
				await registerByPassword(payload)
			} else {
				const payload: any = { nickname: form.nickname || undefined, gender: form.gender, code: form.code }
				if (channel.value === 'phone') payload.phone = form.target; else payload.email = form.target
				await registerByCode(payload)
			}
			ElMessage.success('注册成功')
		}
	} finally {
		loading.value = false
	}
}
</script>

<style scoped>
.auth {
	height: 100%; display: flex; justify-content: flex-end; align-items: center;
	background: url('/bg/loginbg.png') center/cover no-repeat;
	position: relative;
}
.auth::after {
	content: ''; position: absolute; inset: 0; backdrop-filter: blur(2px); background: rgba(255,255,255,0.2);
}
.panel {
	position: relative; z-index: 1; width: 420px; border-radius: 16px; margin-right: calc(4% + 160px); min-height: 460px;
	display: flex; flex-direction: column; justify-content: flex-start;
	background: rgba(255,255,255,0.55); backdrop-filter: blur(8px);
	border: 1px solid rgba(255,255,255,0.6);
	padding: 24px 32px;
}
.panel-header { display: flex; justify-content: center; margin: 0 0 20px 0; }
.switches { display: flex; justify-content: space-between; margin: 0 0 24px 0; }
.submit { width: calc(100% + 60px); margin-left: -60px; }
.hero { text-align: center; color: #111827; margin: 0 0 32px 0; }
.hero h1 { margin: 0; font-size: 32px; letter-spacing: 1px; }
.hero p { margin: 6px 0 14px; color: #374151; }
</style> 