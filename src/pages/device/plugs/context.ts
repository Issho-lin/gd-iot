import React from 'react'

interface ICtx {
  id?: number
}

export const Context = React.createContext<ICtx>({})
