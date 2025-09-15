import React from 'react'

interface ICtx {
  cleanId?: number
}

export const Context = React.createContext<ICtx>({})
