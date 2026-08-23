export type ArchitectureLayer = {
  label: string
  detail: string | null
}

export function splitArchitectureLayer(layer: string): ArchitectureLayer {
  const separatorIndex = layer.indexOf(':')

  if (separatorIndex === -1) {
    return { label: layer, detail: null }
  }

  return {
    label: layer.slice(0, separatorIndex).trim(),
    detail: layer.slice(separatorIndex + 1).trim() || null,
  }
}
