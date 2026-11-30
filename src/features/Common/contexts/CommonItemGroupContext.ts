import {createContext} from 'react'

/** Internal: true for rows rendered inside a `CommonItemGroup`. */
export const CommonItemGroupContext = createContext<boolean>(false)
