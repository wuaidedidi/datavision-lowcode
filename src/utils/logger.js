/**
 * 日志工具 - 统一日志输出，带时间戳和级别
 */
const LOG_LEVELS = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 }
const CURRENT_LEVEL = LOG_LEVELS.INFO

function formatTime() {
  return new Date().toISOString().replace('T', ' ').slice(0, 19)
}

function log(level, tag, message, data = null) {
  if (LOG_LEVELS[level] < CURRENT_LEVEL) return
  const prefix = `[${formatTime()}] [${level}] [${tag}]`
  const logFn = level === 'ERROR' ? console.error
    : level === 'WARN' ? console.warn
    : console.info
  if (data) {
    logFn(prefix, message, data)
  } else {
    logFn(prefix, message)
  }
}

export default {
  debug: (tag, data) => log('DEBUG', 'App', tag, data),
  info: (tag, data) => log('INFO', 'App', tag, data),
  warn: (tag, data) => log('WARN', 'App', tag, data),
  error: (tag, data) => log('ERROR', 'App', tag, data)
}
