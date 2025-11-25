import { storage } from '@/utils'
import { STORAGE_KEYS } from '@/constants'

export interface TokenPayload {
  sub: string
  email: string
  name: string
  role: string
  exp: number
  iat: number
}

export class TokenManager {
  static setToken(token: string): void {
    storage.set(STORAGE_KEYS.ACCESS_TOKEN, token)
  }

  static getToken(): string | null {
    return storage.get(STORAGE_KEYS.ACCESS_TOKEN)
  }

  static removeToken(): void {
    storage.remove(STORAGE_KEYS.ACCESS_TOKEN)
  }

  static isTokenExpired(token?: string): boolean {
    const tokenToCheck = token || this.getToken()
    if (!tokenToCheck) return true

    try {
      const payload = this.decodeToken(tokenToCheck)
      const currentTime = Math.floor(Date.now() / 1000)
      return payload.exp < currentTime
    } catch {
      return true
    }
  }

  static decodeToken(token: string): TokenPayload {
    try {
      const base64Url = token.split('.')[1]
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      )
      return JSON.parse(jsonPayload)
    } catch (error) {
      throw new Error('Invalid token format')
    }
  }

  static getTokenPayload(): TokenPayload | null {
    const token = this.getToken()
    if (!token || this.isTokenExpired(token)) {
      return null
    }

    try {
      return this.decodeToken(token)
    } catch {
      return null
    }
  }

  static isAuthenticated(): boolean {
    const token = this.getToken()
    return token !== null && !this.isTokenExpired(token)
  }
}

export default TokenManager
