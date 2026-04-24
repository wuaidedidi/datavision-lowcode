/**
 * 校验工具函数
 */

export function validateEmail(email) {
  if (!email) return true // 为空时可提交
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export function validatePhone(phone) {
  if (!phone) return true // 为空时可提交
  const re = /^1[3-9]\d{9}$/
  return re.test(phone)
}

export function validateRequired(value, fieldName) {
  if (!value || (typeof value === 'string' && !value.trim())) {
    return `${fieldName}不能为空`
  }
  return ''
}

export function validateJSON(str) {
  try {
    JSON.parse(str)
    return true
  } catch {
    return false
  }
}

export function validateUrl(url) {
  if (!url) return true
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}
