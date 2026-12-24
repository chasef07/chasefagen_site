export {}

/** Writes the small country outlines for the home page globe from countries.geojson. */
type Ring = [longitude: number, latitude: number][]

const { features } = (await Bun.file(
  'public/data/countries.geojson',
).json()) as {
  features: {
    properties: { ISO_A2_EH: string }
    geometry:
      | { type: 'Polygon'; coordinates: Ring[] }
      | { type: 'MultiPolygon'; coordinates: Ring[][] }
  }[]
}

function isClockwise(ring: Ring) {
  let area = 0
  for (let index = 1; index < ring.length; index++) {
    const [fromX, fromY] = ring[index - 1]
    const [toX, toY] = ring[index]
    area += (toX - fromX) * (toY + fromY)
  }
  return area > 0
}

function simplify(polygon: Ring[]): Ring[] {
  return polygon
    .map((ring, index) => {
      const points = ring
        .map(([x, y]): Ring[number] => [+x.toFixed(1), +y.toFixed(1)])
        .filter(
          ([x, y], at, all) =>
            at === 0 || x !== all[at - 1][0] || y !== all[at - 1][1],
        )
      // d3-geo reads outer rings clockwise and holes counterclockwise.
      return isClockwise(points) === (index === 0) ? points : points.reverse()
    })
    .filter((ring) => ring.length > 3)
}

const land = features.map(({ properties, geometry }) => ({
  code: properties.ISO_A2_EH,
  type: 'MultiPolygon',
  coordinates: (geometry.type === 'Polygon'
    ? [geometry.coordinates]
    : geometry.coordinates
  )
    .map(simplify)
    .filter((polygon) => polygon.length > 0),
}))

await Bun.write('public/data/land.json', JSON.stringify(land))
console.log(`Wrote ${land.length} countries to public/data/land.json`)
