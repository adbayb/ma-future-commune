/** Outer ring then holes, longitude/latitude or any planar coordinates. */
export type Polygon = {
	readonly bbox: readonly [number, number, number, number];
	readonly rings: readonly Ring[];
};

type Position = readonly [number, number];

type Ring = readonly Position[];

const toBbox = (rings: readonly Ring[]) => {
	let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];

	for (const ring of rings) {
		for (const [x, y] of ring) {
			minX = Math.min(minX, x);
			minY = Math.min(minY, y);
			maxX = Math.max(maxX, x);
			maxY = Math.max(maxY, y);
		}
	}

	return [minX, minY, maxX, maxY] as const;
};

export const toPolygon = (rings: readonly Ring[]): Polygon => {
	return { bbox: toBbox(rings), rings };
};

const isPosition = (value: unknown): value is Position => {
	return Array.isArray(value) && typeof value[0] === "number" && typeof value[1] === "number";
};

const toRings = (value: unknown): Ring[] => {
	return Array.isArray(value)
		? value.map((ring: unknown) => {
				return Array.isArray(ring)
					? ring.filter((position) => {
							return isPosition(position);
						})
					: [];
			})
		: [];
};

const toParts = (type: unknown, coordinates: unknown): unknown[] => {
	if (type === "Polygon") {
		return [coordinates];
	}

	return type === "MultiPolygon" && Array.isArray(coordinates) ? coordinates : [];
};

/**
 * @param geometry - A GeoJSON geometry.
 * @param project - Optional coordinate transform applied to every position.
 * @returns Its polygons (a MultiPolygon yields several), or none for other geometry types.
 */
export const toPolygons = (
	geometry: { coordinates?: unknown; type?: unknown },
	project: (position: Position) => Position = (position) => {
		return position;
	},
): Polygon[] => {
	const { coordinates, type } = geometry;
	const parts = toParts(type, coordinates);

	return parts.map((part) => {
		return toPolygon(
			toRings(part).map((ring) => {
				return ring.map((position) => {
					return project(position);
				});
			}),
		);
	});
};

const overlaps = (a: Polygon, b: Polygon) => {
	return (
		a.bbox[0] <= b.bbox[2] &&
		b.bbox[0] <= a.bbox[2] &&
		a.bbox[1] <= b.bbox[3] &&
		b.bbox[1] <= a.bbox[3]
	);
};

// Even-odd rule over all rings, so holes are excluded.
export const contains = (polygon: Polygon, [x, y]: Position) => {
	let inside = false;

	for (const ring of polygon.rings) {
		for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
			const [xi = 0, yi = 0] = ring[index] ?? [];
			const [xj = 0, yj = 0] = ring[previous] ?? [];

			if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
				inside = !inside;
			}
		}
	}

	return inside;
};

const cross = (o: Position, a: Position, b: Position) => {
	return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
};

const segmentsCross = (p1: Position, p2: Position, p3: Position, p4: Position) => {
	return cross(p1, p2, p3) * cross(p1, p2, p4) < 0 && cross(p3, p4, p1) * cross(p3, p4, p2) < 0;
};

const edgesOf = (polygon: Polygon, within: readonly [number, number, number, number]) => {
	const edges: (readonly [Position, Position])[] = [];

	for (const ring of polygon.rings) {
		for (let index = 1; index < ring.length; index += 1) {
			const [a, b] = [ring[index - 1], ring[index]];

			if (
				a !== undefined &&
				b !== undefined &&
				Math.max(a[0], b[0]) >= within[0] &&
				Math.min(a[0], b[0]) <= within[2] &&
				Math.max(a[1], b[1]) >= within[1] &&
				Math.min(a[1], b[1]) <= within[3]
			) {
				edges.push([a, b]);
			}
		}
	}

	return edges;
};

/**
 * @param a - A polygon.
 * @param b - Another polygon in the same coordinate system.
 * @returns Whether their areas share at least one point, with a bounding-box prefilter.
 */
export const intersects = (a: Polygon, b: Polygon) => {
	if (!overlaps(a, b)) {
		return false;
	}

	const first = a.rings[0]?.[0];
	const second = b.rings[0]?.[0];

	if (
		(first !== undefined && contains(b, first)) ||
		(second !== undefined && contains(a, second))
	) {
		return true;
	}

	const common = [
		Math.max(a.bbox[0], b.bbox[0]),
		Math.max(a.bbox[1], b.bbox[1]),
		Math.min(a.bbox[2], b.bbox[2]),
		Math.min(a.bbox[3], b.bbox[3]),
	] as const;

	const edgesB = edgesOf(b, common);

	return edgesOf(a, common).some(([a1, a2]) => {
		return edgesB.some(([b1, b2]) => {
			return segmentsCross(a1, a2, b1, b2);
		});
	});
};

const SAMPLES_PER_AXIS = 40;

/**
 * Estimates the share of a commune inside zones by testing a regular grid of points.
 *
 * @param commune - The polygons of the commune.
 * @param zones - The zone polygons.
 * @returns The share (0 to 1) of the commune's sampled points that lie in a zone.
 */
export const estimateOverlapShare = (commune: readonly Polygon[], zones: readonly Polygon[]) => {
	let [inCommune, inZone] = [0, 0];

	for (const polygon of commune) {
		const [minX, minY, maxX, maxY] = polygon.bbox;

		for (let column = 0; column < SAMPLES_PER_AXIS; column += 1) {
			for (let row = 0; row < SAMPLES_PER_AXIS; row += 1) {
				const point: Position = [
					minX + ((column + 0.5) * (maxX - minX)) / SAMPLES_PER_AXIS,
					minY + ((row + 0.5) * (maxY - minY)) / SAMPLES_PER_AXIS,
				];

				if (!contains(polygon, point)) {
					continue;
				}

				inCommune += 1;

				if (
					zones.some((zone) => {
						return overlaps(zone, polygon) && contains(zone, point);
					})
				) {
					inZone += 1;
				}
			}
		}
	}

	return inCommune === 0 ? 0 : inZone / inCommune;
};
