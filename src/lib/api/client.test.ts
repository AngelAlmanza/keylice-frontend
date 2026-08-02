import { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { describe, expect, it, vi } from 'vitest'
import { ApiClient } from './client'

const reply = (config: InternalAxiosRequestConfig, data: unknown, status = 200): AxiosResponse => ({
  config,
  data,
  status,
  statusText: '',
  headers: {},
})

describe('ApiClient', () => {
  it('delegates URL, query y body a Axios', async () => {
    const adapter = vi.fn<AxiosAdapter>().mockImplementation(async (config) => reply(config, { data: { id: 'p1' } }))
    const client = new ApiClient({ baseUrl: 'https://api.example.dev/admin/', adapter })

    await expect(client.request<{ id: string }>('/products', { query: { active: true, ignored: undefined } })).resolves.toEqual({ id: 'p1' })
    expect(adapter).toHaveBeenCalledOnce()
    const config = adapter.mock.calls[0][0]
    expect(config.baseURL).toBe('https://api.example.dev/admin')
    expect(config.url).toBe('/products')
    expect(config.params).toEqual({ active: true, ignored: undefined })
    expect(config.headers?.['Content-Type']).toBeUndefined()
  })

  it('parsea un envelope de error tipado', async () => {
    const adapter = vi.fn<AxiosAdapter>().mockImplementation(async (config) => reply(config, { error: 'product cannot be deleted', code: 'PRODUCT_HAS_LICENSES' }, 409))
    const client = new ApiClient({ baseUrl: 'https://api.example.dev', adapter })

    await expect(client.request('/products/p1', { method: 'DELETE' })).rejects.toMatchObject({ status: 409, code: 'PRODUCT_HAS_LICENSES', message: 'product cannot be deleted' })
  })

  it('reintenta una sola vez los GET ante una falla de red', async () => {
    const adapter = vi.fn<AxiosAdapter>()
      .mockRejectedValueOnce(new AxiosError('Network Error', AxiosError.ERR_NETWORK))
      .mockImplementationOnce(async (config) => reply(config, { data: ['p1'] }))
    const client = new ApiClient({ baseUrl: 'https://api.example.dev', adapter })

    await expect(client.request<string[]>('/products')).resolves.toEqual(['p1'])
    expect(adapter).toHaveBeenCalledTimes(2)
  })

  it('no reintenta mutaciones y devuelve undefined para 204', async () => {
    const adapter = vi.fn<AxiosAdapter>().mockImplementation(async (config) => reply(config, undefined, 204))
    const client = new ApiClient({ baseUrl: 'https://api.example.dev', adapter })

    await expect(client.request<void>('/products/p1', { method: 'DELETE' })).resolves.toBeUndefined()
    expect(adapter).toHaveBeenCalledOnce()
  })
})
