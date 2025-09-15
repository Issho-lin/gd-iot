import React from 'react'

interface ICtx {
  ruleCode?: string
}

export const Context = React.createContext<ICtx>({})
