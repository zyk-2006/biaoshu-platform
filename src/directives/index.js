import { authDirective, authDisabledDirective } from './permission.js'

export function setupDirectives(app) {
  app.directive('auth', authDirective)
  app.directive('auth-disabled', authDisabledDirective)
}