/// <reference types="vite/client" />

/** The placement engine's lists, leans and weights (scripts/packModule.ts). */
declare module 'virtual:formation-rules' {
  const data: import('@/lib/pvp/data/formationRulesData').FormationRulesData | null
  export default data
}

/** The example set on the guide index's generator card (scripts/packModule.ts). */
declare module 'virtual:sl-example' {
  const data: import('@/lib/pvp/generator/example').SlExample | null
  export default data
}
