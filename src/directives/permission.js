import { hasButtonPermission } from '@/permissions/index.js'

export const authDirective = {
  mounted(el, binding) {
    const roles = binding.value
    if (!roles || !Array.isArray(roles)) return
    
    const role = localStorage.getItem('userRole')
    if (!role || !roles.includes(role)) {
      el.remove()
    }
  }
}

export const authDisabledDirective = {
  mounted(el, binding) {
    const roles = binding.value
    if (!roles || !Array.isArray(roles)) return
    
    // 同样从 localStorage 读，避免 Pinia 未就绪
    const role = localStorage.getItem('userRole')
    if (!role || !roles.includes(role)) {
      el.setAttribute('disabled', 'true')
      el.classList.add('is-disabled')
      el.style.pointerEvents = 'none'
      el.style.opacity = '0.5'
    }
  }
}