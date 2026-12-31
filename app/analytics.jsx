'use client'
import {Analytics} from '@vercel/analytics/react'
import {usePathname} from 'next/navigation'
import {analyticsRoute,publicPageview} from '../lib/analytics.mjs'

export default function PublicAnalytics(){
 const path=usePathname()
 const route=analyticsRoute(path)
 if(!route)return null
 return <Analytics framework="next" path={path} route={route} beforeSend={publicPageview}
  configString={process.env.NEXT_PUBLIC_VERCEL_OBSERVABILITY_CLIENT_CONFIG}/>
}
