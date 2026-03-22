import type { Collection, Variable } from '@/lib/types/token.types'
import type { AppNode, AppEdge, FlowGraph } from '@/lib/types/flow.types'
import { layerToNodeType } from '@/lib/types/flow.types'

const COLLECTION_HEADER_HEIGHT = 60
const NODE_WIDTH = 220
const NODE_HEIGHT = 80
const NODE_GAP_X = 280
const NODE_GAP_Y = 100
const COLLECTION_PADDING = 24
const COLLECTION_COLUMNS = 4

/**
 * Convert token store collections → React Flow nodes + edges.
 */
export function buildFlowGraph(collections: Collection[]): FlowGraph {
  const nodes: AppNode[] = []
  const edges: AppEdge[] = []

  let collectionOffsetX = 0

  for (const collection of collections) {
    const vars = collection.variables
    const cols = Math.min(COLLECTION_COLUMNS, Math.max(1, vars.length))
    const rows = Math.ceil(vars.length / cols)

    const containerW =
      cols * NODE_WIDTH + (cols - 1) * (NODE_GAP_X - NODE_WIDTH) + COLLECTION_PADDING * 2
    const containerH =
      COLLECTION_HEADER_HEIGHT +
      rows * NODE_HEIGHT +
      (rows - 1) * (NODE_GAP_Y - NODE_HEIGHT) +
      COLLECTION_PADDING * 2

    // Collection node
    nodes.push({
      id: `collection-${collection.id}`,
      type: 'collection-node',
      position: { x: collectionOffsetX, y: 0 },
      data: {
        collectionId: collection.id,
        name: collection.name,
        modesCount: collection.modes.length,
        variablesCount: collection.variables.length,
        modes: collection.modes,
      },
      style: {
        width: containerW,
        height: containerH,
      },
    } as AppNode)

    // Token nodes inside collection
    vars.forEach((variable, idx) => {
      const col = idx % cols
      const row = Math.floor(idx / cols)

      const x =
        collectionOffsetX +
        COLLECTION_PADDING +
        col * (NODE_WIDTH + NODE_GAP_X - NODE_WIDTH)
      const y =
        COLLECTION_HEADER_HEIGHT +
        COLLECTION_PADDING +
        row * (NODE_HEIGHT + NODE_GAP_Y - NODE_HEIGHT)

      const nodeType = layerToNodeType[variable.layer]
      const hasAlias = variable.values.some(v => v.isAlias)

      nodes.push({
        id: `token-${variable.id}`,
        type: nodeType,
        position: { x: variable.posX || x, y: variable.posY || y },
        data: {
          variableId: variable.id,
          name: variable.name,
          type: variable.type,
          layer: variable.layer,
          collectionId: variable.collectionId,
          description: variable.description,
          values: variable.values,
          hasAlias,
          aliasTargetId: hasAlias
            ? variable.values.find(v => v.isAlias)?.aliasTargetId
            : undefined,
        },
        parentId: `collection-${collection.id}`,
        extent: 'parent',
      } as AppNode)
    })

    collectionOffsetX += containerW + 60
  }

  // Build alias edges (across all collections)
  const allVars = collections.flatMap(c => c.variables)
  for (const variable of allVars) {
    for (const value of variable.values) {
      if (value.isAlias && value.aliasTargetId) {
        const edgeId = `alias-${variable.id}-${value.aliasTargetId}-${value.modeId}`
        // Avoid duplicate edges
        if (!edges.find(e => e.id === edgeId)) {
          edges.push({
            id: edgeId,
            type: 'alias-edge',
            source: `token-${value.aliasTargetId}`,
            target: `token-${variable.id}`,
            data: {
              sourceType: variable.type,
            },
            animated: true,
          } as AppEdge)
        }
      }
    }
  }

  return { nodes, edges }
}
