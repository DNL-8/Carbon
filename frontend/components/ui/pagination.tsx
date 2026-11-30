'use client'

import { Button } from './button'
import { cn } from '@/lib/utils'

export function Pagination({count,page,onChange,className}:{count:number;page:number;onChange:(page:number)=>void;className?:string}) {
  const pages=Array.from({length:count},(_,index)=>index+1)
  return <nav className={cn('carbon-pagination',className)} aria-label="Paginação">
    <Button variant="outline" size="icon" aria-label="Página anterior" disabled={page<=1} onClick={()=>onChange(page-1)}>‹</Button>
    {pages.map(value=><Button key={value} size="icon" variant={page===value?'default':'outline'} aria-current={page===value?'page':undefined}
      aria-label={(page===value?'Página atual ':'Ir para página ')+value} onClick={()=>onChange(value)}>{value}</Button>)}
    <Button variant="outline" size="icon" aria-label="Próxima página" disabled={page>=count} onClick={()=>onChange(page+1)}>›</Button>
  </nav>
}
