import type {
  Collection,
  Variable,
  VariableValue,
  ColorValue,
  ExportDocument,
  ExportCollection,
  ExportVariable,
  ExportVariableValue,
} from '@/lib/types/token.types'
import { colorToHex } from './colorUtils'

function rawValueToExportValue(
  value: VariableValue,
  type: string
): ExportVariableValue {
  if (value.isAlias && value.aliasTargetId) {
    return { isAlias: true, aliasTarget: value.aliasTargetId }
  }

  if (!value.rawValue) return { isAlias: false }

  if (type === 'COLOR' && typeof value.rawValue === 'object') {
    return {
      isAlias: false,
      value: colorToHex(value.rawValue as ColorValue),
    }
  }

  return {
    isAlias: false,
    value: value.rawValue as string | number | boolean,
  }
}

export function exportToJSON(
  collections: Collection[],
  projectName: string
): ExportDocument {
  const exportCollections: ExportCollection[] = collections.map(collection => {
    const variables: ExportVariable[] = collection.variables.map(variable => {
      const values: Record<string, ExportVariableValue> = {}
      for (const mode of collection.modes) {
        const modeValue = variable.values.find(v => v.modeId === mode.id)
        if (modeValue) {
          values[mode.id] = rawValueToExportValue(modeValue, variable.type)
        } else {
          values[mode.id] = { isAlias: false }
        }
      }

      return {
        id: variable.id,
        name: variable.name,
        type: variable.type,
        layer: variable.layer,
        description: variable.description,
        values,
      }
    })

    return {
      id: collection.id,
      name: collection.name,
      modes: collection.modes.map(m => ({ id: m.id, name: m.name })),
      variables,
    }
  })

  return {
    version: '1.0.0',
    format: 'croma-forge',
    meta: {
      exportedAt: new Date().toISOString(),
      projectName,
    },
    collections: exportCollections,
  }
}

export function downloadJSON(data: object, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function parseImportJSON(json: unknown): ExportDocument | null {
  if (
    typeof json !== 'object' ||
    json === null ||
    (json as ExportDocument).format !== 'croma-forge'
  ) {
    return null
  }
  return json as ExportDocument
}
