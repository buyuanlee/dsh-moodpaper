// Tiny hyperscript instead of a JSX transform: keeps browser code compact.
import React from 'react'
export const h = (type, props, ...children) => React.createElement(type, props, ...children.flat(Infinity).filter(x => x != null && x !== false))
