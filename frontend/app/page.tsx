import { shopsAPI, productsAPI } from '@/lib/api'
import HomeClient from '@/components/home/HomeClient'

export const revalidate = 60

export default async function HomePage() {
  const results = await Promise.allSettled([
    shopsAPI.getAll({ limit: 4, sort: 'rating' }),
    productsAPI.getAll({ tag: 'Sale', limit: 10 }),
    productsAPI.getAll({ sort: 'rating', limit: 4 }),
  ])

  const [shopsRes, dealsRes, topRatedRes] = results.map((r) =>
    r.status === 'fulfilled' ? r.value : null
  )

  // Log the real reason in the server terminal
  results.forEach((r, i) => {
    if (r.status === 'rejected') {
      const names = ['shops', 'deals', 'topRated']
      console.error(`[HomePage] ${names[i]} request failed:`, r.reason?.code || r.reason?.message || r.reason)
    }
  })

  const shops = shopsRes?.data?.shops ?? []
  const dealProducts = dealsRes?.data?.products ?? []
  const topRatedProducts = topRatedRes?.data?.products ?? []
  const stats = {
    shopCount: shopsRes?.data?.total ?? 0,
    productCount: topRatedRes?.data?.total ?? 0,
  }

  const loadError = results.some((r) => r.status === 'rejected')

  return (
    <HomeClient
      shops={shops}
      dealProducts={dealProducts}
      topRatedProducts={topRatedProducts}
      stats={stats}
      loadError={loadError}
    />
  )
}