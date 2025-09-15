import { POST } from './request'

interface ReqConverse {
  question: string
  sessionId: string | null
}

interface ResConverse {
  answer: string
  session_id: string
}

export const aiConverseApi = (params: ReqConverse) => {
  return POST<ResConverse>('/core/ai/chat/ragflow/converse', params, 'json', 'not-message')
}
