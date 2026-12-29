import axios, { AxiosRequestConfig, AxiosResponse } from 'axios'
import { stringify } from 'qs'
import { toast } from 'react-toastify'

import { apiStorage } from './apiStorage'

function parseJSON(response: AxiosResponse) {
    if (response.status === 204 || response.status === 205) {
        return null
    }

    return response.data
}

async function checkStatus(response: AxiosResponse) {
    if (response.status >= 200 && response.status < 300) {
        return response
    }

    toast.error(response.data.message || response.data.error || 'Что-то пошло не так', {
        type: 'error',
    })

    throw response
}

export async function request(url: string, config?: AxiosRequestConfig & { roundBackground?: boolean }) {
    const host = process.env.REACT_APP_API_HOST
    const isDemo = process.env.REACT_APP_PROJECT_TYPE === 'demo'
    return isDemo
        ? apiStorage(`${host}${url}`, config)
        : axios(`${host}${url}`, {
              ...config,
              headers: {
                  ...config?.headers,
                  Authorization: `Bearer ${localStorage.getItem('corp_token')}`,
                  Accept: 'application/json',
                  'Content-Type': 'application/json',
                  ...config?.headers,
              },
              paramsSerializer: (params) => {
                  return stringify(params, { arrayFormat: 'brackets' })
              },
          })
              .then(async (data) => {
                  const response: any = await checkStatus(data)

                  return parseJSON(response)
              })
              .catch(async (data) => {
                  // Polling failures are shown in the journal panel, once per outage.
                  if (config?.roundBackground) throw data.response || data
                  const response: any = await checkStatus(data.response)

                  return parseJSON(response)
              })
}
